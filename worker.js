import { GoogleGenAI } from '@google/genai/web';
import { analyzeDoc, renderMarkdown } from './markdown.js';
import { geminiStatus, retellReview, transcribeAudio, transcriptLesson } from './gemini.js';
import { study } from './study.js';

const fail = (status, error) => Response.json({ success: false, error }, { status });

const SCHEMA_SQL = [
  `CREATE TABLE IF NOT EXISTS edits (
    path TEXT PRIMARY KEY,
    content TEXT NOT NULL,
    metadata TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )`,
  `CREATE TABLE IF NOT EXISTS study_cards (
    owner TEXT NOT NULL,
    id TEXT NOT NULL,
    content TEXT NOT NULL,
    signature TEXT NOT NULL,
    archived INTEGER NOT NULL DEFAULT 0,
    updated INTEGER NOT NULL,
    PRIMARY KEY (owner, id)
  )`,
  `CREATE UNIQUE INDEX IF NOT EXISTS study_distinct ON study_cards(owner, signature) WHERE archived = 0`,
  `CREATE TABLE IF NOT EXISTS study_reviews (
    owner TEXT NOT NULL,
    id TEXT NOT NULL,
    rep INTEGER NOT NULL,
    day TEXT NOT NULL,
    reviewed INTEGER NOT NULL,
    rating INTEGER NOT NULL,
    state TEXT NOT NULL,
    PRIMARY KEY (owner, id, rep)
  )`,
  `CREATE INDEX IF NOT EXISTS study_history ON study_reviews(owner, day, rep)`,
  `CREATE TABLE IF NOT EXISTS learning_progress (
    owner TEXT NOT NULL,
    item TEXT NOT NULL,
    content TEXT NOT NULL,
    updated INTEGER NOT NULL,
    PRIMARY KEY (owner, item)
  )`,
  `CREATE TABLE IF NOT EXISTS transcript_parts (
    owner TEXT NOT NULL,
    id TEXT NOT NULL,
    part INTEGER NOT NULL,
    total INTEGER NOT NULL,
    source TEXT,
    content TEXT NOT NULL,
    updated INTEGER NOT NULL,
    PRIMARY KEY (owner, id, part)
  )`
];

let schemaReady = null;
async function ensureDb(env) {
  const db = env.EDITS || env.DB;
  if (!db) throw new Error('D1 database binding (EDITS / DB) is not configured.');
  if (!schemaReady) {
    schemaReady = db.batch(SCHEMA_SQL.map(sql => db.prepare(sql))).catch(err => {
      schemaReady = null;
      throw err;
    });
  }
  await schemaReady;
  return db;
}
const AUDIO_RETENTION_DAYS = 90;
const AUDIO_RETENTION_MS = AUDIO_RETENTION_DAYS * 24 * 60 * 60 * 1000;
const AUDIO_MAX_BYTES = 15 * 1024 * 1024;
const AUDIO_CONTENT_TYPE = /^audio\/(mpeg|mp3|mp4|x-m4a|m4a|wav|webm|ogg)$/i;

function validAudioId(id) {
  return typeof id === 'string' && /^[0-9a-f]{64}$/.test(id);
}

function audioKey(user, id) {
  return `audio/${encodeURIComponent(user)}/${id}`;
}

async function pruneExpiredAudio(bucket) {
  if (!bucket) return;
  const cutoff = Date.now() - AUDIO_RETENTION_MS;
  let cursor;
  do {
    const page = await bucket.list({ prefix: 'audio/', cursor, limit: 200 });
    const expired = page.objects
      .filter(obj => obj.uploaded && obj.uploaded.getTime() < cutoff)
      .map(obj => obj.key);
    if (expired.length) await bucket.delete(expired);
    cursor = page.truncated ? page.cursor : undefined;
  } while (cursor);
}

