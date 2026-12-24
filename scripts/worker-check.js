// Exercise the actual cf build with temporary D1 and a test-only Access issuer.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Miniflare, convertV4MiniflareOptions, Response as WorkerResponse } from 'miniflare';
import { generateKeyPair, exportJWK, SignJWT } from 'jose';

const root = '.cloudflare/output/v1/workers/default';
const config = JSON.parse(fs.readFileSync(`${root}/worker.config.json`));
const issuer = 'https://test.invalid', audience = config.env.ACCESS_AUD.value;
assert.match(audience, /^[0-9a-f]{64}$/);
const { privateKey, publicKey } = await generateKeyPair('RS256');
const keys = [{ ...await exportJWK(publicKey), kid: 'test', alg: 'RS256' }];
const token = (user, aud = audience, email = `${user}@test.invalid`) => new SignJWT({ email, type: 'app' })
  .setProtectedHeader({ alg: 'RS256', kid: 'test' }).setSubject(user).setAudience(aud)
  .setIssuer(issuer).setExpirationTime('2m').sign(privateKey);
const mf = new Miniflare(convertV4MiniflareOptions({
  modules: true, scriptPath: `${root}/bundle/index.js`,
  compatibilityDate: config.compatibilityDate, d1Databases: ['DB'],
  assets: { directory: `${root}/assets`, binding: 'ASSETS', run_worker_first: config.assets.runWorkerFirst,
    assetConfig: { html_handling: config.assets.htmlHandling },
    routerConfig: { has_user_worker: true, invoke_user_worker_ahead_of_assets: config.assets.runWorkerFirst } },
  bindings: { ACCESS_AUD: audience, ACCESS_ISSUER: issuer },
  outboundService: req => {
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
  for (const path of ['/', '/index.html', '/js/app.js', '/api/catalog', '/api/vocabulary', report, events, '/api/media?id=x', '/_library/docs/x.json']) {
    assert.equal((await call(path)).status, 403, path);
  }
  assert.equal((await call('/', await token('a', 'different-app'))).status, 403);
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
  assert.ok(card.word.meaningVi && card.word.pos && card.practice.exampleVi);
  const { docs, newCardLimit, role } = await (await call('/api/catalog', a)).json();
  assert.equal(role, 'student');
  assert.equal((await (await call(report, admin)).json()).updated, null);
  await call('/api/catalog', await token('replacement', audience, 'a@test.invalid'));
  assert.equal(newCardLimit, 10);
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
  const paper = docs.find(d => d.path.endsWith('/test-week-06.md'));
  const quiz = { key: `quiz:${paper.id}:main`, value: { choices: 'BD' + '-'.repeat(18), submitted: true },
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
  for (let i = 1; i < 9; i++) assert.equal((await call('/api/study/sync', a, rate(i))).status, 200);
  const concurrent = await Promise.all([9, 10].map(i => call('/api/study/sync', a, rate(i))));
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
  assert.equal(summary.reviewed, 11); // Excludes b's review, even after an attempted re-link.
  assert.doesNotMatch(JSON.stringify(summary), /@test\.invalid|choices|mutation|scope|play soccer|transcript|owner/);
  assert.equal((await read(admin)).rows.length, 1);
  assert.equal((await call(events + '?owner=b', admin)).status, 400);
  const history = await call(events, admin);
  assert.match(history.headers.get('cache-control'), /no-store/);
  const feed = (await history.json()).events;
  assert.equal(feed.filter(e => e.action === 'quiz.submit').length, 1);
  assert.equal(feed.filter(e => e.action === 'words.rate').length, 12);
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
  console.log('Worker: Access, assets, D1, isolated profiles, read-only admin, revocation and 7-day cleanup OK.');
} finally {
  await mf.dispose();
}
