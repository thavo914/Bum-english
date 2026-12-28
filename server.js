import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { buildAssets } from './src/content/assets.js';
import { route, security } from './src/domain/routes.js';
import { eventCutoff, pruneEvents } from './src/domain/study-events.js';
import { localAudio } from './src/adapters/local-audio.js';
import { pruneAudio } from './src/domain/audio.js';
import { Readable } from 'node:stream';
import { pipeline } from 'node:stream/promises';

export function createApp({ database = process.env.STUDY_DB || '.data/study.sqlite', admin = false,
  dir = admin ? '.generated/admin-assets' : '.generated/assets',
  audioDir = path.join(path.dirname(database), 'audio'),
  speechEnv = process.env, sendSpeech, analysisEnv = process.env, sendGemini, catalogFactory } = {}) {
  const manifest = buildAssets(dir, { catalogFactory });
  fs.mkdirSync(path.dirname(database), { recursive: true });
  const db = new DatabaseSync(database);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 3000;');
  db.exec(fs.readFileSync('migrations/0001_progress.sql', 'utf8'));
  db.exec(fs.readFileSync('migrations/0002_study_roles.sql', 'utf8'));
  db.exec(fs.readFileSync('migrations/0003_study_events.sql', 'utf8'));
  db.exec(fs.readFileSync('migrations/0004_learning_materials.sql', 'utf8'));
  const prune = () => db.prepare(pruneEvents).run(eventCutoff());
  prune();
  // The local preview has one fixed identity per process, never per URL/header.
  const identity = admin ? { owner: 'local-admin', email: 'admin@local.invalid' }
    : { owner: 'local', email: 'learner@local.invalid' };
  // "bum" is the existing schema's tracked-learner key, not an AI/age profile.
  // Keep owner IDs and existing mappings so history is not migrated or reset.
  db.exec(`INSERT OR IGNORE INTO study_roles VALUES ('bum','learner@local.invalid','local')`);
  if (admin) db.exec(`INSERT OR IGNORE INTO study_roles VALUES ('admin','admin@local.invalid','local-admin')`);
  const query = (sql, ...args) => db.prepare(sql).all(...args);
  const app = express();
  const audioStore = localAudio(audioDir);
  app.disable('x-powered-by');
  app.use(['/api/audio', '/api/speech/pronunciation'], express.raw({ type: () => true, limit: '15mb' }));
  app.use(express.json({ limit: '64kb' }));
  app.use(async (req, res) => {
    res.set(security);
    if (!['localhost', '127.0.0.1', '[::1]'].includes(req.hostname) ||
        (req.headers.origin && req.headers.origin !== `http://${req.headers.host}`)) {
      return res.sendStatus(403);
    }
    const special = req.path.startsWith('/api/audio') || req.path.startsWith('/api/speech/');
    const controller = req.path.startsWith('/api/analysis/') ? new AbortController() : null;
    if (controller) res.once('close', () => { if (!res.writableEnded) controller.abort(); });
    const request = special ? new Request(`http://${req.headers.host}${req.originalUrl}`, {
      method: req.method, headers: req.headers,
      ...(!['GET', 'HEAD'].includes(req.method) && { body: Buffer.isBuffer(req.body) ? req.body : JSON.stringify(req.body) })
    }) : undefined;
    const result = await route({
      url: new URL(req.originalUrl, 'http://localhost'), method: req.method, json: async () => req.body,
      ...identity, query, manifest, asset: file => file, request, audioStore, speechEnv, sendSpeech, analysisEnv, sendGemini,
      requestSignal: controller?.signal
    });
    if (typeof result === 'string') return res.sendFile(result.slice(1), { root: dir, cacheControl: false });
    res.status(result.status).set(Object.fromEntries(result.headers));
    if (result.body) await pipeline(Readable.fromWeb(result.body), res);
    else res.end();
  });
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    res.status(error.status || 500).json({ error: 'Không thể xử lý dữ liệu. Hãy thử lại.' });
  });
  return { app, db, manifest, prune, pruneAudio: () => pruneAudio(audioStore) };
}

if (import.meta.main) {
  const admin = process.argv.includes('--admin');
  const port = Number(process.env.PORT || (admin ? 3002 : 3000));
  const host = !admin && process.env.STUDY_CONTAINER === '1' ? '0.0.0.0' : '127.0.0.1';
  const { app, prune, pruneAudio: cleanupAudio } = createApp({ admin });
  cleanupAudio().catch(() => console.error('Không dọn được audio đã hết hạn.'));
  setInterval(() => cleanupAudio().catch(() => console.error('Không dọn được audio đã hết hạn.')), 86400000).unref();
  setInterval(() => {
    try { prune(); }
    catch { console.error('Không dọn được nhật ký học tập. Sẽ thử lại sau một phút.'); }
  }, 60000).unref();
  app.listen(port, host, () => console.log(`Study Hub: http://127.0.0.1:${port}/${admin ? '#admin' : ''}`));
}
