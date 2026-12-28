import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { createApp } from '../server.js';
import { demoTranscript, demoTranscriptId, demoLesson, supportedDemoTranscript } from './fixtures/transcript-demo.js';

export function createDemoApp({ directory = '.generated/local-demo' } = {}) {
  const assets = path.join(directory, 'assets');
  // Never read .env, use STUDY_DB, or inherit real provider credentials.
  const core = createApp({ database: path.join(directory, 'demo.sqlite'), dir: assets,
    audioDir: path.join(directory, 'audio'), speechEnv: {},
    analysisEnv: { GEMINI_API_KEY: 'local-demo-placeholder-not-a-key', GEMINI_MODEL: 'gemini-local-demo' },
    sendGemini: async (url, init) => {
      const payload = JSON.parse(JSON.parse(init.body).contents[0].parts[0].text);
      return Response.json({ candidates: [{ finishReason: 'STOP', content: {
        parts: [{ text: JSON.stringify(demoLesson(payload.lines)) }]
      } }] });
    } });
  const seed = (key, value) => core.db.prepare(`INSERT OR IGNORE INTO learning_progress
    (owner,item,content,revision,mutation,updated) VALUES (?,?,?,1,?,?)`)
    .run('local', key, JSON.stringify(value), crypto.randomUUID(), Date.now());
  seed(`transcript:${demoTranscriptId}`, { text: demoTranscript, source: '', part: 0 });
  seed(`transcript-meta:${demoTranscriptId}`, { title: 'DEMO · Đổi lịch trận đấu', category: 'other', lesson: 'DEMO 1',
    steps: [false, false, false, false], retell: '', audio: '' });

  const index = path.join(assets, 'index.html');
  const banner = `<aside id="local-demo-banner" class="wrap" role="note"
    style="position:sticky;top:80px;z-index:8;padding:12px 16px;margin-top:14px;border:1px solid #e6bb57;border-radius:12px;background:#fff4cc;color:#684c08;font-size:14px">
    <strong>DEMO LOCAL · Không phải Gemini thật.</strong> Kết quả soạn sẵn, không gửi nội dung ra ngoài, không tốn phí.
    Dữ liệu demo tách riêng. Chỉ hỗ trợ bài mẫu này và nút “Dùng ví dụ”.
    <a href="/#english/transcript?id=${demoTranscriptId}" style="text-decoration:underline;font-weight:700">Mở bài mẫu</a>
  </aside>`;
  fs.writeFileSync(index, fs.readFileSync(index, 'utf8').replace('<main class="wrap"', `${banner}\n  <main class="wrap"`));

  // Explicit opt-in development server only; no Worker/production code imports it.
  const app = express();
  app.use('/api/analysis', express.json({ limit: '64kb' }), (req, res, next) => {
    if (req.path === '/card') return res.status(400).json({ error: 'Demo chỉ mô phỏng transcript mẫu, không phân tích thẻ mới.' });
    if (req.path !== '/transcript') return next();
    if (req.body?.model && req.body.model !== 'gemini-local-demo') return res.status(400).json({
      error: 'Demo chỉ dùng model mô phỏng gemini-local-demo, không gọi các model Gemini thật.'
    });
    const row = core.db.prepare('SELECT content FROM learning_progress WHERE owner=? AND item=?')
      .get('local', `transcript:${req.body?.id}`);
    const transcript = row && JSON.parse(row.content);
    if (!supportedDemoTranscript(transcript?.text)) return res.status(400).json({
      error: 'Demo chỉ hỗ trợ bài mẫu “Đổi lịch trận đấu” hoặc “Dùng ví dụ”. Không có AI thật để xử lý văn bản khác.'
    });
    return next();
  });
  app.use(core.app);
  return { ...core, app };
}

if (import.meta.main) {
  const { app } = createDemoApp();
  app.listen(3001, '127.0.0.1', () => console.log(
    `DEMO LOCAL (không gọi Gemini): http://127.0.0.1:3001/#english/transcript?id=${demoTranscriptId}`));
}
