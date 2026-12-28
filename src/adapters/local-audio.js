import fs from 'node:fs/promises';
import path from 'node:path';

// R2-compatible adapter. Audio stays outside public/, under the same local data directory.
export function localAudio(root) {
  const file = key => {
    if (!/^audio\/[a-f\d]{64}\/[a-f\d-]{36}$/.test(key)) throw Error('Invalid private audio key');
    return path.join(root, key);
  };
  async function head(key) {
    try { return JSON.parse(await fs.readFile(file(key) + '.json', 'utf8')); }
    catch (e) { if (e.code === 'ENOENT') return null; throw e; }
  }
  return {
    head,
    async put(key, bytes, options) {
      const target = file(key);
      await fs.mkdir(path.dirname(target), { recursive: true });
      await fs.writeFile(target + '.bin', bytes);
      await fs.writeFile(target + '.json', JSON.stringify({ key, size: bytes.length, uploaded: new Date().toISOString(), ...options }));
    },
    async get(key, { range } = {}) {
      const meta = await head(key);
      if (!meta) return null;
      try {
        const handle = await fs.open(file(key) + '.bin', 'r');
        try {
          const bytes = new Uint8Array(range?.length ?? meta.size);
          await handle.read(bytes, 0, bytes.length, range?.offset ?? 0);
          return { ...meta, body: bytes };
        } finally { await handle.close(); }
      } catch (e) { if (e.code === 'ENOENT') return null; throw e; }
    },
    async delete(keys) {
      for (const key of Array.isArray(keys) ? keys : [keys]) {
        await Promise.all(['.bin', '.json'].map(ext => fs.rm(file(key) + ext, { force: true })));
      }
    },
    async list({ prefix, cursor, limit = 50 }) {
      const directory = path.join(root, prefix);
      const found = [];
      async function walk(dir) {
        let entries;
        try { entries = await fs.readdir(dir, { withFileTypes: true }); }
        catch (e) { if (e.code === 'ENOENT') return; throw e; }
        for (const entry of entries) {
          if (entry.isSymbolicLink()) continue;
          const target = path.join(dir, entry.name);
          if (entry.isDirectory()) await walk(target);
          else if (entry.name.endsWith('.json')) {
            const meta = JSON.parse(await fs.readFile(target, 'utf8'));
            if (meta.key.startsWith(prefix) && (!cursor || meta.key > cursor)) found.push(meta);
          }
        }
      }
      await walk(directory);
      found.sort((a, b) => a.key < b.key ? -1 : a.key > b.key ? 1 : 0);
      const objects = found.slice(0, limit);
      return { objects, truncated: found.length > limit, cursor: objects.at(-1)?.key };
    }
  };
}
