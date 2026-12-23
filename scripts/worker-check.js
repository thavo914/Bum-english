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
const token = (user, aud = audience) => new SignJWT({ email: `${user}@test.invalid`, type: 'app' })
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
  const db = await mf.getD1Database('DB');
  await db.prepare(fs.readFileSync('migrations/0001_progress.sql', 'utf8')).run();
  const a = await token('a'), b = await token('b');
  for (const path of ['/', '/index.html', '/js/app.js', '/api/catalog', '/api/media?id=x', '/_library/docs/x.json']) {
    assert.equal((await call(path)).status, 403, path);
  }
  assert.equal((await call('/', await token('a', 'different-app'))).status, 403);
  assert.equal((await call('/', a)).status, 200);
  const { docs } = await (await call('/api/catalog', a)).json();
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
  assert.equal((await read(b)).rows.length, 0);
  assert.equal((await read(a)).rows[0].value, 7);
  console.log('Worker: Access, assets, D1 and two isolated profiles OK.');
} finally {
  await mf.dispose();
}
