import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { localAudio } from '../src/adapters/local-audio.js';
import { audio, audioPrefix, audioRetention, pruneAudio, byteRange } from '../src/domain/audio.js';
import { boundedBody, speech, validWav } from '../src/domain/speech.js';
import { validExtended } from '../src/domain/extended-progress.js';
import { progress } from '../src/domain/progress.js';
import { grammarCards } from '../public/js/practice-data.js';

const id = '11111111-1111-4111-8111-111111111111';
const origin = 'http://localhost';
const wav = () => {
  const bytes = new Uint8Array(364), v = new DataView(bytes.buffer);
  const str = (at, text) => [...text].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)));
  str(0, 'RIFF'); v.setUint32(4, bytes.length - 8, true); str(8, 'WAVE'); str(12, 'fmt ');
  v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, 16000, true); v.setUint32(28, 32000, true); v.setUint16(32, 2, true);
  v.setUint16(34, 16, true); str(36, 'data'); v.setUint32(40, bytes.length - 44, true);
  return bytes;
};

test('v2 session keys reject malformed dates, excessive text and unsafe metadata', () => {
  assert.ok(validExtended('workout:2026-12-28:done', [0, 2, 4]));
  assert.equal(validExtended('workout:2026-12-28:done', [0, 0]), false);
  assert.equal(validExtended('workout:2026-02-30:step', 1), false);
  assert.equal(validExtended('workout:2026-12-28:speech:gaming', 'A'.repeat(3001)), false);
  assert.equal(validExtended('workout:2026-12-28:rewrite:unknown', 'Hi'), false);
  const meta = { title: 'My test', lesson: 'Story 1', category: 'exam', steps: [true, false, false, false], retell: 'Hi', audio: id };
  assert.ok(validExtended(`transcript-meta:${id}`, meta));
  assert.equal(validExtended(`transcript-meta:${id}`, { ...meta, audio: '../../file' }), false);
  assert.equal(validExtended(`transcript-meta:${id}`, { ...meta, shared: true }), false);
  assert.equal(validExtended(`pron:2026-12-28:${id}`, { text: 'Hi', overall: Infinity }), false);
  assert.ok(validExtended('focus:clock', { mode: 'focus', minutes: 25, subject: 'math', until: null, remaining: 1500 }));
});

test('new tools use existing compare-and-swap and account scope without changing the database schema', async t => {
  const db = new DatabaseSync(':memory:');
  t.after(() => db.close());
  db.exec(fs.readFileSync('migrations/0001_progress.sql', 'utf8'));
  const run = (action, data, owner = 'bum') => progress(action, data, { owner, docs: [], query: (sql, ...args) => db.prepare(sql).all(...args) });
  const { scope } = await (await run('progress', {})).json();
  const change = { key: 'workout:2026-12-28:speech:gaming', value: 'PRIVATE speaking draft',
    baseRevision: 0, mutationId: crypto.randomUUID(), scope };
  assert.equal((await run('sync', change)).status, 200);
  assert.equal((await run('sync', change)).status, 200);
  assert.equal((await run('sync', { ...change, value: 'Old device', mutationId: crypto.randomUUID() })).status, 409);
  assert.equal((await run('sync', change, 'admin')).status, 403);
  const { rows } = await (await run('progress', {})).json();
  assert.equal(rows[0].value, change.value);
  assert.equal((await (await run('progress', {}, 'admin')).json()).rows.length, 0);
  const card = { ...change, key: `word:grammar:${crypto.randomUUID()}`, value: grammarCards[0].word, mutationId: crypto.randomUUID() };
  assert.equal((await run('sync', card)).status, 200);
  assert.equal((await run('sync', { ...change, key: `review:${grammarCards[0].id}`,
    value: [[Date.now(), 3]], mutationId: crypto.randomUUID() })).status, 200);
});

test('request limits check actual streamed bytes even with a missing or false Content-Length', async () => {
  let cancelled = false;
  const body = new ReadableStream({
    start(controller) { controller.enqueue(new Uint8Array(20)); },
    cancel() { cancelled = true; }
  });
  const req = new Request(origin, { method: 'POST', headers: { 'Content-Length': '1' }, body, duplex: 'half' });
  await assert.rejects(() => boundedBody(req, 10), RangeError);
  assert.ok(cancelled);
  assert.deepEqual(await boundedBody(new Request(origin, { method: 'POST', body: 'hello' }), 5), new TextEncoder().encode('hello'));
  assert.ok(validWav(wav()));
  const invalid = wav(); invalid[24] = 0;
  assert.equal(validWav(invalid), false);
});

