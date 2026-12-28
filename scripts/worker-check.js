// Exercise the actual cf build with temporary D1 and a test-only Access issuer.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Miniflare, convertV4MiniflareOptions, Response as WorkerResponse } from 'miniflare';
import { generateKeyPair, exportJWK, SignJWT } from 'jose';
import { libraryRows, materialInsert } from './shared-course-library.js';

const root = '.cloudflare/output/v1/workers/default';
const config = JSON.parse(fs.readFileSync(`${root}/worker.config.json`));
const issuer = 'https://test.invalid', audience = config.env.ACCESS_AUD.value;
assert.match(audience, /^[0-9a-f]{64}$/);
const { privateKey, publicKey } = await generateKeyPair('RS256');
const keys = [{ ...await exportJWK(publicKey), kid: 'test', alg: 'RS256' }];
const token = (user, aud = audience, email = `${user}@test.invalid`) => new SignJWT({ email, type: 'app' })
  .setProtectedHeader({ alg: 'RS256', kid: 'test' }).setSubject(user).setAudience(aud)
  .setIssuer(issuer).setExpirationTime('2m').sign(privateKey);
let geminiCalls = 0;
const adultWord = { term: 'after school', kind: 'vocab', pos: 'prep phrase', meaningVi: 'sau giờ học',
  plain: 'When classes finish for the day.', level: 'A1', example: 'We play football / after school.', pattern: 'after + noun' };
