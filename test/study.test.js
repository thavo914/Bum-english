import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { catalog } from '../src/content/catalog.js';
import { render } from '../src/content/markdown.js';
import { progress } from '../src/domain/progress.js';
import { route } from '../src/domain/routes.js';
import { dayKey, schedule, fold } from '../public/js/common.js';
import { compareDictation } from '../public/js/dictation.js';

const built = new Map();
const { manifest, warnings } = catalog({ output(file, data) {
  if (file.endsWith('.json')) built.set(path.basename(file, '.json'), JSON.parse(data));
} });
const { docs, media } = manifest;
const homework = docs.find(d => d.week === 7 && d.weekday === 3);
const inClass = docs.find(d => d.week === 7 && d.kind === 'knowledge');

test('Reads day pairs, weekly exceptions and real homework; no answer duplicates', () => {
  const english = docs.filter(d => d.subject === 'english' && d.kind === 'knowledge');
  const daily = english.filter(d => d.day && d.week <= 4);
  assert.equal(daily.length, 20);
  for (const d of english.filter(d => d.week <= 6)) {
    assert.ok(docs.find(a => a.sessionId === d.sessionId && a.kind === 'exercises'));
  }
  assert.ok(daily.every(d => built.get(d.id).words.length === 5));
  const w4 = english.find(d => d.week === 4 && d.day === 1);
  const health = built.get(w4.id).words.find(w => w.term === 'health');
  assert.match(health.wordFamily, /unhealthy/);
  assert.match(health.example, /unhealthy/);
  const w6 = docs.find(d => d.subject === 'english' && d.kind === 'exercises' && d.week === 6);
  assert.equal(w6.steps.length, 5);
  assert.match(built.get(w6.id).fragments.p2.html, /How to Keep in Shape[\s\S]+Extraordinary Animal Migrations/);
  const math = docs.filter(d => d.subject === 'math' && d.week <= 7);
  assert.equal(math.filter(d => d.week === 3 && d.kind === 'lesson').length, 4);
  const assignments = math.filter(d => d.kind === 'homework');
  assert.equal(assignments.length, 12);
  assert.ok(assignments.every(d => d.steps.length === 2 && d.weekday >= 3 && d.weekday <= 6));
  assert.equal(inClass.steps.filter(s => s.id.startsWith('b')).length, 14);
  assert.ok(warnings.some(w => /6 bài.+14/.test(w)));
  assert.match(built.get(inClass.id).fragments.b7.html, /Hai ô tô/);
  const b7 = built.get(homework.id).fragments.b7;
  assert.match(b7.html, /tủ lạnh/);
  assert.doesNotMatch(b7.html + b7.answer, /Bài 8|xe máy/);
  assert.equal(b7.hints.length, 3);
  assert.match(b7.answer, /\\begin\{cases\}.*\\\\ 0\{,\}18x/);
  assert.ok(new Set(docs.map(d => d.topic).filter(Boolean)).size >= 12);
});

test('Listening uses lesson vocabulary and curated weekly examples, not arbitrary bold phrases', () => {
  const decks = docs.filter(d => d.wordCount && d.week <= 6);
  assert.equal(decks.length, 22);
  for (const d of decks) {
    assert.equal(d.subject, 'english');
    assert.equal(d.kind, 'knowledge');
    const { words } = built.get(d.id);
    assert.equal(words.length, d.wordCount);
    assert.ok(words.every(w => w.term && w.example && w.meaningVi && w.ipa), d.path);
  }
  const w6 = built.get(decks.find(d => d.week === 6).id).words;
  assert.equal(w6.length, 5);
  assert.match(w6.find(w => w.term === 'pick up').example, /pick up the phone/);
});

test('Dictation keeps later matches aligned and distinguishes missing, extra and substituted words', () => {
  assert.ok(compareDictation("DON’T panic, it's in-game!", "Don't panic. It's in game.").correct);
  assert.equal(compareDictation('...', '?').correct, false);
  assert.deepEqual(compareDictation('I buy a cool keyboard now', 'I can buy a keyboard now'), {
    correct: false, missing: ['can'], extra: ['cool'], wrong: []
  });
  assert.deepEqual(compareDictation('I like the stream', 'I like the streamer').wrong, [['stream', 'streamer']]);
  assert.deepEqual(compareDictation('Turn the lights', 'Turn off the lights').missing, ['off']);
  assert.deepEqual(compareDictation('She had a snack', 'She had had a snack').missing, ['had']);
});

