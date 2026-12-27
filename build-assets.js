import fs from 'node:fs';
import path from 'node:path';
import { renderMarkdown } from './markdown.js';
import { buildNoteDeck } from './study-notes.js';

const STATIC_EXT = /\.(png|jpe?g|gif|svg|webp)$/i;

// Keep the repository, .env, PDFs and local SQLite files outside the Worker asset tree.
export async function buildAssets() {
  const output = '.cloudflare/bum-public';
  fs.rmSync(output, { recursive: true, force: true });
  fs.mkdirSync(output, { recursive: true });

  // Copy all frontend app files from public/
  for (const entry of fs.readdirSync('public', { withFileTypes: true })) {
    if (!entry.isFile()) continue;
    fs.copyFileSync(path.join('public', entry.name), path.join(output, entry.name));
  }

  const documents = [];
  for (const root of ['english', 'math']) {
    if (!fs.existsSync(root)) continue;
    for (const entry of fs.readdirSync(root, { recursive: true, withFileTypes: true })) {
      if (!entry.isFile() || entry.name === 'AGENTS.md') continue;
      const file = path.join(entry.parentPath, entry.name).split(path.sep).join('/');
      if (file.split('/').some(part => part.startsWith('.') || part === 'node_modules')) continue;

      if (STATIC_EXT.test(file)) {
        fs.mkdirSync(path.dirname(`${output}/${file}`), { recursive: true });
        fs.copyFileSync(file, `${output}/${file}`);
      } else if (file.endsWith('.md')) {
        // Pre-render once at build time so even the longest lessons fit the Worker CPU budget.
        const doc = await renderMarkdown(fs.readFileSync(file, 'utf8'), file);
        const { success, html, headings, rawMarkdown, frontMatter, frontMatterRaw, frontMatterHtml, ...metadata } = doc;
        documents.push(metadata);
        const target = `${output}/_library/${file}.json`;
        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.writeFileSync(target, JSON.stringify(doc));
      }
    }
  }

  const deck = buildNoteDeck('.');
  fs.writeFileSync(`${output}/_library/index.json`, JSON.stringify(documents));
  fs.writeFileSync(`${output}/_library/deck.json`, JSON.stringify(deck));
  console.log(`Bum Study Hub: ${documents.length} documents, ${deck.length} starter FSRS cards`);
  return output;
}
