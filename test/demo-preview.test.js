import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createDemoApp } from '../scripts/demo-server.js';
import { demoTranscript, demoTranscriptId, demoLesson } from '../scripts/fixtures/transcript-demo.js';
import { transcriptParts } from '../public/js/language.js';
import { validLesson } from '../public/js/analysis-model.js';

test('Local demo has explicit labeling, isolated storage and prepared results without a provider request', async t => {
  fs.mkdirSync('.generated', { recursive: true });
  const directory = fs.mkdtempSync('.generated/demo-test-');
  const originalFetch = globalThis.fetch;
  // HTTP test client below uses the saved fetch; a provider network call fails.
  globalThis.fetch = () => { throw Error('Demo must not call an external provider.'); };
  const demo = createDemoApp({ directory });
  const server = await new Promise(resolve => {
    const listener = demo.app.listen(0, '127.0.0.1', () => resolve(listener));
  });
  t.after(async () => {
    globalThis.fetch = originalFetch;
    await new Promise(resolve => server.close(resolve)); demo.db.close();
    fs.rmSync(directory, { recursive: true, force: true });
  });
  const origin = `http://127.0.0.1:${server.address().port}`;
  const request = async (url, body) => originalFetch(origin + url, body === undefined ? {} :
    { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const html = await (await request('/')).text();
  assert.match(html, /DEMO LOCAL · Không phải Gemini thật/);
  assert.ok(fs.existsSync(`${directory}/demo.sqlite`));
  const catalog = await (await request('/api/catalog')).json();
  assert.equal(catalog.analysis.configured, true);
  assert.equal(catalog.analysis.defaultModel, 'gemini-local-demo');
  const snapshot = await (await request('/api/study/progress', {})).json();
  assert.equal(snapshot.rows.find(row => row.key === `transcript:${demoTranscriptId}`).value.text, demoTranscript);
  const body = { scope: snapshot.scope, id: demoTranscriptId, index: 0, parentRevision: 1, baseRevision: 0, consent: true };
  const response = await request('/api/analysis/transcript', body), result = await response.json();
  assert.equal(response.status, 200, JSON.stringify(result));
  assert.equal(result.model, 'gemini-local-demo');
  assert.equal(validLesson(result.lesson, transcriptParts(demoTranscript)[0]), true);
  assert.match(result.lesson.lines[1].simple, /plan it again/);
  assert.equal((await request('/api/analysis/card', {})).status, 400);
  assert.equal((await request('/api/analysis/transcript', { ...body, model: 'gemini-helium' })).status, 400);
  assert.equal((await request('/api/analysis/transcript', { ...body, id: crypto.randomUUID() })).status, 400);
  assert.throws(() => demoLesson([{ original: 'Text outside the prepared examples.' }]), /prepared example/);
});
