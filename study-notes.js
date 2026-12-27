import fs from 'node:fs';
import path from 'node:path';
import { load } from 'js-yaml';

const tidy = s => s
  .replace(/\[([^\]]+)\]\(file:[^)]+\)/g, '$1')
  .replace(/<br\s*\/?>/gi, ' · ')
  .replace(/[*`]/g, '')
  .replace(/\s+/g, ' ')
  .trim();
const plain = s => tidy(s).replace(/\s+\/\s+/g, ' ').replace(/^["“]|["”]$/g, '').trim();
const normalize = s => s.toLowerCase().replace(/[‘’]/g, "'").replace(/[.!?…]+$/, '').trim();
const stripPos = s => tidy(s).replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();

// Extract vocabulary cards directly from Bum's `01-knowledge.md` Word Power / Word Family tables
function extractWordPowerTables(text, file) {
  const cards = [];
  const lines = text.split('\n');
  let headerCols = null;

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line.startsWith('|')) {
      headerCols = null;
      continue;
    }
    const cells = line.split('|').slice(1, -1).map(c => c.trim());
    if (!cells.length) continue;
    // Skip alignment separator rows like | :--- | :---: |
    if (cells.every(c => /^:?-{2,}:?$/.test(c))) continue;

    if (!headerCols) {
      const joined = cells.join(' | ').toLowerCase();
      if (/(word|từ gốc|base word)/.test(joined) && /(meaning|nghĩa)/.test(joined)) {
        headerCols = cells.map(c => c.toLowerCase());
      }
      continue;
    }

    const col = pattern => headerCols.findIndex(h => pattern.test(h));
    const idxWord = col(/word|từ gốc|base word/);
    const idxIpa = col(/ipa|pronunciation|phiên âm/);
    const idxMeaning = col(/meaning|nghĩa/);
    const idxFamily = col(/word family|họ từ|collocations/);
    const idxExample = col(/example|ví dụ/);

    if (idxWord === -1 || idxMeaning === -1) continue;
    const rawTerm = cells[idxWord] || '';
    const term = stripPos(rawTerm);
    const meaning = tidy(cells[idxMeaning] || '');
    if (!term || !meaning || !/[a-z]{2}/i.test(term) || term.length > 80) continue;

    const ipa = idxIpa >= 0 ? tidy(cells[idxIpa] || '') : '';
    const wordFamily = idxFamily >= 0 ? tidy(cells[idxFamily] || '') : '';
    const rawExample = idxExample >= 0 ? (cells[idxExample] || '') : '';
    const chunked = rawExample.includes('/') ? tidy(rawExample) : '';
    const sentence = plain(rawExample);

    cards.push({
      type: 'vocab',
      term,
      meaning,
      sentence: sentence || term,
      ...(ipa ? { ipa } : {}),
      ...(wordFamily ? { word_family: wordFamily } : {}),
      ...(chunked ? { chunked } : {})
    });
  }
  return cards;
}

export function noteCards(text, file) {
  const header = text.replace(/^\uFEFF/, '').match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
  const review = header && load(header[1])?.review;
  if (review != null) {
    if (!Array.isArray(review) || !review.length) throw Error(`Invalid review list: ${file}`);
    const explicit = new Set();
    for (const row of review) {
      if (!row || !['grammar', 'vocab'].includes(row.type) ||
          !['term', 'meaning', 'sentence'].every(k => typeof row[k] === 'string' && row[k].trim()) ||
          row.term.length > 180 || row.sentence.length > 2000 || !normalize(row.term) ||
          !normalize(row.sentence).includes(normalize(row.term)) ||
          (row.type === 'grammar' && !row.rewrite) ||
          !Object.values(row).every(v => typeof v === 'string' && v.trim() && v.length <= 3000)) {
        throw Error(`Check review type, term, sentence, meaning and grammar rewrite in ${file}`);
      }
      const key = normalize(row.term);
      if (explicit.has(key)) throw Error(`Duplicate review term in ${file}: ${row.term}`);
      explicit.add(key);
    }
    return review;
  }
  return extractWordPowerTables(header ? text.slice(header[0].length) : text, file);
}

export function buildNoteDeck(root = '.') {
  const folder = path.join(root, 'english');
  if (!fs.existsSync(folder)) return [];
  const files = fs.readdirSync(folder, { recursive: true })
    .map(name => name.split(path.sep).join('/'))
    .filter(name =>
      /^lessons\/week-\d+[^/]*\/(?:day-\d+\/)?01-knowledge\.md$/i.test(name) ||
      /^lessons\/week-\d+[^/]*\/notes\/(?!README\.md$|AGENTS\.md$)[^.].*\.md$/i.test(name)
    )
    .sort();

  const deck = [];
  const seen = new Set();
  for (const name of files) {
    const source = `english/${name}`;
    const week = Number(name.match(/week-(\d+)/)?.[1] || 0);
    const cards = noteCards(fs.readFileSync(path.join(folder, name), 'utf8'), source);
    for (const card of cards) {
      const id = `note:${name}:${normalize(card.term)}`;
      if (seen.has(id)) continue;
      seen.add(id);
      deck.push({ ...card, source, week, id });
    }
  }
  return deck;
}
