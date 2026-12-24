import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { buildAssets } from './src/content/assets.js';
import { route, security } from './src/domain/routes.js';
import { eventCutoff, pruneEvents } from './src/domain/study-events.js';

export function createApp({ database = process.env.STUDY_DB || '.data/study.sqlite', admin = false,
  dir = admin ? '.generated/admin-assets' : '.generated/assets' } = {}) {
  const manifest = buildAssets(dir);
  fs.mkdirSync(path.dirname(database), { recursive: true });
  const db = new DatabaseSync(database);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 3000;');
  db.exec(fs.readFileSync('migrations/0001_progress.sql', 'utf8'));
  db.exec(fs.readFileSync('migrations/0002_study_roles.sql', 'utf8'));
  db.exec(fs.readFileSync('migrations/0003_study_events.sql', 'utf8'));
  const prune = () => db.prepare(pruneEvents).run(eventCutoff());
  prune();
  // The local preview has one fixed identity per process, never per URL/header.
  const identity = admin ? { owner: 'local-admin', email: 'admin@local.invalid' }
    : { owner: 'local', email: 'bum@local.invalid' };
  db.exec(`INSERT OR IGNORE INTO study_roles VALUES ('bum','bum@local.invalid','local')`);
  if (admin) db.exec(`INSERT OR IGNORE INTO study_roles VALUES ('admin','admin@local.invalid','local-admin')`);
  const query = (sql, ...args) => db.prepare(sql).all(...args);
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));
  app.use(async (req, res) => {
    res.set(security);
    if (!['localhost', '127.0.0.1', '[::1]'].includes(req.hostname) ||
        (req.headers.origin && req.headers.origin !== `http://${req.headers.host}`)) {
      return res.sendStatus(403);
    }
    const result = await route({
      url: new URL(req.originalUrl, 'http://localhost'), method: req.method, json: async () => req.body,
      ...identity, query, manifest, asset: file => file
    });
    if (typeof result === 'string') return res.sendFile(result.slice(1), { root: dir, cacheControl: false });
    res.status(result.status).set(Object.fromEntries(result.headers)).end(await result.text());
  });
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    res.status(error.status || 500).json({ error: 'Không thể xử lý dữ liệu. Hãy thử lại.' });
  });
  return { app, db, manifest, prune };
}

if (import.meta.main) {
  const admin = process.argv.includes('--admin');
  const port = Number(process.env.PORT || (admin ? 3002 : 3000));
  const host = !admin && process.env.STUDY_CONTAINER === '1' ? '0.0.0.0' : '127.0.0.1';
  const { app, prune } = createApp({ admin });
  setInterval(() => {
    try { prune(); }
    catch { console.error('Không dọn được nhật ký học tập. Sẽ thử lại sau một phút.'); }
  }, 60000).unref();
  app.listen(port, host, () => console.log(`Bum Study Hub: http://127.0.0.1:${port}/${admin ? '#admin' : ''}`));
}