async function handleAudio(request, env, ctx, user, id) {
  if (!env.AUDIO) return fail(503, 'Audio storage (R2) is not configured.');
  if (!validAudioId(id)) return fail(400, 'Invalid audio ID.');
  const key = audioKey(user, id);

  if (request.method === 'GET') {
    const rangeHeader = request.headers.get('Range');
    const object = await env.AUDIO.get(key, rangeHeader ? { range: request.headers } : undefined);
    if (!object) return fail(404, 'Audio not found.');
    if (object.uploaded && Date.now() - object.uploaded.getTime() > AUDIO_RETENTION_MS) {
      ctx.waitUntil(env.AUDIO.delete(key));
      return fail(404, 'Audio expired.');
    }
    const headers = new Headers();
    object.writeHttpMetadata(headers);
    if (!headers.get('Content-Type')) headers.set('Content-Type', 'audio/mpeg');
    headers.set('Accept-Ranges', 'bytes');
    headers.set('Cache-Control', 'private, max-age=3600');
    if (object.range && rangeHeader) {
      const { offset = 0, length = object.size - offset } = object.range;
      headers.set('Content-Range', `bytes ${offset}-${offset + length - 1}/${object.size}`);
      headers.set('Content-Length', String(length));
      return new Response(object.body, { status: 206, headers });
    }
    headers.set('Content-Length', String(object.size));
    return new Response(object.body, { status: 200, headers });
  }

  if (request.method === 'PUT') {
    const contentType = (request.headers.get('Content-Type') || '').split(';')[0].trim();
    if (!AUDIO_CONTENT_TYPE.test(contentType)) {
      return fail(415, 'Chỉ hỗ trợ file âm thanh (MP3, M4A, WAV, OGG, WEBM).');
    }
    const length = Number(request.headers.get('Content-Length'));
    if (!length || length > AUDIO_MAX_BYTES) {
      return fail(413, 'File âm thanh tối đa 15 MB.');
    }
    await env.AUDIO.put(key, request.body, {
      httpMetadata: { contentType },
      customMetadata: { uploadedAt: String(Date.now()), user }
    });
    ctx.waitUntil(pruneExpiredAudio(env.AUDIO));
    return Response.json({ success: true, size: length, retentionDays: AUDIO_RETENTION_DAYS });
  }

  if (request.method === 'DELETE') {
    await env.AUDIO.delete(key);
    return Response.json({ success: true });
  }

  return fail(405, 'Method not allowed.');
}

