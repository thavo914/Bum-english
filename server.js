import express from 'express';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { GoogleGenAI } from '@google/genai';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';
import { study } from './study.js';
import { buildNoteDeck } from './study-notes.js';
import { analyzeDoc, renderMarkdown } from './markdown.js';
import { geminiStatus, retellReview, transcribeAudio, transcriptLesson } from './gemini.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;

app.get(['/health', '/api/health'], (req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

let aiClient = null;
function getAI() {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('Set GEMINI_API_KEY in .env and restart the server.');
    }
    aiClient = new GoogleGenAI({ apiKey });
  }
  return aiClient;
}

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Local SQLite store mirroring Cloudflare D1 schema
let studyDb;
function ensureDb() {
  if (!studyDb) {
    studyDb = new DatabaseSync(process.env.STUDY_DB || path.join(__dirname, 'study.sqlite'));
    studyDb.exec(fs.readFileSync(path.join(__dirname, 'migrations/0001_edits.sql'), 'utf8'));
    studyDb.exec(fs.readFileSync(path.join(__dirname, 'migrations/0002_study.sql'), 'utf8'));
    studyDb.exec(fs.readFileSync(path.join(__dirname, 'migrations/0003_learning.sql'), 'utf8'));
  }
  return studyDb;
}

app.get('/api/study/deck', (req, res) => res.json(buildNoteDeck(__dirname)));
app.get('/api/study', serveStudy);
app.post('/api/study/:action', serveStudy);

async function serveStudy(req, res) {
  try {
    const db = ensureDb();
    const action = req.params.action || 'list';
    const result = await study(
      (sql, ...args) => db.prepare(sql).all(...args),
      'bum', action, req.body || {},
      action === 'analyze' && process.env.GEMINI_API_KEY ? getAI() : null
    );
    res.status(result.status).set(Object.fromEntries(result.headers)).send(await result.text());
  } catch (err) {
    console.error('Study request failed', err);
    res.status(500).json({ error: 'Không thể mở dữ liệu ôn tập.' });
  }
}

function scanMarkdownFiles(dir, baseDir = '') {
  let list = [];
  if (!fs.existsSync(dir)) return list;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules' || entry.name === 'AGENTS.md') continue;
    const full = path.join(dir, entry.name);
    const rel = path.posix.join(baseDir, entry.name);
    if (entry.isDirectory()) {
      list = list.concat(scanMarkdownFiles(full, rel));
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      list.push(analyzeDoc(rel, fs.readFileSync(full, 'utf8')));
    }
  }
  return list;
}

function getAllDocuments() {
  const english = scanMarkdownFiles(path.join(__dirname, 'english'), 'english');
  const math = scanMarkdownFiles(path.join(__dirname, 'math'), 'math');
  const all = [...english, ...math];
  all.sort((a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title));
  return all;
}