const mf = new Miniflare(convertV4MiniflareOptions({
  modules: true, scriptPath: `${root}/bundle/index.js`,
  compatibilityDate: config.compatibilityDate, d1Databases: ['DB'], r2Buckets: ['AUDIO'],
  assets: { directory: `${root}/assets`, binding: 'ASSETS', run_worker_first: config.assets.runWorkerFirst,
    assetConfig: { html_handling: config.assets.htmlHandling },
    routerConfig: { has_user_worker: true, invoke_user_worker_ahead_of_assets: config.assets.runWorkerFirst } },
  bindings: { ACCESS_AUD: audience, ACCESS_ISSUER: issuer, GEMINI_API_KEY: 'runtime-mock-not-a-secret', GEMINI_MODEL: 'gemini-test',
    REQUIRE_COMPLETE_CARD_METADATA:'true' },
  outboundService: async req => {
    if (req.url === 'https://generativelanguage.googleapis.com/v1beta/models/gemini-test:generateContent') {
      geminiCalls++;
      assert.equal(req.headers.get('x-goog-api-key'), 'runtime-mock-not-a-secret');
      const input = JSON.parse((await req.json()).contents[0].parts[0].text);
      const value = input.term ? adultWord : { lines: input.lines.map(({ original }) => ({ original, simple: original, chunked: original })),
        terms: [{ line: 0, quote: adultWord.term, word: adultWord }], question: 'When do they play?' };
      return WorkerResponse.json({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify(value) }] } }] });
    }
    assert.equal(req.url, `${issuer}/cdn-cgi/access/certs`);
    return WorkerResponse.json({ keys });
  }
}));
const origin = 'https://studyhub.thangvo.workers.dev';
const call = (path, jwt, data) => mf.dispatchFetch(origin + path, {
  headers: { origin, 'Content-Type': 'application/json', ...(jwt && { 'Cf-Access-Jwt-Assertion': jwt }) },
  ...(data && { method: 'POST', body: JSON.stringify(data) })
});
try {
  assert.equal(config.previewUrls, false);
  assert.ok(config.triggers.some(t => t.type === 'scheduled' && t.schedule === '* * * * *'));
  const db = await mf.getD1Database('DB');
  await db.prepare(fs.readFileSync('migrations/0001_progress.sql', 'utf8')).run();
  const a = await token('a'), b = await token('b'), admin = await token('viewer');
  const report = '/api/admin/progress', events = '/api/admin/events';
  for (const path of ['/', '/index.html', '/js/app.js', '/api/catalog', '/api/vocabulary', '/api/learning-materials', report, events, '/api/audio',
    '/api/speech/status', '/api/media?id=x', '/_library/docs/x.json']) {
    assert.equal((await call(path)).status, 403, path);
  }
  assert.equal((await call('/', await token('a', 'different-app'))).status, 403);
  const audioID = crypto.randomUUID(), audioPath = `/api/audio/${audioID}`;
  const putAudio = (jwt, from = origin) => mf.dispatchFetch(origin + audioPath, {
    method: 'PUT', headers: { Origin: from, 'Content-Type': 'audio/wav',
      'Cf-Access-Jwt-Assertion': jwt, 'X-Audio-Title': 'Test%20speech' }, body: 'test fixture bytes'
  });
  assert.equal((await putAudio(a, 'https://other.invalid')).status, 403);
  assert.equal((await putAudio(a)).status, 200);
  assert.equal((await call(audioPath, b)).status, 404);
  assert.equal((await call(audioPath, admin)).status, 404);
  const partialAudio = await mf.dispatchFetch(origin + audioPath, {
    headers: { Range: 'bytes=5-11', 'Cf-Access-Jwt-Assertion': a }
  });
  assert.equal(partialAudio.status, 206);
  assert.equal(await partialAudio.text(), 'fixture');
  const listedAudio = await (await call('/api/audio', a)).json();
  assert.equal(listedAudio.items[0].id, audioID);
  assert.equal((await (await call('/api/audio', b)).json()).items.length, 0);
  assert.deepEqual(await (await call('/api/speech/status', a)).json(), { configured: false, audioStorage: true });
  assert.equal((await call('/api/speech/tts', a, { text: 'This is a test.' })).status, 503);
  // The preceding production schema must keep serving the learner during rollout.
  assert.equal((await (await call('/api/catalog', a)).json()).role, 'student');
  assert.equal((await call(report, admin)).status, 403);
  await db.prepare(fs.readFileSync('migrations/0002_study_roles.sql', 'utf8')).run();
  for (const sql of fs.readFileSync('migrations/0003_study_events.sql', 'utf8').split(';')) {
    if (sql.trim()) await db.prepare(sql).run();
  }
  assert.equal((await call(report, admin)).status, 403);
  await db.prepare(`INSERT INTO study_roles VALUES ('admin','viewer@test.invalid','viewer')`).run();
  assert.deepEqual(await (await call(report, admin)).json(), { status: 'unconfigured' });
  await db.prepare(`INSERT INTO study_roles VALUES ('bum','A@test.invalid',NULL)`).run();
  assert.equal((await (await call('/api/catalog', admin)).json()).role, 'admin');
  assert.equal((await (await call('/api/catalog', b)).json()).role, 'student');
  assert.deepEqual(await (await call(report, admin)).json(), { status: 'waiting' });
  for (const wrong of [a, b, await token('other', audience, 'viewer@test.invalid'),
    await token('viewer', audience, 'other@test.invalid'), await token('viewer', 'different-app')]) {
    assert.equal((await call(report, wrong)).status, 403);
    assert.equal((await call(events, wrong)).status, 403);
  }
  assert.equal((await call(report + '?owner=b', admin)).status, 400);
  assert.equal((await call(report, admin, { owner: 'a', role: 'admin' })).status, 405);
  assert.equal((await call(events, admin, { role: 'admin' })).status, 405);
  const index = await call('/', a);
  assert.equal(index.status, 200);
  assert.match(index.headers.get('content-security-policy'), /frame-src https:\/\/dailydictation\.com;/);
  const bank = await (await call('/api/vocabulary', a)).json();
  const [card] = bank;
  assert.ok(card.word.meaningVi && card.word.pos && (card.word.exampleVi || card.practice?.exampleVi));
  assert.equal(bank.length,96);
  assert.equal((await (await call('/api/learning-materials',a)).json()).origin,'bundled');
  await db.prepare(fs.readFileSync('migrations/0004_learning_materials.sql','utf8')).run();
  const compiledManifest = JSON.parse(fs.readFileSync('.generated/manifest.json','utf8'));
  await db.batch(libraryRows(compiledManifest).map(row=>db.prepare(materialInsert).bind(...row)));
  const shared = await (await call('/api/learning-materials',a)).json();
  assert.equal(shared.origin,'d1');
  assert.equal(shared.cards.length,96);
  assert.deepEqual(shared.cards.map(c=>c.id).sort(),bank.map(c=>c.id).sort());
  const { docs, newCardLimit, role } = await (await call('/api/catalog', a)).json();
  assert.equal(role, 'student');
  assert.equal((await (await call(report, admin)).json()).updated, null);
  await call('/api/catalog', await token('replacement', audience, 'a@test.invalid'));
  assert.equal(newCardLimit, 8);
  const doc = docs.find(d => d.pdf);
  assert.ok((await (await call(`/api/document?id=${doc.id}`, a)).json()).html);
  assert.equal((await call(`/_library/docs/${doc.id}.json`, a)).status, 404);
  const pdf = await call(`/api/media?id=${doc.pdf}`, a);
  assert.match(pdf.headers.get('content-type'), /application\/pdf/);
  await pdf.body.cancel();
  const read = async jwt => (await call('/api/study/progress', jwt, {})).json();
  const { scope } = await read(a);
  const change = { key: 'week:math', value: 7, baseRevision: 0, scope, mutationId: crypto.randomUUID() };
  assert.equal((await call('/api/study/sync', a, change)).status, 200);
  assert.equal((await call('/api/study/sync', b, change)).status, 403);
  const time = { key: `active:2026-12-23:${crypto.randomUUID()}`, value: [[3600, 3620, 'math']],
    baseRevision: 0, scope, mutationId: crypto.randomUUID() };
  assert.equal((await call('/api/study/sync', a, time)).status, 200);
  assert.equal((await call('/api/study/sync', a, time)).status, 200);
  const paper = docs.find(d => d.path.endsWith('/test-week-07.md'));
  const quiz = { key: `quiz:${paper.id}:p1`, value: { choices: 'DA' + '-'.repeat(6), submitted: true },
    baseRevision: 0, scope, mutationId: crypto.randomUUID() };
  assert.equal((await call('/api/study/sync', a, quiz)).status, 200);
  assert.equal((await call('/api/study/sync', a, quiz)).status, 200);
  assert.equal((await call('/api/study/sync', a, { ...quiz, mutationId: crypto.randomUUID() })).status, 409);
  const transcript = { key: `transcript:${crypto.randomUUID()}`, value: { text: 'I am going to play soccer.', source: 'dd-451', part: 0 },
    baseRevision: 0, scope, mutationId: crypto.randomUUID() };
  const at = Date.parse('2026-12-23T16:57:00Z');
  const review = { key: `review:${card.id}`, value: [[at, 3]], baseRevision: 0, scope, mutationId: crypto.randomUUID() };
  assert.equal((await call('/api/study/sync', a, transcript)).status, 200);
  assert.equal((await call('/api/study/sync', a, review)).status, 200);
  assert.equal((await read(b)).rows.length, 0);
  const { rows } = await read(a);
  assert.equal(rows.length, 5);
  assert.deepEqual(rows.find(r => r.key === transcript.key).value, transcript.value);
  assert.deepEqual(rows.find(r => r.key === review.key).value, review.value);
  assert.deepEqual(rows.find(r => r.key === quiz.key).value, quiz.value);
  assert.deepEqual(rows.find(r => r.key === time.key).value, time.value);
  assert.equal(rows.find(r => r.key === change.key).value, 7);
  // Two devices compete for the last slot. Repeating an existing card is still allowed.
  const rate = (index, time = at) => ({ ...review, key: `review:${bank[index].id}`, value: [[time, 2]], mutationId: crypto.randomUUID() });
  for (let i = 1; i < newCardLimit - 1; i++) assert.equal((await call('/api/study/sync', a, rate(i))).status, 200);
  const concurrent = await Promise.all([newCardLimit - 1, newCardLimit].map(i => call('/api/study/sync', a, rate(i))));
  assert.deepEqual(concurrent.map(r => r.status).sort(), [200, 409]);
  assert.equal((await concurrent.find(r => r.status === 409).json()).error, 'daily-limit');
  assert.equal((await call('/api/study/sync', a, review)).status, 200);
  const repeat = { ...review, baseRevision: 1, mutationId: crypto.randomUUID(), value: [...review.value, [at + 60000, 2]] };
  assert.equal((await call('/api/study/sync', a, repeat)).status, 200);
  assert.equal((await call('/api/study/sync', a, { ...rate(0), baseRevision: 2 })).status, 409);
  assert.equal((await call('/api/study/sync', a, rate(11, at + 180000))).status, 200);
  assert.equal((await call('/api/study/sync', b, { ...rate(11), scope: (await read(b)).scope })).status, 200);
  const viewerScope = (await read(admin)).scope;
  assert.equal((await call('/api/study/sync', admin, { ...change, owner: 'a' })).status, 403);
  assert.equal((await call('/api/study/sync', b, { ...change, key: 'role:admin',
    scope: (await read(b)).scope, value: true })).status, 400);
  assert.equal((await call('/api/study/sync', admin, { ...change, key: 'week:math',
    scope: viewerScope, owner: 'a', value: 3 })).status, 200);
  const response = await call(report, admin);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('cache-control'), /no-store/);
  const summary = await response.json();
  assert.equal(summary.status, 'linked');
  assert.equal(summary.subjects.find(s => s.subject === 'math').current, 7);
  assert.equal(summary.quizzes[0].answered, 2);
  assert.equal(summary.reviewed, newCardLimit + 1); // Excludes b's review, even after an attempted re-link.
  assert.doesNotMatch(JSON.stringify(summary), /@test\.invalid|choices|mutation|scope|play soccer|transcript|owner/);
  assert.equal((await read(admin)).rows.length, 1);
  assert.equal((await call(events + '?owner=b', admin)).status, 400);
  const history = await call(events, admin);
  assert.match(history.headers.get('cache-control'), /no-store/);
  const feed = (await history.json()).events;
  assert.equal(feed.filter(e => e.action === 'quiz.submit').length, 1);
  assert.equal(feed.filter(e => e.action === 'words.rate').length, newCardLimit + 2);
  assert.doesNotMatch(JSON.stringify(feed), /@test\.invalid|choices|mutation|scope|play soccer|transcript|owner/);
  assert.equal((await db.prepare("SELECT COUNT(*) AS n FROM study_events WHERE owner<>'a'").first()).n, 0);
  await db.prepare('UPDATE study_events SET recorded=? WHERE subject=?').bind(Date.now() - 7 * 86400000, 'math').run();
  assert.deepEqual((await (await call(events + '?subject=math', admin)).json()).events, []);
  const worker = await mf.getWorker();
  assert.equal((await worker.scheduled({ cron: '* * * * *' })).outcome, 'ok');
  assert.equal((await db.prepare('SELECT COUNT(*) AS n FROM study_events').first()).n, feed.length - 1);
  assert.equal((await read(a)).rows.find(r => r.key === change.key).value, 7);
  await db.prepare(`DELETE FROM study_roles WHERE role='admin'`).run();
  assert.equal((await call(report, admin)).status, 403);
  assert.equal((await call(events, admin)).status, 403);
  assert.equal((await (await call('/api/catalog', admin)).json()).role, 'student');
  // Separate device sessions for one account must read durable D1 state,
  // including the new tools; another account must never see these records.
  const deviceOne = await token('sync-learner'), deviceTwo = await token('sync-learner');
  const { scope: deviceScope } = await read(deviceOne);
  const syncDay = '2026-12-20';
  const activeKey = `active:${syncDay}:${crypto.randomUUID()}`;
  const personalId = crypto.randomUUID();
  const samples = [
    ['week:math', 1],
    [`done:${paper.id}:p1`, true],
    [`draft:${paper.id}:p1`, 'PRIVATE multi-device draft'],
    ['focus:clock', { mode: 'focus', minutes: 15, subject: 'math', until: null, remaining: 900 }],
    [activeKey, Array.from({ length: 10 }, (_, i) => [i * 60, (i + 1) * 60, 'math'])],
    [`workout:${syncDay}:notes`, 'PRIVATE daily notes'],
    [`word:personal:${personalId}`, { term: 'If + present simple, + will + verb', kind: 'structure', pos:'sentence pattern', level: 'A2',
      meaningVi: 'Kết quả có thể xảy ra nếu điều kiện được đáp ứng.', plain: 'Say what may happen if a condition is met.',
      example: 'If it rains, we will play at home.', pattern: 'If + S + V, S + will + V' }],
    [`review:${personalId}`, [[Date.now(), 3]]]
  ];
  for (const [key, value] of samples) {
    const write = { key, value, scope: deviceScope, baseRevision: 0, mutationId: crypto.randomUUID() };
    assert.equal((await call('/api/study/sync', deviceOne, write)).status, 200, key);
    // Check the binding itself, not just the API response or a client cache.
    const persisted = await db.prepare('SELECT content, revision FROM learning_progress WHERE owner=? AND item=?')
      .bind('sync-learner', key).first();
    assert.deepEqual(JSON.parse(persisted.content), value);
    assert.equal(persisted.revision, 1);
  }
  const secondSnapshot = await read(deviceTwo);
  assert.equal(secondSnapshot.scope, deviceScope);
  for (const [key, value] of samples) assert.deepEqual(secondSnapshot.rows.find(r => r.key === key)?.value, value, key);
  const { studyDays } = await import('../public/js/study-time.js');
  const { studyStreak } = await import('../public/js/streak.js');
  const days = studyDays({ entries: type => secondSnapshot.rows.filter(r => r.key.startsWith(type + ':')) });
  assert.equal(days.get(syncDay).total, 600);
  assert.equal(studyStreak(days, syncDay).count, 1);
  const changedClock = { key: 'focus:clock', value: { ...samples[3][1], remaining: 840 },
    scope: deviceScope, baseRevision: 1, mutationId: crypto.randomUUID() };
  assert.equal((await call('/api/study/sync', deviceTwo, changedClock)).status, 200);
  const oldClock = await call('/api/study/sync', deviceOne, { ...changedClock,
    value: samples[3][1], mutationId: crypto.randomUUID() });
  assert.equal(oldClock.status, 409);
  assert.deepEqual((await read(deviceOne)).rows.find(r => r.key === changedClock.key).value, changedClock.value);
  const archiveKey = `archive:${personalId}`, reviewKey = `review:${personalId}`;
  const archive = { key: archiveKey, value: { source: 'personal', word: samples[6][1] },
    scope: deviceScope, baseRevision: 0, mutationId: crypto.randomUUID() };
  assert.equal((await call('/api/study/sync', deviceTwo, archive)).status, 200);
  const afterArchive = await read(deviceOne);
  assert.deepEqual(afterArchive.rows.find(r => r.key === archiveKey).value, archive.value);
  assert.deepEqual(afterArchive.rows.find(r => r.key === reviewKey).value, samples[7][1]);
  assert.equal((await call('/api/study/sync', deviceOne, { ...archive, value: null, baseRevision: 1,
    mutationId: crypto.randomUUID() })).status, 200);
  const afterRestore = await read(deviceTwo);
  assert.equal(afterRestore.rows.find(r => r.key === archiveKey).value, null);
  assert.deepEqual(afterRestore.rows.find(r => r.key === reviewKey).value, samples[7][1]);
  assert.equal((await read(await token('unrelated-device'))).rows.length, 0);
  const adultToken = await token('adult-runtime'), adultScope = (await read(adultToken)).scope;
  const capabilities = { eligible: true, configured: true, strictCards:true, defaultModel: 'gemini-test',
    models: ['gemini-helium', 'gemini-3.5-flash-lite', 'gemini-4-neon', 'gemini-4-carbon', 'gemini-test'] };
  assert.deepEqual((await (await call('/api/catalog', adultToken)).json()).analysis, capabilities);
  assert.deepEqual((await (await call('/api/catalog', a)).json()).analysis, capabilities);
  const metadataBody = { term: adultWord.term, kind: 'vocab', context: 'We play football after school.',
    source: 'personal', consent: true, scope: adultScope };
  assert.equal((await call('/api/analysis/card', a, metadataBody)).status, 403);
  assert.equal(geminiCalls, 0);
  assert.equal((await call('/api/analysis/card',a,{...metadataBody,scope})).status,200);
  assert.deepEqual((await (await call('/api/analysis/card', adultToken, metadataBody)).json()).word, adultWord);
  const runtimeCard = { key: `word:personal:${crypto.randomUUID()}`, value: { ...adultWord, plain: '' },
    baseRevision: 0, mutationId: crypto.randomUUID(), scope: adultScope };
  const missingPlain = await call('/api/study/sync', adultToken, runtimeCard);
  assert.equal(missingPlain.status, 400);
  assert.ok((await missingPlain.json()).fields.plain);
  assert.equal((await read(adultToken)).rows.length, 0);
  const runtimeTranscriptID = crypto.randomUUID();
  const runtimeTranscript = { key: `transcript:${runtimeTranscriptID}`, value: { text: metadataBody.context, source: '', part: 0 },
    baseRevision: 0, mutationId: crypto.randomUUID(), scope: adultScope };
  assert.equal((await call('/api/study/sync', adultToken, runtimeTranscript)).status, 200);
  const runtimePart = { id: runtimeTranscriptID, index: 0, parentRevision: 1, baseRevision: 0, scope: adultScope, consent: true };
  const generated = await call('/api/analysis/transcript', adultToken, runtimePart);
  assert.equal(generated.status, 200);
  const replacement = { ...runtimePart, lesson: (await generated.json()).lesson, mutationId: crypto.randomUUID() };
  assert.equal((await call('/api/analysis/save', adultToken, replacement)).status, 200);
  assert.equal((await (await call('/api/analysis/save', adultToken, replacement)).json()).revision, 1);
  const d1Part = await db.prepare('SELECT content, revision FROM learning_progress WHERE owner=? AND item=?')
    .bind('adult-runtime', `analysis:${runtimeTranscriptID}:0`).first();
  assert.equal(d1Part.revision, 1);
  assert.equal(JSON.parse(d1Part.content).lesson.terms[0].word.level, 'A1');
  assert.ok(!(await read(b)).rows.some(r => r.key === `analysis:${runtimeTranscriptID}:0`));
  assert.equal((await call('/api/study/sync', adultToken, { ...runtimeTranscript, value: null,
    baseRevision: 1, mutationId: crypto.randomUUID() })).status, 200);
  assert.equal((await call('/api/analysis/save', adultToken, replacement)).status, 409);
  assert.equal(geminiCalls, 3);
  console.log('Worker: Access, assets, D1 multi-device persistence, signed-in Gemini/schema/CAS (mock), isolated accounts, read-only admin, revocation and 7-day cleanup OK.');
} finally {
  await mf.dispose();
}