function toBase64Utf8(str) {
  const bytes = new TextEncoder().encode(str);
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

async function handlePronunciation(request, env) {
  const apiKey = (env.AZURE_SPEECH_KEY || '').trim();
  if (!apiKey) {
    return Response.json({
      success: false,
      unconfigured: true,
      error: 'Chưa cấu hình AZURE_SPEECH_KEY và AZURE_SPEECH_REGION trong Cloudflare Secrets.'
    }, { status: 503 });
  }
  const region = (env.AZURE_SPEECH_REGION || 'southeastasia').trim().toLowerCase();
  if (!/^[a-z0-9-]+$/.test(region)) return fail(500, 'AZURE_SPEECH_REGION không hợp lệ.');

  let referenceText = '';
  try {
    referenceText = decodeURIComponent(request.headers.get('X-Reference-Text') || '').trim();
  } catch {
    return fail(400, 'Đoạn văn mẫu không hợp lệ.');
  }
  if (!referenceText || referenceText.length > 1500) {
    return fail(400, 'Hãy nhập đoạn văn tiếng Anh từ 1 đến 1500 ký tự.');
  }

  const len = Number(request.headers.get('Content-Length') || 0);
  if (len > 4 * 1024 * 1024) return fail(413, 'File ghi âm tối đa 4 MB (~45 giây).');
  const wavBuffer = await request.arrayBuffer();
  if (!wavBuffer.byteLength || wavBuffer.byteLength > 4 * 1024 * 1024) {
    return fail(400, 'Đoạn ghi âm trống hoặc quá dài.');
  }

  const paHeader = toBase64Utf8(JSON.stringify({
    ReferenceText: referenceText,
    GradingSystem: 'HundredMark',
    Granularity: 'Phoneme',
    Dimension: 'Comprehensive',
    PhonemeAlphabet: 'IPA',
    EnableMiscue: true,
    EnableProsodyAssessment: true
  }));

  const endpoint = `https://${region}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=en-US&format=detailed`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Ocp-Apim-Subscription-Key': apiKey,
      'Content-Type': 'audio/wav; codecs=audio/pcm; samplerate=16000',
      Accept: 'application/json',
      'Pronunciation-Assessment': paHeader
    },
    body: wavBuffer
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    const msg = res.status === 401 || res.status === 403
      ? 'Azure Speech Key hoặc Region không đúng. Hãy kiểm tra lại AZURE_SPEECH_KEY / AZURE_SPEECH_REGION.'
      : `Azure Speech lỗi (${res.status}): ${detail.slice(0, 160)}`;
    return fail(res.status === 401 || res.status === 403 ? 401 : 502, msg);
  }

  const data = await res.json().catch(() => null);
  const best = data?.NBest?.[0];
  if (!best) {
    return Response.json({
      success: false,
      error: data?.RecognitionStatus === 'NoMatch' || data?.RecognitionStatus === 'InitialSilenceTimeout'
        ? 'Không nghe rõ giọng nói tiếng Anh trong đoạn ghi âm. Hãy thử nói rõ và gần micro hơn.'
        : `Azure không nhận diện được đoạn nói (${data?.RecognitionStatus || 'Unknown'}).`
    }, { status: 422 });
  }

  const pa = best.PronunciationAssessment || best;
  const round = v => (typeof v === 'number' && Number.isFinite(v) ? Math.round(v) : null);
  const words = (Array.isArray(best.Words) ? best.Words : []).map(w => {
    const wpa = w.PronunciationAssessment || w;
    const phonemes = (Array.isArray(w.Phonemes) ? w.Phonemes : []).map(p => {
      const ppa = p.PronunciationAssessment || p;
      return {
        phoneme: String(p.Phoneme || ''),
        score: round(ppa.AccuracyScore)
      };
    });
    return {
      word: String(w.Word || ''),
      score: round(wpa.AccuracyScore),
      errorType: String(wpa.ErrorType || 'None'),
      phonemes
    };
  });

  return Response.json({
    success: true,
    overall: round(pa.PronScore ?? pa.AccuracyScore),
    accuracy: round(pa.AccuracyScore),
    fluency: round(pa.FluencyScore),
    completeness: round(pa.CompletenessScore),
    prosody: round(pa.ProsodyScore),
    recognized: String(best.Display || best.Lexical || ''),
    words
  }, { headers: { 'Cache-Control': 'no-store' } });
}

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

async function handleAzureTts(env, body) {
  const apiKey = (env.AZURE_SPEECH_KEY || '').trim();
  if (!apiKey) {
    return Response.json({
      success: false,
      unconfigured: true,
      error: 'Chưa cấu hình AZURE_SPEECH_KEY trong Cloudflare Secrets.'
    }, { status: 503 });
  }
  const region = (env.AZURE_SPEECH_REGION || 'southeastasia').trim().toLowerCase();
  if (!/^[a-z0-9-]+$/.test(region)) return fail(500, 'AZURE_SPEECH_REGION không hợp lệ.');

  const text = typeof body?.text === 'string' ? body.text.trim() : '';
  if (!text || text.length > 1500) return fail(400, 'Đoạn văn cần đọc phải từ 1 đến 1500 ký tự.');
  const voice = AZURE_TTS_VOICES.has(body?.voice) ? body.voice : 'en-US-JennyNeural';
  const lang = voice.slice(0, 5);
  const rateNum = Number(body?.rate);
  const ratePct = Number.isFinite(rateNum) && rateNum >= 0.7 && rateNum <= 1.3
    ? `${Math.round((rateNum - 1) * 100)}%`
    : '0%';

  const ssml = `<speak version='1.0' xml:lang='${lang}'><voice name='${voice}'><prosody rate='${ratePct}'>${escapeXml(text)}</prosody></voice></speak>`;
  const endpoint = `https://${region}.tts.speech.microsoft.com/cognitiveservices/v1`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Ocp-Apim-Subscription-Key': apiKey,
      'Content-Type': 'application/ssml+xml',
      'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3',
      'User-Agent': 'bum-study-hub'
    },
    body: ssml
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    return fail(res.status === 401 || res.status === 403 ? 401 : 502, `Azure TTS lỗi (${res.status}): ${detail.slice(0, 140)}`);
  }
  return new Response(res.body, {
    status: 200,
    headers: {
      'Content-Type': 'audio/mpeg',
      'Cache-Control': 'private, max-age=3600'
    }
  });
}

