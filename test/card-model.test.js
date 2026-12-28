import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import { assembleCards, archiveStudyCard, auditCards, cardKind, restoreStudyCard } from '../public/js/card-model.js';
import { progress } from '../src/domain/progress.js';
import { vocabulary } from '../src/content/markdown.js';

const seed = {
  id: '1234567890abcdef1234', source: 'lesson', word: {
    term: 'after school', pos: 'prep phrase', meaningVi: 'sau giờ học',
    example: 'I play football / after school.', plain: 'When classes finish.', level: 'A1'
  }, practice: { plain: 'When classes finish.', exampleVi: 'Mình chơi bóng đá sau giờ học.' }
};
const uuid = '11111111-2222-4333-8444-555555555555';
const store = () => {
  const data = new Map();
  return {
    get: key => data.get(key),
    set: (key, value) => data.set(key, value),
    entries: type => [...data].filter(([key, value]) => key.startsWith(type + ':') && value != null)
      .map(([key, value]) => ({ key, value, updated: 1 }))
  };
};

test('a bookmark, edited title and changed example keep the original lesson review ID', () => {
  const original = { key: `word:lesson:${uuid}`, source: 'lesson', value: seed.word, updated: 5 };
  assert.equal(assembleCards([seed], [original]).active[0].id, seed.id);
  const edited = { ...original, value: { ...seed.word, cardId: seed.id, term: 'after class', example: 'I play games after class.' } };
  const [card] = assembleCards([seed], [edited]).active;
  assert.equal(card.id, seed.id);
  assert.equal(card.word.term, 'after class');
  assert.equal(card.practice.exampleVi, undefined);
  assert.equal(assembleCards([seed], [original, edited]).active.length, 1);
});

test('deleting a build-time card and exact aliases survives rebuild and restore never writes ratings', () => {
  const personal = { key: `word:personal:${uuid}`, source: 'personal', value: seed.word };
  const state = store();
  const before = [[100, 3], [200, 2]];
  state.set(`review:${seed.id}`, before);
  const [card] = assembleCards([seed], [personal], [], state.entries('review')).active;
  assert.equal(card.aliases.length, 2);
  assert.equal(card.id, seed.id);
  archiveStudyCard(state, card);
  const deleted = assembleCards([{ ...seed, word: { ...seed.word, level: 'A2' } }], [personal], state.entries('archive'));
  assert.equal(deleted.active.length, 0);
  assert.equal(deleted.trash.length, 2);
  assert.deepEqual(state.get(`review:${seed.id}`), before);
  restoreStudyCard(state, deleted.trash.find(c => c.id === seed.id));
  assert.equal(assembleCards([seed], [personal], state.entries('archive')).active[0].id, seed.id);
  assert.deepEqual(state.get(`review:${seed.id}`), before);
});

test('same term with different meanings or contexts stays independent; slots do not force a category', () => {
  const meaning = { ...seed, id: '2234567890abcdef1234', word: { ...seed.word, meaningVi: 'một nghĩa khác' } };
  const context = { ...seed, id: '3234567890abcdef1234', word: { ...seed.word, example: 'We go home after school.' } };
  const { active } = assembleCards([seed, meaning, context], []);
  assert.equal(active.length, 3);
  assert.equal(auditCards(active).repeatedTerms.length, 1);
  assert.equal(cardKind({ term: 'cut down on [something]' }), 'vocab');
  assert.equal(cardKind({ term: 'a two-hour class' }), 'vocab');
  assert.equal(cardKind({ term: 'If + clause, + clause', kind: 'structure' }), 'structure');
  const [unknown] = assembleCards([{ ...seed, word: { term: 'after school', meaningVi: 'sau giờ học' } }], []).active;
  assert.equal(unknown.word.level, undefined);
  assert.ok(auditCards([unknown]).missing[0].fields.includes('level'));
});

test('Markdown supports explicit CEFR and card kind without inferring them from the source or slots', () => {
  const body = '| Word | Type | IPA | Meaning | Example | Plain English | Level | Card kind | Pattern |\n' +
    '|---|---|---|---|---|---|---|---|---|\n' +
    '| after school | prep phrase | /ˈɑːftə skuːl/ | sau giờ học | We play after school. | When lessons finish. | A1 | vocab | after + noun |';
  const [word] = vocabulary(body, () => assert.fail('Invalid fixture'));
  assert.equal(word.level, 'A1');
  assert.equal(word.kind, 'vocab');
  assert.equal(word.plain, 'When lessons finish.');
});

test('archive, restore, level and structure sync are scoped, revision-checked and preserve all review history', async t => {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  // Only this fixture table is needed: domain code must not need a schema migration.
  db.exec(fs.readFileSync(new URL('../migrations/0001_progress.sql', import.meta.url), 'utf8'));
  const query = (sql, ...args) => db.prepare(sql).all(...args);
  const run = (action, data, owner = 'bum') => progress(action, data, { owner, query, docs: [], vocabulary: [seed] });
  const scope = (await (await run('progress', {})).json()).scope;
  const write = (key, value, baseRevision = 0) => ({ key, value, baseRevision, mutationId: crypto.randomUUID(), scope });
  const key = `review:${seed.id}`, log = [[Date.now(), 3]];
  assert.equal((await run('sync', write(key, log))).status, 200);
  const archive = `archive:${seed.id}`, snapshot = { source: seed.source, word: seed.word };
  const mutation = write(archive, snapshot);
  assert.equal((await run('sync', mutation)).status, 200);
  assert.equal((await run('sync', mutation)).status, 200);
  const rejected = await run('sync', write(key, [...log, [log[0][0] + 1000, 3]], 1));
  assert.equal(rejected.status, 409);
  assert.equal((await rejected.json()).error, 'archived');
  assert.equal((await run('sync', write(archive, null))).status, 409);
  assert.equal((await run('sync', write(archive, null, 1), 'other')).status, 403);
  assert.equal((await (await run('progress', {}, 'other')).json()).rows.length, 0);
  assert.equal((await run('sync', write(archive, null, 1))).status, 200);
  const rows = (await (await run('progress', {})).json()).rows;
  assert.deepEqual(rows.find(r => r.key === key).value, log);
  assert.equal(rows.find(r => r.key === archive).value, null);
  const frame = { ...seed.word, kind: 'structure', term: 'If + present simple, + will + verb', pattern: 'If + S + V, S + will + V' };
  const personal = `word:personal:${uuid}`;
  assert.equal((await run('sync', write(personal, frame))).status, 200);
  for (const invalid of [
    { ...frame, level: 'A1-A2' }, { ...frame, kind: 'constructor' }, { ...frame, cardId: '../unsafe' },
    { ...frame, plain: 'x'.repeat(301) }
  ]) assert.equal((await run('sync', write(personal, invalid, 1))).status, 400);
  assert.equal((await run('sync', write(`archive:${uuid}`, { source: 'personal', word: { ...frame, level: 'fake' } }))).status, 400);
  assert.equal((await run('sync', write('archive:invalid', snapshot))).status, 400);
});
