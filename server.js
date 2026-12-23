import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { buildAssets } from './src/content/assets.js';
import { route, security } from './src/domain/routes.js';

export function createApp({ database = process.env.STUDY_DB || '.data/study.sqlite', dir = '.generated/assets' } = {}) {
  const manifest = buildAssets(dir);
  fs.mkdirSync(path.dirname(database), { recursive: true });
  const db = new DatabaseSync(database);
  db.exec('PRAGMA journal_mode = WAL; PRAGMA busy_timeout = 3000;');
  db.exec(fs.readFileSync('migrations/0001_progress.sql', 'utf8'));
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
      owner: 'local', query, manifest, asset: file => file
    });
    if (typeof result === 'string') return res.sendFile(result.slice(1), { root: dir, cacheControl: false });
    res.status(result.status).set(Object.fromEntries(result.headers)).end(await result.text());
  });
  app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    res.status(error.status || 500).json({ error: 'Không thể xử lý dữ liệu. Hãy thử lại.' });
  });
  return { app, db, manifest };
}

if (import.meta.main) {
  const port = Number(process.env.PORT || 3000);
  const host = process.env.STUDY_CONTAINER === '1' ? '0.0.0.0' : '127.0.0.1';
  const { app } = createApp();
  app.listen(port, host, () => console.log(`Bum Study Hub: http://127.0.0.1:${port}`));
}