app.get('/api/documents', (req, res) => {
  try {
    const docs = getAllDocuments();
    res.json({ success: true, count: docs.length, documents: docs });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/document', async (req, res) => {
  try {
    const targetPath = req.query.path;
    if (!targetPath || typeof targetPath !== 'string') {
      return res.status(400).json({ success: false, error: 'Query parameter "path" is required' });
    }
    const cleanPath = path.normalize(targetPath).split(path.sep).join('/');
    if (!cleanPath.startsWith('english/') && !cleanPath.startsWith('math/')) {
      return res.status(403).json({ success: false, error: 'Access denied to paths outside english/ or math/' });
    }
    if (!cleanPath.endsWith('.md')) {
      return res.status(400).json({ success: false, error: 'Only Markdown (.md) files can be viewed' });
    }
    const fullPath = path.join(__dirname, cleanPath);
    if (!fs.existsSync(fullPath)) {
      return res.status(404).json({ success: false, error: 'Document not found' });
    }
    const rawMarkdown = fs.readFileSync(fullPath, 'utf-8');
    res.json(await renderMarkdown(rawMarkdown, cleanPath));
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/document/save', async (req, res) => {
  try {
    const { path: targetPath, content } = req.body;
    if (!targetPath || typeof targetPath !== 'string') {
      return res.status(400).json({ success: false, error: 'Path is required' });
    }
    if (typeof content !== 'string') {
      return res.status(400).json({ success: false, error: 'Content must be a string' });
    }
    const cleanPath = path.normalize(targetPath).split(path.sep).join('/');
    if (!cleanPath.startsWith('english/') && !cleanPath.startsWith('math/')) {
      return res.status(403).json({ success: false, error: 'Access denied to paths outside english/ or math/' });
    }
    if (!cleanPath.endsWith('.md')) {
      return res.status(400).json({ success: false, error: 'Only Markdown (.md) files can be edited' });
    }
    const fullPath = path.join(__dirname, cleanPath);
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    fs.writeFileSync(fullPath, content, 'utf-8');
    res.json({ ...await renderMarkdown(content, cleanPath), message: 'File saved successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/document/create', async (req, res) => {
  try {
    const { path: targetPath, content } = req.body;
    if (!targetPath || typeof targetPath !== 'string') {
      return res.status(400).json({ success: false, error: 'Target path is required' });
    }
    let cleanPath = path.normalize(targetPath).split(path.sep).join('/');
    if (!cleanPath.endsWith('.md')) cleanPath += '.md';
    if (!cleanPath.startsWith('english/') && !cleanPath.startsWith('math/')) {
      return res.status(403).json({ success: false, error: 'Access denied: files must reside within english/ or math/' });
    }
    const fullPath = path.join(__dirname, cleanPath);
    if (fs.existsSync(fullPath)) {
      return res.status(409).json({ success: false, error: 'A file with this name already exists' });
    }
    fs.mkdirSync(path.dirname(fullPath), { recursive: true });
    const docTitle = path.basename(cleanPath, '.md').replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    const initialContent = typeof content === 'string' && content.trim() ? content : `# ${docTitle}\n\nWrite your content here...\n`;
    fs.writeFileSync(fullPath, initialContent, 'utf-8');
    res.json({ ...await renderMarkdown(initialContent, cleanPath), message: 'File created successfully' });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.post('/api/document/preview', async (req, res) => {
  try {
    const { markdown } = req.body;
    const raw = typeof markdown === 'string' ? markdown : '';
    res.json(await renderMarkdown(raw));
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/stats', (req, res) => {
  try {
    const docs = getAllDocuments();
    const categories = {};
    docs.forEach(d => { categories[d.category] = (categories[d.category] || 0) + 1; });
    res.json({ success: true, totalDocuments: docs.length, categories });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

app.get('/api/gemini/status', (req, res) => res.json(geminiStatus(process.env.GEMINI_API_KEY)));

// Gemini Audio STT endpoint (mirrors worker.js)
app.post('/api/transcribe', express.raw({ type: 'audio/*', limit: '6mb' }), async (req, res) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({ success: false, error: 'Gemini chưa được cấu hình.' });
    }
    const contentType = (req.headers['content-type'] || 'audio/webm').split(';')[0].trim();
    const result = await transcribeAudio(getAI(), req.body, contentType);
    res.status(result.status).set(Object.fromEntries(result.headers)).send(await result.text());
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Azure AI Speech Pronunciation Assessment (mirrors worker.js)
const AZURE_TTS_VOICES = new Set([
  'en-US-JennyNeural',
  'en-US-GuyNeural',
  'en-US-AriaNeural',
  'en-GB-SoniaNeural',
  'en-GB-RyanNeural',
  'en-AU-NatashaNeural'
]);

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

app.post('/api/pronunciation', express.raw({ type: 'audio/*', limit: '4mb' }), async (req, res) => {
  try {
    const apiKey = (process.env.AZURE_SPEECH_KEY || '').trim();
    if (!apiKey) {
      return res.status(503).json({
        success: false,
        unconfigured: true,
        error: 'Chưa cấu hình AZURE_SPEECH_KEY và AZURE_SPEECH_REGION trong .env hoặc Cloudflare Secrets.'
      });
    }
    const region = (process.env.AZURE_SPEECH_REGION || 'southeastasia').trim().toLowerCase();
    if (!/^[a-z0-9-]+$/.test(region)) {
      return res.status(500).json({ success: false, error: 'AZURE_SPEECH_REGION không hợp lệ.' });
    }
    let referenceText = '';
    try {
      referenceText = decodeURIComponent(req.headers['x-reference-text'] || '').trim();
    } catch {
      return res.status(400).json({ success: false, error: 'Đoạn văn mẫu không hợp lệ.' });
    }
    if (!referenceText || referenceText.length > 1500) {
      return res.status(400).json({ success: false, error: 'Hãy nhập đoạn văn tiếng Anh từ 1 đến 1500 ký tự.' });
    }
    if (!Buffer.isBuffer(req.body) || !req.body.length) {
      return res.status(400).json({ success: false, error: 'Đoạn ghi âm trống.' });
    }
    const paHeader = Buffer.from(JSON.stringify({
      ReferenceText: referenceText,
      GradingSystem: 'HundredMark',
      Granularity: 'Phoneme',
      Dimension: 'Comprehensive',
      PhonemeAlphabet: 'IPA',
      EnableMiscue: true,
      EnableProsodyAssessment: true
    }), 'utf8').toString('base64');

    const endpoint = `https://${region}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=en-US&format=detailed`;
    const azureRes = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': apiKey,
        'Content-Type': 'audio/wav; codecs=audio/pcm; samplerate=16000',
        Accept: 'application/json',
        'Pronunciation-Assessment': paHeader
      },
      body: req.body
    });
    if (!azureRes.ok) {
      const detail = await azureRes.text().catch(() => '');
      const status = azureRes.status === 401 || azureRes.status === 403 ? 401 : 502;
      const msg = status === 401
        ? 'Azure Speech Key hoặc Region không đúng. Hãy kiểm tra lại AZURE_SPEECH_KEY / AZURE_SPEECH_REGION.'
        : `Azure Speech lỗi (${azureRes.status}): ${detail.slice(0, 160)}`;
      return res.status(status).json({ success: false, error: msg });
    }
    const data = await azureRes.json().catch(() => null);
    const best = data?.NBest?.[0];
    if (!best) {
      return res.status(422).json({
        success: false,
        error: data?.RecognitionStatus === 'NoMatch' || data?.RecognitionStatus === 'InitialSilenceTimeout'
          ? 'Không nghe rõ giọng nói tiếng Anh trong đoạn ghi âm. Hãy thử nói rõ và gần micro hơn.'
          : `Azure không nhận diện được đoạn nói (${data?.RecognitionStatus || 'Unknown'}).`
      });
    }
    const pa = best.PronunciationAssessment || best;
    const round = v => (typeof v === 'number' && Number.isFinite(v) ? Math.round(v) : null);
    const words = (Array.isArray(best.Words) ? best.Words : []).map(w => {
      const wpa = w.PronunciationAssessment || w;
      const phonemes = (Array.isArray(w.Phonemes) ? w.Phonemes : []).map(p => {
        const ppa = p.PronunciationAssessment || p;
        return { phoneme: String(p.Phoneme || ''), score: round(ppa.AccuracyScore) };
      });
      return {
        word: String(w.Word || ''),
        score: round(wpa.AccuracyScore),
        errorType: String(wpa.ErrorType || 'None'),
        phonemes
      };
    });
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      success: true,
      overall: round(pa.PronScore ?? pa.AccuracyScore),
      accuracy: round(pa.AccuracyScore),
      fluency: round(pa.FluencyScore),
      completeness: round(pa.CompletenessScore),
      prosody: round(pa.ProsodyScore),
      recognized: String(best.Display || best.Lexical || ''),
      words
    });
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Azure Neural TTS (6 voices, mirrors worker.js)
app.post('/api/tts', async (req, res) => {
  try {
    const apiKey = (process.env.AZURE_SPEECH_KEY || '').trim();
    if (!apiKey) {
      return res.status(503).json({
        success: false,
        unconfigured: true,
        error: 'Chưa cấu hình AZURE_SPEECH_KEY trong .env hoặc Cloudflare Secrets.'
      });
    }
    const region = (process.env.AZURE_SPEECH_REGION || 'southeastasia').trim().toLowerCase();
    if (!/^[a-z0-9-]+$/.test(region)) {
      return res.status(500).json({ success: false, error: 'AZURE_SPEECH_REGION không hợp lệ.' });
    }
    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    if (!text || text.length > 1500) {
      return res.status(400).json({ success: false, error: 'Đoạn văn cần đọc phải từ 1 đến 1500 ký tự.' });
    }
    const voice = AZURE_TTS_VOICES.has(req.body?.voice) ? req.body.voice : 'en-US-JennyNeural';
    const lang = voice.slice(0, 5);
    const rateNum = Number(req.body?.rate);
    const ratePct = Number.isFinite(rateNum) && rateNum >= 0.7 && rateNum <= 1.3
      ? `${Math.round((rateNum - 1) * 100)}%`
      : '0%';
    const ssml = `<speak version='1.0' xml:lang='${lang}'><voice name='${voice}'><prosody rate='${ratePct}'>${escapeXml(text)}</prosody></voice></speak>`;
    const endpoint = `https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`;
    const azureRes = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Ocp-Apim-Subscription-Key': apiKey,
        'Content-Type': 'application/ssml+xml',
        'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
        'User-Agent': 'bum-study-hub'
      },
      body: ssml
    });
    if (!azureRes.ok) {
      const detail = await azureRes.text().catch(() => '');
      return res.status(azureRes.status === 401 || azureRes.status === 403 ? 401 : 502)
        .json({ success: false, error: `Azure TTS lỗi (${azureRes.status}): ${detail.slice(0, 140)}` });
    }
    const buf = Buffer.from(await azureRes.arrayBuffer());
    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'private, max-age=3600');
    res.send(buf);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// Local dev audio cache (mirrors R2)
const AUDIO_CACHE_DIR = path.join(__dirname, '.audio-cache');
const AUDIO_RETENTION_DAYS = 90;
const AUDIO_RETENTION_MS = AUDIO_RETENTION_DAYS * 24 * 60 * 60 * 1000;
const AUDIO_MAX_BYTES = 15 * 1024 * 1024;
const AUDIO_CONTENT_TYPE = /^audio\/(mpeg|mp3|mp4|x-m4a|m4a|wav|webm|ogg)$/i;

app.get('/api/transcript/audio/:id', (req, res) => {
  const { id } = req.params;
  if (!/^[0-9a-f]{64}$/.test(id)) return res.status(400).json({ success: false, error: 'Invalid audio ID.' });
  const file = path.join(AUDIO_CACHE_DIR, id);
  const metaFile = `${file}.json`;
  if (!fs.existsSync(file)) return res.status(404).json({ success: false, error: 'Audio not found.' });
  const stat = fs.statSync(file);
  if (Date.now() - stat.mtimeMs > AUDIO_RETENTION_MS) {
    try { fs.unlinkSync(file); if (fs.existsSync(metaFile)) fs.unlinkSync(metaFile); } catch { /* ignore */ }
    return res.status(404).json({ success: false, error: 'Audio expired.' });
  }
  const contentType = fs.existsSync(metaFile) ? JSON.parse(fs.readFileSync(metaFile, 'utf8')).contentType : 'audio/mpeg';
  res.setHeader('Content-Type', contentType);
  res.setHeader('Accept-Ranges', 'bytes');
  const range = req.headers.range;
  if (range) {
    const [startStr, endStr] = range.replace(/bytes=/, '').split('-');
    const start = parseInt(startStr, 10) || 0;
    const end = endStr ? Math.min(parseInt(endStr, 10), stat.size - 1) : stat.size - 1;
    res.status(206);
    res.setHeader('Content-Range', `bytes ${start}-${end}/${stat.size}`);
    res.setHeader('Content-Length', end - start + 1);
    return fs.createReadStream(file, { start, end }).pipe(res);
  }
  res.setHeader('Content-Length', stat.size);
  fs.createReadStream(file).pipe(res);
});

app.put('/api/transcript/audio/:id', express.raw({ type: 'audio/*', limit: '15mb' }), (req, res) => {
  const { id } = req.params;
  if (!/^[0-9a-f]{64}$/.test(id)) return res.status(400).json({ success: false, error: 'Invalid audio ID.' });
  const contentType = (req.headers['content-type'] || '').split(';')[0].trim();
  if (!AUDIO_CONTENT_TYPE.test(contentType)) {
    return res.status(415).json({ success: false, error: 'Chỉ hỗ trợ file âm thanh (MP3, M4A, WAV, OGG, WEBM).' });
  }
  if (!Buffer.isBuffer(req.body) || !req.body.length || req.body.length > AUDIO_MAX_BYTES) {
    return res.status(413).json({ success: false, error: 'File âm thanh tối đa 15 MB.' });
  }
  fs.mkdirSync(AUDIO_CACHE_DIR, { recursive: true });
  const file = path.join(AUDIO_CACHE_DIR, id);
  fs.writeFileSync(file, req.body);
  fs.writeFileSync(`${file}.json`, JSON.stringify({ contentType, uploadedAt: Date.now() }));
  res.json({ success: true, size: req.body.length, retentionDays: AUDIO_RETENTION_DAYS });
});

app.delete('/api/transcript/audio/:id', (req, res) => {
  const { id } = req.params;
  if (!/^[0-9a-f]{64}$/.test(id)) return res.status(400).json({ success: false, error: 'Invalid audio ID.' });
  const file = path.join(AUDIO_CACHE_DIR, id);
  try { if (fs.existsSync(file)) fs.unlinkSync(file); if (fs.existsSync(`${file}.json`)) fs.unlinkSync(`${file}.json`); } catch { /* ignore */ }
  res.json({ success: true });
});

app.post(['/api/transcript', '/api/retell'], async (req, res) => {
  try {
    const result = req.path === '/api/transcript'
      ? await transcriptLesson(getAI(), req.body)
      : await retellReview(getAI(), req.body);
    res.status(result.status).set(Object.fromEntries(result.headers));
    await pipeline(Readable.fromWeb(result.body), res);
  } catch (err) {
    if (!res.headersSent) res.status(500).json({ success: false, error: err.message });
  }
});

// Static assets (public/, english/ images, math/ images)
const publicPath = path.join(__dirname, 'public');
app.use(express.static(publicPath));
app.use('/english', express.static(path.join(__dirname, 'english')));
app.use('/math', express.static(path.join(__dirname, 'math')));

app.get('*', (req, res) => {
  res.sendFile(path.join(publicPath, 'index.html'));
});

const server = http.createServer(app);
const host = process.argv.includes('--local') ? '127.0.0.1' : '0.0.0.0';
server.listen(PORT, host, () => {
  console.log(`Bum Study Hub running at http://${host}:${PORT}`);
});