test('Every generated internal link resolves, private files and direct asset paths do not', async () => {
  const read = url => route({ url: new URL(url, 'http://localhost'), method: 'GET',
    asset: p => p, manifest: { ...manifest, assets: [] } });
  for (const d of docs) {
    assert.equal(await read('/api/document?id=' + d.id), `/_library/docs/${d.id}.json`);
    const { html } = built.get(d.id);
    for (const [,href] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      if (href.startsWith('#read/')) assert.ok(built.has(href.slice(6).split('?')[0]), href);
      else if (href.startsWith('/api/media?id=')) assert.equal(typeof await read(href), 'string');
      else assert.match(href, /^https?:\/\//);
    }
    if (d.kind === 'exam') assert.ok(media.some(m => m.id === d.pdf && m.ext === '.pdf'));
  }
  assert.ok(!docs.some(d => /test bum|english\/assessments\/MISTAKE_LOG/.test(d.path)));
  const traps = built.get(docs.find(d => d.kind === 'traps').id).html;
  assert.doesNotMatch(traps, /Nhật Ký Sai/);
  const trap = traps.match(/<tr>\s*<td[^>]*><strong>TRAP-02.*?<\/tr>/s)[0];
  assert.equal(trap.match(/<td\b/g).length, 5);
  assert.match(trap, /\|A\|/);
  const target = docs.find(d => d.subject === 'english' && d.day === 1 && d.kind === 'knowledge');
  const tail = target.path.slice('english/lessons/'.length);
  for (const prefix of ['/lessons/', '/lessons/english/', '/view/english/lessons/']) {
    assert.equal((await read(prefix + tail)).headers.get('location'), `/#read/${target.id}`);
  }
  for (const url of ['/.env', '/_library/docs/' + target.id + '.json', '/api/document?id=../package.json',
    '/view/english/assessments/test%20bum.md', '/api/media?id=undefined', '/view/math/.config', '/view/english/%2e%2e%2fserver.js']) {
    assert.equal((await read(url)).status, 404);
  }
});

test('New unicode lesson, headings, relative media and safe nested answers without HTML edits', t => {
  fs.mkdirSync('.generated', { recursive: true });
  const root = fs.mkdtempSync('.generated/content-');
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const folder = 'math/lessons/week-10-new/day-03';
  fs.mkdirSync(`${root}/${folder}`, { recursive: true });
  fs.mkdirSync(`${root}/english`);
  fs.writeFileSync(`${root}/${folder}/Bài mới.md`, '---\nid: new-example\n---\n# Bài mới\n\n## Đáp án\n\n[Đến bài](Bài mới.md#Đáp-án)\n\n![Ảnh](hình 1.png)');
  fs.writeFileSync(`${root}/${folder}/hình 1.png`, 'test');
  fs.writeFileSync(`${root}/${folder}/.private.md`, 'private');
  fs.symlinkSync(path.resolve('english'), `${root}/${folder}/redirect`, 'junction');
  let html;
  const result = catalog({ root, output(file, value) { if (file.endsWith('.json')) html = JSON.parse(value).html; } });
  assert.equal(result.manifest.docs.length, 1);
  assert.equal(result.manifest.docs[0].week, 10);
  assert.equal(result.manifest.docs[0].weekday, undefined);
  assert.match(html, /#read\/new-example\?at=/);
  assert.match(html, /src="\/api\/media\?id=/);
  const safe = render(`<details open><summary onclick="bad()">Thử</summary>
**Lời giải** \\(x_2\\) và \\[x=1\\]
</details>

<script>bad()</script><img src="https://invalid" onerror="bad()"><a href="javascript:bad()">X</a>`, 'math/a.md', new Map());
  assert.match(safe, /<details><summary>Thử<\/summary>[\s\S]+<strong>Lời giải<\/strong>/);
  assert.match(safe, /class="tex display"/);
  assert.doesNotMatch(safe, /script|onclick|onerror|<img|bad\(\)/);
});

test('Vietnam midnight, homework priority and resume by subject', () => {
  // Exercise the original weeks even after more lessons are published.
  const weeks = docs.filter(d => d.week <= (d.subject === 'math' ? 7 : 6));
  const store = { get: () => null, row: () => null };
  const wed = dayKey(new Date('2026-12-22T17:00:00Z'));
  assert.equal(wed, '2026-12-23');
  assert.equal(dayKey(new Date('2026-12-22T16:59:59Z')), '2026-12-22');
  assert.equal(schedule(weeks, 'math', store, wed).doc.id, homework.id);
  assert.equal(schedule(weeks, 'math', store, '2026-12-27').doc.id, inClass.id);
  store.get = k => k === 'resume:math' ? { docId: inClass.id, step: 'b7' } : null;
  assert.ok(schedule(weeks, 'math', store, wed).href.endsWith(`${inClass.id}?step=b7`));
  assert.equal(schedule(weeks, 'english', store, wed).doc.week, 6);
  assert.equal(fold('Điện Máy'), 'dien may');
});

test('SQLite persists by key across restarts, retries are idempotent and stale edits conflict', async t => {
  fs.mkdirSync('.generated', { recursive: true });
  const root = fs.mkdtempSync('.generated/sqlite-');
  const open = () => new DatabaseSync(`${root}/db.sqlite`);
  let db = open();
  t.after(() => { db.close(); fs.rmSync(root, { recursive: true, force: true }); });
  db.exec(fs.readFileSync('migrations/0001_progress.sql', 'utf8'));
  const run = (act, data, owner = 'learner') => progress(act, data, { docs, owner, query: (sql, ...args) => db.prepare(sql).all(...args) });
  const { scope } = await (await run('progress', {})).json();
  const write = (key, value, baseRevision = 0) => ({ scope, key, value, baseRevision, mutationId: crypto.randomUUID() });
  const key = `draft:${homework.id}:b7`;
  const first = write(key, 'x + y = 45');
  assert.equal((await run('sync', first)).status, 200);
  assert.equal((await (await run('sync', first)).json()).revision, 1);
  assert.equal((await run('sync', write(key, 'bản cũ'))).status, 409);
  assert.equal((await run('sync', write(key, 'khác'), 'other')).status, 403);
  assert.equal((await run('sync', write('week:math', 3333))).status, 400);
  assert.equal((await run('sync', write('draft:no:b7', 'x'))).status, 400);
  assert.equal((await run('sync', write(`draft:${inClass.id}:b7`, '270 km'))).status, 200);
  assert.equal((await run('sync', write(`star:${inClass.id}:b7:4`, true))).status, 400);
  assert.equal((await run('sync', write(`star:${homework.id}:b7:1`, true))).status, 200);
  const entry = { answer: 'pick up', attempt: 'pick', corrected: false };
  const id = crypto.randomUUID();
  const dict = `dictation:dictation:${id}`;
  const deck = docs.find(d => d.wordCount && d.week === 1 && d.day === 1);
  const listening = `listening:${deck.id}:term`;
  const partial = { answered: 1, correct: 0, total: 5, next: 'profile' };
  assert.equal((await run('sync', write(`listening:${homework.id}:term`, partial))).status, 400);
  assert.equal((await run('sync', write(listening, { ...partial, correct: 2 }))).status, 400);
  assert.equal((await run('sync', write(listening, { ...partial, total: 6 }))).status, 400);
  assert.equal((await run('sync', write(listening, partial))).status, 200);
  assert.equal((await run('sync', write(`dictation:${homework.id}:${id}`, entry))).status, 400);
  assert.equal((await run('sync', write(dict, { ...entry, answer: 'a'.repeat(1201) }))).status, 400);
  assert.equal((await run('sync', write(dict, { ...entry, corrected: 'false' }))).status, 400);
  assert.equal((await run('sync', write(dict, entry))).status, 200);
  assert.equal((await run('sync', write(dict, { ...entry, corrected: true }))).status, 409);
  db.close();
  db = open();
  assert.equal((await (await run('progress', {}, 'other')).json()).rows.length, 0);
  const { rows } = await (await run('progress', {})).json();
  assert.equal(rows.length, 5);
  assert.equal(rows.find(r => r.key === key).value, 'x + y = 45');
  assert.deepEqual(rows.find(r => r.key === listening).value, partial);
  assert.deepEqual(rows.find(r => r.key === dict).value, entry);
  assert.equal((await run('sync', write(dict, null, 1))).status, 200);
});