test('Azure adapter is optional, validates text and WAV and does not expose keys or upstream details', async () => {
  let calls = 0;
  const env = { AZURE_SPEECH_KEY: 'not-a-real-key', AZURE_SPEECH_REGION: 'southeastasia' };
  const tts = data => new Request(origin + '/api/speech/tts', { method: 'POST', body: JSON.stringify(data) });
  const data = { text: '<speak>My game & my team</speak>', voice: 'en-US-JennyNeural', rate: .85 };
  const send = async (url, init) => {
    calls++;
    assert.match(url, /^https:\/\/southeastasia\.tts\.speech\.microsoft\.com\//);
    assert.match(init.body, /&lt;speak&gt;My game &amp; my team&lt;\/speak&gt;/);
    assert.equal(init.headers['Ocp-Apim-Subscription-Key'], env.AZURE_SPEECH_KEY);
    return new Response('mock speech bytes', { headers: { 'Content-Type': 'audio/mpeg' } });
  };
  assert.equal((await speech(tts(data), {}, send)).status, 503);
  assert.equal(calls, 0);
  assert.equal((await speech(tts({ ...data, voice: '<inject>' }), env, send)).status, 400);
  assert.equal((await speech(tts(data), { ...env, AZURE_SPEECH_REGION: 'invalid/region' }, send)).status, 503);
  const result = await speech(tts(data), env, send);
  assert.equal(await result.text(), 'mock speech bytes');
  assert.equal(calls, 1);
  const unavailable = await speech(tts(data), env, async () => new Response('PRIVATE key detail', { status: 401 }));
  assert.equal(unavailable.status, 502);
  assert.doesNotMatch(await unavailable.text(), /PRIVATE|not-a-real-key/);
  const request = () => new Request(origin + '/api/speech/pronunciation', { method: 'POST',
    headers: { 'Content-Type': 'audio/wav', 'X-Reference-Text': encodeURIComponent('This is my team.') }, body: wav() });
  const assessed = await speech(request(), env, async (url, init) => {
    assert.match(url, /stt\.speech\.microsoft\.com/);
    assert.equal(JSON.parse(atob(init.headers['Pronunciation-Assessment'])).ReferenceText, 'This is my team.');
    return Response.json({ NBest: [{ Display: 'This is my team.', PronunciationAssessment: {
      PronScore: 81.4, AccuracyScore: 83, FluencyScore: 75, CompletenessScore: 100
    }, Words: [{ Word: 'this', PronunciationAssessment: { AccuracyScore: 83, ErrorType: 'None' },
      Phonemes: [{ Phoneme: 'ð', PronunciationAssessment: { AccuracyScore: 71 } }] }] }] });
  });
  const assessedData = await assessed.json();
  assert.equal(assessedData.overall, 81);
  assert.equal(assessedData.prosody, null);
  assert.equal(assessedData.words[0].phonemes[0].phoneme, 'ð');
});

test('private audio survives adapter restart, ranges seek correctly and other accounts cannot read or delete it', async t => {
  fs.mkdirSync('.generated', { recursive: true });
  const root = fs.mkdtempSync('.generated/audio-unit-');
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  const bucket = localAudio(root), path = `/api/audio/${id}`;
  const request = (method, body, range) => new Request(origin + path, {
    method, ...(body && { body }), headers: { 'Content-Type': 'audio/wav', 'X-Audio-Title': encodeURIComponent('Câu mình đọc'),
      ...(range && { Range: range }) }
  });
  assert.equal((await audio(request('PUT', wav()), 'bum', bucket)).status, 200);
  assert.equal((await audio(request('GET'), 'other', bucket)).status, 404);
  assert.equal((await audio(request('DELETE'), 'other', bucket)).status, 200);
  const partial = await audio(request('GET', null, 'bytes=2-7'), 'bum', localAudio(root));
  assert.equal(partial.status, 206);
  assert.equal(partial.headers.get('Content-Range'), `bytes 2-7/${wav().length}`);
  assert.deepEqual(new Uint8Array(await partial.arrayBuffer()), wav().slice(2, 8));
  const suffix = await audio(request('GET', null, 'bytes=-8'), 'bum', bucket);
  assert.equal(suffix.headers.get('Content-Length'), '8');
  const invalid = await audio(request('GET', null, 'bytes=999999-'), 'bum', bucket);
  assert.equal(invalid.status, 416);
  assert.equal((await audio(request('HEAD'), 'bum', bucket)).body, null);
  const list = await (await audio(new Request(origin + '/api/audio'), 'bum', bucket)).json();
  assert.equal(list.items[0].title, 'Câu mình đọc');
  assert.doesNotMatch(JSON.stringify(list), /audio\/[a-f\d]{64}|bum/);
  assert.equal((await audio(new Request(origin + '/api/audio'), null, bucket)).status, 403);
  assert.equal((await audio(request('GET'), 'bum', undefined)).status, 503);
  const future = Date.now() + audioRetention + 10000;
  assert.equal((await audio(request('GET'), 'bum', bucket, future)).status, 404);
  await pruneAudio(bucket, future);
  assert.equal(await bucket.head(await audioPrefix('bum') + id), null);
});

test('range parser rejects multiple, reverse, non-finite and empty suffix ranges', () => {
  for (const header of ['bytes=2-1', 'bytes=-0', 'bytes=', 'bytes=0-1,3-4', 'items=0-1', 'bytes=100000000000000000000-']) {
    assert.equal(byteRange(header, 30), null, header);
  }
  assert.deepEqual(byteRange('bytes=5-', 30), { offset: 5, length: 25 });
  assert.deepEqual(byteRange('bytes=-100', 30), { offset: 0, length: 30 });
});
