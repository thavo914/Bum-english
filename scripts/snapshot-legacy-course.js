// One-time, non-destructive snapshot before the approved English course reset.
// Public compiled lessons are a regression fixture, not an active course.
import fs from 'node:fs';
import { DatabaseSync, backup } from 'node:sqlite';
import { catalog } from '../src/content/catalog.js';

const target = '.data/backups/pre-exam-course-2026-12-28';
if (fs.existsSync(target) || fs.existsSync('test/fixtures/legacy-course.json')) throw Error('Snapshot already exists; never overwrite it.');
const compiled = new Map();
const result = catalog({ output: (file, value) => { if (file.startsWith('docs/')) compiled.set(file, JSON.parse(value)); } });
const docs = result.manifest.docs.filter(d => d.subject === 'english' &&
  (d.path.startsWith('english/lessons/') || /english\/assessments\/test-week-\d+\.md$/.test(d.path)));
if (!docs.some(d => d.week === 1) || !docs.some(d => d.week === 6)) throw Error('Expected the pre-reset six-week course.');
fs.mkdirSync(target, { recursive: true });
for (const source of ['english/lessons', 'english/assessments', 'english/flashcards/smart-review.md',
  'config/curriculum.json', 'config/leo.json']) {
  fs.mkdirSync(`${target}/${source.split('/').slice(0, -1).join('/')}`, { recursive: true });
  fs.cpSync(source, `${target}/${source}`, { recursive: true, errorOnExist: true });
}
if (fs.existsSync('.data/study.sqlite')) {
  const db = new DatabaseSync('.data/study.sqlite', { readOnly: true });
  await backup(db, `${target}/study.sqlite`);
  db.close();
}
const ids = new Set(docs.map(d => d.id));
const snapshot = {
  description: 'Retired English weeks 1–6, compiled test-only snapshot; never included by production catalog/build.',
  docs, vocabulary: result.manifest.vocabulary,
  aliases: Object.fromEntries(Object.entries(result.manifest.aliases).filter(([, id]) => ids.has(id))),
  quizKeys: Object.fromEntries(Object.entries(result.manifest.quizKeys).filter(([key]) => ids.has(key.split(':')[0]))),
  compiled: Object.fromEntries(docs.map(d => [`docs/${d.id}.json`, compiled.get(`docs/${d.id}.json`)]))
};
fs.writeFileSync('test/fixtures/legacy-course.json', JSON.stringify(snapshot) + '\n');
fs.writeFileSync(`${target}/catalog.json`, JSON.stringify(result.manifest, null, 2));
console.log(`Backed up English content/config/SQLite to ${target}; ${docs.length} retired documents preserved as test-only fixtures.`);
