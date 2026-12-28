import test from 'node:test';
import assert from 'node:assert/strict';
import { transcriptEntries, filterTranscripts, transcriptQueue, playlistKey } from '../public/js/transcript-library.js';
import { validExtended } from '../src/domain/extended-progress.js';

const ids = Array.from({ length: 6 }, (_, index) => `00000000-0000-4000-8000-00000000000${index}`);
const entries = [
  { id: ids[0], row: { updated: 10 }, title: 'Bóng đá', meta: { lesson: 'Short Talk 64', category: 'exam', steps: [true, false, false, false] }, audio: { id: ids[4] } },
  { id: ids[1], row: { updated: 30 }, title: 'Podcast', meta: { lesson: 'P1', category: 'other', steps: [false, false, false, false] }, audio: { id: ids[5] } },
  { id: ids[2], row: { updated: 20 }, title: 'Expired audio', meta: { lesson: 'Short Talk 65', category: 'exam', steps: [true, true, false, false] } }
].map(entry => ({ ...entry, row: { ...entry.row, value: { text: 'An original sentence.' } } }));

test('Transcript library filters accents, category and playable audio without mutating history', () => {
  assert.deepEqual(filterTranscripts(entries, { query: 'bong da' }).map(item => item.id), [ids[0]]);
  assert.deepEqual(filterTranscripts(entries, { category: 'exam', audioOnly: true }).map(item => item.id), [ids[0]]);
  assert.deepEqual(filterTranscripts(entries, { order: 'oldest' }).map(item => item.id), [ids[0], ids[2], ids[1]]);
  assert.deepEqual(entries.map(item => item.id), ids.slice(0, 3));
});

test('Transcript queues preserve explicit selection order and never substitute missing audio or unrelated categories', () => {
  assert.deepEqual(transcriptQueue(entries, { mode: 'custom', ids: [ids[2], ids[1], ids[0]] }).map(item => item.id), [ids[1], ids[0]]);
  assert.deepEqual(transcriptQueue(entries, { mode: 'review' }).map(item => item.id), [ids[0]]);
  const done = entries.map(item => ({ ...item, meta: { ...item.meta, steps: [true, true, true, true] } }));
  assert.deepEqual(transcriptQueue(done, { mode: 'review' }), []);
  assert.equal(validExtended(playlistKey, { mode: 'custom', ids: [ids[0], ids[1]] }), true);
  for (const value of [{ mode: 'all', ids: [] }, { mode: 'custom', ids: ['../../file'] },
    { mode: 'custom', ids: [ids[0], ids[0]] }, { mode: 'review', ids: [], owner: 'other' }]) {
    assert.equal(validExtended(playlistKey, value), false);
  }
});

test('Transcript entries resolve attachments from the authorized audio list and leave original rows untouched', () => {
  const row = { key: `transcript:${ids[0]}`, updated: 10, value: { text: 'Original source.', source: '', part: 0 } };
  const store = { entries: () => [row], get: () => ({ title: 'Saved title', category: 'exam', audio: ids[4] }) };
  assert.equal(transcriptEntries(store, [])[0].audio, undefined);
  assert.equal(transcriptEntries(store, [{ id: ids[4] }])[0].audio.id, ids[4]);
  assert.equal(transcriptEntries(store, [])[0].row, row);
  assert.equal(row.value.text, 'Original source.');
});