function validPath(file) {
  return typeof file === 'string' && file.length <= 512 &&
    /^(english|math)\/.+\.md$/.test(file) && !/[\\?#%\x00-\x1f]/.test(file) &&
    file.split('/').every(part => part && !part.startsWith('.') && part !== 'AGENTS.md');
}

function libraryAsset(env, url, file) {
  const path = file.split('/').map(encodeURIComponent).join('/');
  return env.ASSETS.fetch(new URL(`/_library/${path}.json`, url).href);
}

async function listDocuments(env, url) {
  const db = await ensureDb(env);
  const [base, edits] = await Promise.all([
    libraryAsset(env, url, 'index'),
    db.prepare('SELECT metadata FROM edits').all()
  ]);
  if (!base.ok) throw new Error('Missing document index');
  const byPath = new Map((await base.json()).map(doc => [doc.path, doc]));
  for (const { metadata } of edits.results) {
    const doc = JSON.parse(metadata);
    byPath.set(doc.path, doc);
  }
  const documents = [...byPath.values()];
  if (url.pathname === '/api/stats') {
    const categories = Object.create(null);
    for (const { category } of documents) categories[category] = (categories[category] || 0) + 1;
    return Response.json({ success: true, totalDocuments: documents.length, categories });
  }
  documents.sort((a, b) => a.sortOrder - b.sortOrder || a.title.localeCompare(b.title));
  return Response.json({ success: true, count: documents.length, documents });
}

async function readDocument(env, url, file, raw = false) {
  if (!validPath(file)) return fail(400, 'Invalid Markdown path.');
  const db = await ensureDb(env);
  const edit = await db.prepare('SELECT content FROM edits WHERE path = ?').bind(file).first();
  if (edit && !raw) return Response.json(await renderMarkdown(edit.content, file));
  const base = edit ? null : await libraryAsset(env, url, file);
  if (base && !base.ok) return fail(404, 'Document not found.');
  if (raw) {
    const content = edit ? edit.content : (await base.json()).rawMarkdown;
    return new Response(content, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  }
  return new Response(base.body, { headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
}

async function writeDocument(env, url, { path, content }, create) {
  if (create && typeof path === 'string' && !path.endsWith('.md')) path += '.md';
  if (!validPath(path)) return fail(400, 'Use a Markdown path under english/ or math/.');
  const conflict = () => fail(409, 'A file with this name already exists.');
  if (create) {
    const existing = await libraryAsset(env, url, path);
    if (existing.ok) return conflict();
    if (existing.status !== 404) return fail(502, 'Cannot check existing documents.');
    if (!content?.trim()) content = `# ${path.split('/').pop().slice(0, -3).replace(/[-_]/g, ' ')}\n`;
  }
  if (typeof content !== 'string') return fail(400, 'Content must be a string.');
  const doc = await renderMarkdown(content, path);
  const onConflict = create ? 'DO NOTHING' :
    'DO UPDATE SET content = excluded.content, metadata = excluded.metadata, updated_at = CURRENT_TIMESTAMP';
  const db = await ensureDb(env);
  const result = await db.prepare(`
    INSERT INTO edits (path, content, metadata) VALUES (?, ?, ?)
    ON CONFLICT(path) ${onConflict}
  `).bind(path, content, JSON.stringify(analyzeDoc(path, content))).run();
  if (!result.meta.changes) return conflict();
  return Response.json({ ...doc, message: create ? 'File created successfully' : 'File saved successfully' });
}

async function route(request, env, ctx) {
  const url = new URL(request.url);
  const path = url.pathname;
  const origin = request.headers.get('Origin');
  if (origin && origin !== url.origin) return fail(403, 'Invalid origin.');
  const user = request.headers.get('Cf-Access-Authenticated-User-Email') || 'bum';

  if (path.startsWith('/api/transcript/audio/')) {
    return handleAudio(request, env, ctx, user, path.slice('/api/transcript/audio/'.length));
  }
  if (request.method === 'POST' && path === '/api/transcribe') {
    if (!env.GEMINI_API_KEY) return fail(503, 'Gemini chưa được cấu hình.');
    const contentType = (request.headers.get('Content-Type') || 'audio/webm').split(';')[0].trim();
    if (!/^audio\/(webm|ogg|mp4|x-m4a|m4a|mpeg|mp3|wav)$/i.test(contentType)) {
      return fail(415, 'Định dạng audio không được hỗ trợ.');
    }
    const len = Number(request.headers.get('Content-Length') || 0);
    if (len > 6 * 1024 * 1024) return fail(413, 'Đoạn ghi âm tối đa 6 MB.');
    const buf = await request.arrayBuffer();
    if (!buf.byteLength || buf.byteLength > 6 * 1024 * 1024) {
      return fail(400, 'Đoạn ghi âm trống hoặc quá dài (tối đa 6 MB).');
    }
    return transcribeAudio(new GoogleGenAI({ apiKey: env.GEMINI_API_KEY }), buf, contentType);
  }
  if (request.method === 'POST' && path === '/api/pronunciation') {
    return handlePronunciation(request, env);
  }
  const studyRequest = (action, body = {}) => study(
    async (sql, ...args) => {
      const db = await ensureDb(env);
      return (await db.prepare(sql).bind(...args).all()).results;
    },
    user, action, body,
    action === 'analyze' && env.GEMINI_API_KEY ? new GoogleGenAI({ apiKey: env.GEMINI_API_KEY }) : null
  );

  if (request.method === 'GET') {
    if (path === '/api/study/deck') return libraryAsset(env, url, 'deck');
    if (path === '/api/study') return studyRequest('list');
    if (path === '/health' || path === '/api/health') {
      return Response.json({ status: 'ok', timestamp: new Date().toISOString() });
    }
    if (path === '/api/documents' || path === '/api/stats') return listDocuments(env, url);
    if (path === '/api/document') return readDocument(env, url, url.searchParams.get('path'));
    if (path === '/api/gemini/status') return Response.json(geminiStatus(env.GEMINI_API_KEY));
    if (/^\/(english|math)\/.+\.md$/.test(path)) {
      return readDocument(env, url, decodeURIComponent(path.slice(1)), true);
    }
  }

  if (request.method === 'POST' && path.startsWith('/api/')) {
    if (!request.headers.get('Content-Type')?.startsWith('application/json')) return fail(415, 'JSON required.');
    const length = Number(request.headers.get('Content-Length'));
    if (!length || length > 1024 * 1024) return fail(413, 'Expected a JSON body of up to 1 MiB.');
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== 'object') return fail(400, 'Invalid JSON.');
    if (path.startsWith('/api/study/')) return studyRequest(path.slice('/api/study/'.length), body);
    if (path === '/api/document/preview') {
      if (typeof body.markdown !== 'string') return fail(400, 'Markdown is required.');
      return Response.json(await renderMarkdown(body.markdown));
    }
    if (path === '/api/document/create' || path === '/api/document/save') {
      return writeDocument(env, url, body, path.endsWith('/create'));
    }
    if (path === '/api/tts') {
      return handleAzureTts(env, body);
    }
    if (path === '/api/transcript' || path === '/api/retell') {
      if (!env.GEMINI_API_KEY) return fail(503, 'Gemini is not configured.');
      const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
      return path === '/api/transcript' ? transcriptLesson(ai, body) : retellReview(ai, body);
    }
  }
  return fail(404, 'Not found.');
}

export default {
  async fetch(request, env, ctx) {
    try {
      return await route(request, env, ctx);
    } catch (error) {
      console.error('Bum Study Hub request failed', new URL(request.url).pathname, error.name);
      return fail(500, 'Could not complete the request.');
    }
  },
  async scheduled(event, env, ctx) {
    ctx.waitUntil(pruneExpiredAudio(env.AUDIO));
  }
};
