import fs from 'node:fs';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createApp } from '../server.js';
import { transcriptParts } from '../public/js/language.js';
import { geminiModels } from '../public/js/gemini-models.js';

const dir = fs.mkdtempSync('.generated/analysis-browser-');
const word = { term: 'after school', kind: 'vocab', pos: 'prep phrase', meaningVi: 'sau giờ học',
  plain: 'When classes finish for the day.', level: 'A1', example: 'We play football / after school.', pattern: 'after + noun' };
const sentence = 'We play football after school.';
let cardCalls = 0, transcriptCalls = 0, holdCard = false, releaseCard, notifyHeld, badCard = false, failSecond = false;
let holdTranscript = false, notifyTranscript;
const modelResponse = value => Response.json({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify(value) }] } }] });
const lessonFor = lines => ({ lines: lines.map(({ original }) => ({ original, simple: original, chunked: original })),
  terms: [{ line: 0, quote: 'after school', word }], question: 'When do they play football?' });
const requestedModels = [];
const analysisEnv = { GEMINI_API_KEY: 'mock-only-no-real-secret',
  REQUIRE_COMPLETE_CARD_METADATA:'true' };
const options = { database: `${dir}/study.sqlite`, analysisEnv, sendGemini: async (url, init) => {
  assert.ok(!url.includes(analysisEnv.GEMINI_API_KEY));
  requestedModels.push(url.split('/models/')[1].split(':')[0]);
  const input = JSON.parse(JSON.parse(init.body).contents[0].parts[0].text);
  if (input.term) {
    cardCalls++;
    if (holdCard) await new Promise(resolve => { releaseCard = resolve; notifyHeld?.(); });
    const result = { ...word, term: input.term, kind: input.kind };
    if (badCard) delete result.level;
    return modelResponse(result);
  }
  transcriptCalls++;
  if (holdTranscript) await new Promise((resolve, reject) => {
    notifyTranscript?.();
    init.signal.addEventListener('abort', () => reject(new DOMException('Aborted', 'AbortError')), { once: true });
  });
  if (failSecond && input.lines.length === 1) { failSecond = false; return new Response('quota fixture', { status: 429 }); }
  return modelResponse(lessonFor(input.lines));
} };
const adult = createApp({ ...options, admin: true, dir: `${dir}/adult` });
const learnerApp = createApp({ ...options, dir: `${dir}/learner` });
const adultServer = adult.app.listen(0, '127.0.0.1'), learnerServer = learnerApp.app.listen(0, '127.0.0.1');
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' });
const errors = [], external = [];
try {
  const origin = `http://127.0.0.1:${adultServer.address().port}`, learnerOrigin = `http://127.0.0.1:${learnerServer.address().port}`;
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  page.setDefaultTimeout(12000);
  page.on('pageerror', e => errors.push(e.message));
  page.on('request', r => { if (!r.url().startsWith(origin) && !r.url().startsWith('blob:')) external.push(r.url()); });
  let consent = true;
  page.on('dialog', d => {
    if (/Có thể tính phí API/.test(d.message())) {
      assert.match(d.message(),/^Gửi /);
      assert.doesNotMatch(d.message(),/tuổi|trưởng thành/);
    }
    return consent ? d.accept() : d.dismiss();
  });
  const read = async (tab = page, base = origin) => (await tab.request.post(base + '/api/study/progress', { data: {} })).json();
  const write = async (key, value) => {
    const fresh = await read();
    const response = await page.request.post(origin + '/api/study/sync', { data: { key, value, scope: fresh.scope,
      baseRevision: fresh.rows.find(r => r.key === key)?.revision ?? 0, mutationId: crypto.randomUUID() } });
    assert.equal(response.status(), 200, await response.text());
  };
  const open = async hash => { await page.goto(origin + '/' + hash); await page.reload(); await page.waitForSelector('#navigation a'); };
  const saved = () => page.waitForFunction(() => document.querySelector('#save').textContent === 'Đã lưu');
  const fillWord = async (changes = {}) => {
    const values = { ...word, ...changes };
    for (const [field, value] of Object.entries(values)) {
      const control = page.locator(`#modal [name="${field}"]`);
      if (['kind', 'pos', 'level'].includes(field)) await control.selectOption(value);
      else {
        if (field === 'pattern') await page.locator('#modal .word-more').evaluate(e => { e.open = true; });
        await control.fill(value);
      }
    }
  };
  const learner = await browser.newPage();
  await learner.goto(learnerOrigin + '/#english/vocabulary?deck=all');
  await learner.waitForSelector('#add-card');
  await learner.click('#add-card');
  assert.equal(await learner.locator('#word-analyze').count(), 1);
  assert.equal(await learner.isEnabled('#word-analyze'),true);
  assert.deepEqual((await (await learner.request.get(learnerOrigin + '/api/catalog')).json()).analysis,
    { eligible: true, configured: true, strictCards:true, ...geminiModels(analysisEnv) });
  assert.equal(await learner.inputValue('#word-model'), '');
  const learnerScope = (await read(learner, learnerOrigin)).scope;
  assert.equal((await learner.request.post(learnerOrigin + '/api/analysis/card', { data: { scope: learnerScope,
    term: word.term, kind: 'vocab', context: sentence, source: 'personal', consent: true } })).status(), 200);
  await learner.close();

  await open('#english/vocabulary?deck=all');
  await page.click('#add-card');
  for (const field of ['term', 'kind', 'meaningVi', 'plain', 'level', 'pos', 'example']) {
    await fillWord();
    await page.locator(`#modal [name="${field}"]`).evaluate(el => {
      el.value = ''; el.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await page.click('#modal .primary');
    assert.equal(await page.getAttribute(`#modal [name="${field}"]`, 'aria-invalid'), 'true', field);
    assert.ok((await page.innerText('#word-errors')).length > 0);
    assert.equal((await read()).rows.filter(r => r.key.startsWith('word:')).length, 0);
  }
  await fillWord({ kind: 'structure', pos: 'sentence pattern', pattern: '' });
  await page.locator('#modal .word-more').evaluate(e => { e.open = false; });
  await page.click('#modal .primary');
  assert.equal(await page.getAttribute('#modal [name="pattern"]', 'aria-invalid'), 'true');
  assert.equal(await page.locator('#modal .word-more').evaluate(e => e.open), true);
  assert.equal(await page.evaluate(() => document.activeElement.name), 'pattern');
  // A changed context invalidates an in-flight answer. Missing model metadata
  // must not partly fill the form; valid output fills blanks, not user meanings.
  await fillWord({ meaningVi: 'nghĩa do người dùng viết' });
  for (const field of ['plain', 'pos', 'level', 'example', 'pattern']) await page.locator(`#modal [name="${field}"]`).evaluate(el => { el.value = ''; });
  await page.fill('#word-context', sentence);
  const beforeSelection = cardCalls;
  await page.selectOption('#word-model', 'gemini-4-neon');
  await saved();
  assert.equal(cardCalls, beforeSelection); // Selection saves a setting, never calls Gemini.
  holdCard = true;
  const held = new Promise(resolve => { notifyHeld = resolve; });
  await page.click('#word-analyze');
  await page.waitForFunction(() => document.querySelector('#word-analysis-status').textContent.includes('đang phân tích'));
  await page.fill('#word-context', sentence + ' We go home later.');
  await held;
  if (!releaseCard) throw Error('Mock card request did not start');
  releaseCard(); holdCard = false;
  await page.waitForFunction(() => document.querySelector('#word-analysis-status').textContent.includes('Đã bỏ kết quả cũ'));
  assert.equal(await page.inputValue('[name="plain"]'), '');
  badCard = true;
  await page.click('#word-analyze');
  await page.waitForFunction(() => document.querySelector('#word-analysis-status').textContent.includes('Gemini lỗi'));
  assert.equal(await page.inputValue('[name="plain"]'), '');
  badCard = false;
  await page.click('#word-analyze');
  await page.waitForFunction(() => document.querySelector('#word-analysis-status').textContent.includes('Đã điền'));
  assert.equal(requestedModels.at(-1), 'gemini-4-neon');
  assert.equal(await page.inputValue('[name="meaningVi"]'), 'nghĩa do người dùng viết');
  await page.click('#modal .primary');
  await page.waitForSelector('#modal', { state: 'hidden' });
  await saved();
  const personal = (await read()).rows.find(r => r.key.startsWith('word:'));
  const personalID = personal.key.split(':')[2], review = [[Date.now(), 3]];
  await write(`review:${personalID}`, review);
  await open('#english/vocabulary?deck=saved');
  await page.waitForSelector('[data-edit]');
  await page.click('[data-edit]');
  await page.fill('[name="plain"]', 'After the classes finish.');
  await page.click('#modal .primary');
  await page.waitForSelector('#modal', { state: 'hidden' });
  assert.deepEqual((await read()).rows.find(r => r.key === `review:${personalID}`).value, review);
  assert.equal((await read()).rows.find(r => r.key === personal.key).value.term, word.term);
  const cardCount = cardCalls;
  await open('#english/vocabulary');
  assert.equal(cardCalls, cardCount);

  const id = crypto.randomUUID(), transcriptKey = `transcript:${id}`, text = Array(31).fill(sentence).join('\n');
  await write(transcriptKey, { text, source: '', part: 0 });
  const meta = { title: 'PRIVATE adult title', category: 'other', lesson: 'E1', steps: [true, false, true, false], retell: 'PRIVATE draft', audio: '' };
  await write(`transcript-meta:${id}`, meta);
  let fresh = await read();
  for (const [index, lines] of transcriptParts(text).entries()) {
    const result = await page.request.post(origin + '/api/analysis/save', { data: { scope: fresh.scope, id, index,
      parentRevision: 1, baseRevision: 0, mutationId: crypto.randomUUID(),
      lesson: { ...lessonFor(lines), question: 'Old saved question?' } } });
    assert.equal(result.status(), 200, await result.text());
  }
  await open(`#english/transcript?id=${id}`);
  await page.waitForSelector('[data-reanalyze]');
  assert.equal(await page.inputValue('#transcript-model'), 'gemini-4-neon');
  assert.equal(transcriptCalls, 0);
  assert.match(await page.innerText('.lesson-part'), /Old saved question/);
  consent = false;
  await page.click('#transcript-gemini');
  assert.equal(transcriptCalls, 0);
  consent = true;
  let saveAttempts = 0;
  await page.route('**/api/analysis/save', async route => {
    saveAttempts++;
    if (saveAttempts === 1) return route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ error: 'DB unavailable (mock)' }) });
    if (saveAttempts === 2) { await route.fetch(); return route.abort('failed'); }
    return route.continue();
  });
  failSecond = true;
  await page.click('#transcript-gemini');
  await page.waitForFunction(() => document.querySelector('#transcript-analysis-job').textContent.includes('Kết quả đã nhận'));
  assert.equal(transcriptCalls, 1);
  assert.equal(requestedModels.at(-1), 'gemini-4-neon');
  await page.selectOption('#transcript-model', 'gemini-3.5-flash-lite');
  fresh = await read();
  assert.equal(fresh.rows.find(r => r.key === `analysis:${id}:0`).revision, 1);
  await page.click('[data-reanalyze]');
  await page.waitForFunction(() => document.querySelector('#transcript-analysis-job').textContent.includes('Failed to fetch'));
  assert.equal(transcriptCalls, 1);
  assert.equal((await read()).rows.find(r => r.key === `analysis:${id}:0`).revision, 2);
  await page.click('[data-reanalyze]');
  await page.waitForFunction(() => document.querySelector('#transcript-analysis-job').textContent.includes('hết hạn mức'));
  assert.equal(transcriptCalls, 2);
  assert.equal((await read()).rows.find(r => r.key === `analysis:${id}:1`).revision, 1);
  await page.click('[data-reanalyze]');
  await page.waitForFunction(() => document.querySelector('#transcript-analysis-job').textContent.includes('Đã phân tích lại và lưu đủ'));
  assert.equal(transcriptCalls, 3);
  assert.equal(requestedModels.at(-1), 'gemini-4-neon'); // Resuming pins the job's original model.
  await page.unroute('**/api/analysis/save');
  fresh = await read();
  assert.equal(fresh.rows.find(r => r.key === `analysis:${id}:1`).revision, 2);
  assert.equal(fresh.rows.find(r => r.key === `analysis:${id}:1`).value.model, 'gemini-4-neon');
  assert.deepEqual(fresh.rows.find(r => r.key === `transcript-meta:${id}`).value, meta);
  assert.deepEqual(fresh.rows.find(r => r.key === `review:${personalID}`).value, review);
  for (const width of [375, 320]) {
    await page.setViewportSize({ width, height: 850 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `adult analysis overflow ${width}`);
  }
  await page.screenshot({ path: '.generated/adult-analysis-320.png' });
  const secondDevice = await browser.newPage();
  await secondDevice.goto(`${origin}/#english/transcript?id=${id}`);
  await secondDevice.waitForSelector('.lesson-part');
  assert.equal(await secondDevice.inputValue('#transcript-model'), 'gemini-3.5-flash-lite');
  const isolatedDevice = await browser.newPage();
  await isolatedDevice.goto(`${learnerOrigin}/#english/transcript`);
  await isolatedDevice.waitForSelector('#transcript-model');
  assert.equal(await isolatedDevice.inputValue('#transcript-model'), '');
  await isolatedDevice.close();
  assert.match(await secondDevice.innerText('.lesson-part'), /Gemini · bản 1 · đã lưu/);
  assert.equal(transcriptCalls, 3); // Opening history is a cache read, not a call.
  await secondDevice.close();
  await page.click('#profile');
  const downloading = page.waitForEvent('download');
  await page.click('#backup');
  const file = await downloading;
  const backup = JSON.parse(fs.readFileSync(await file.path(), 'utf8'));
  assert.equal(backup.progress.filter(r => r.key.startsWith(`analysis:${id}:`)).length, 2);
  holdTranscript = true;
  const started = new Promise(resolve => { notifyTranscript = resolve; });
  await page.click('[data-reanalyze]');
  await started;
  assert.equal(requestedModels.at(-1), 'gemini-3.5-flash-lite');
  assert.equal(await page.isDisabled('[data-reanalyze]'), true);
  await page.click('#analysis-stop');
  await page.waitForFunction(() => document.querySelector('#transcript-analysis-job').textContent.includes('Đã dừng.'));
  holdTranscript = false;
  assert.equal((await read()).rows.find(r => r.key === `analysis:${id}:0`).revision, 2);

  // A rejected legacy/offline card is retained outside the active outbox;
  // subsequent valid notes still save, and the rejected item can be repaired.
  const badKey = `word:personal:${crypto.randomUUID()}`;
  fresh = await read();
  await page.evaluate(({ scope, key }) => localStorage.setItem(`bum-study-hub:${scope}:${key}`, JSON.stringify({
    key, value: { term: 'unfinished card', meaningVi: 'nháp còn thiếu' }, baseRevision: 0,
    mutationId: crypto.randomUUID(), updated: Date.now()
  })), { scope: fresh.scope, key: badKey });
  await page.reload();
  await page.waitForFunction(() => document.querySelector('#save').textContent === 'Cần sửa thẻ');
  const math = adult.manifest.docs.find(d => d.subject === 'math' && d.kind === 'knowledge');
  await page.goto(`${origin}/#read/${math.id}`);
  await page.waitForSelector('#notes');
  const noteResponse = page.waitForResponse(async r => r.url().endsWith('/api/study/sync') && r.request().postDataJSON()?.key === `notes:${math.id}:main`);
  await page.fill('#notes', 'Valid note after an invalid card.');
  assert.equal((await noteResponse).status(), 200);
  assert.equal((await read()).rows.find(r => r.key === `notes:${math.id}:main`).value, 'Valid note after an invalid card.');
  await page.click('#save');
  await page.click('#fix-rejected');
  await page.waitForSelector('[name="term"]');
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await page.screenshot({ path: '.generated/adult-card-form-320.png' });
  await fillWord();
  await page.click('#modal .primary');
  await page.waitForSelector('#modal', { state: 'hidden' });
  await saved();
  assert.equal((await read()).rows.find(r => r.key === badKey).value.level, 'A1');
  assert.deepEqual(external, []);
  assert.deepEqual(errors, []);
  // New/edited transcripts use one explicit Gemini action: cancel has no
  // side effects, a failed parent write calls no model, and errors never
  // fabricate a local explanation.
  const primary = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  primary.setDefaultTimeout(12000);
  let acceptPrimary = false;
  primary.on('dialog', dialog => acceptPrimary ? dialog.accept() : dialog.dismiss());
  primary.on('pageerror', error => errors.push(error.message));
  const primaryRead = () => read(primary, learnerOrigin);
  await primary.goto(`${learnerOrigin}/#english/transcript`);
  await primary.waitForSelector('#transcript-gemini');
  assert.equal(await primary.locator('#lesson-run').count(), 0);
  assert.equal(await primary.innerText('#transcript-gemini'), 'Phân tích transcript');
  assert.doesNotMatch(await primary.innerText('#main'), /phân tích cục bộ/i);
  const draft = `${sentence}\nWe might go home.`, beforePrimary = transcriptCalls;
  await primary.fill('#lesson-input', 'https://example.invalid/transcript');
  assert.equal(await primary.isDisabled('#transcript-gemini'), true);
  await primary.fill('#lesson-input', draft);
  assert.equal(await primary.isEnabled('#transcript-gemini'), true);
  await primary.click('#transcript-gemini');
  assert.equal(transcriptCalls, beforePrimary);
  assert.equal((await primaryRead()).rows.filter(row => row.key.startsWith('transcript:')).length, 0);
  assert.equal(await primary.inputValue('#lesson-input'), draft);
  acceptPrimary = true;
  await primary.route('**/api/study/sync', route => route.request().postDataJSON().key.startsWith('transcript:')
    ? route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ error: 'Parent unavailable (mock)' }) })
    : route.continue());
  await primary.click('#transcript-gemini');
  await primary.waitForFunction(() => document.querySelector('#transcript-analysis-job').textContent.includes('Chưa gọi Gemini'));
  assert.equal(transcriptCalls, beforePrimary);
  assert.equal(await primary.inputValue('#lesson-input'), draft);
  assert.equal(await primary.locator('.line-simple,.shadowing,.lesson-term').count(), 0);
  await primary.unroute('**/api/study/sync');
  await primary.click('#transcript-gemini');
  await primary.waitForFunction(() => location.hash.includes('?id=') && document.querySelector('.lesson-part')?.textContent.includes('Gemini · bản'));
  assert.equal(transcriptCalls, beforePrimary + 1);
  let primarySnapshot = await primaryRead();
  const firstTranscript = primarySnapshot.rows.find(row => row.key.startsWith('transcript:'));
  assert.equal(firstTranscript.value.text, draft);
  assert.equal(primarySnapshot.rows.find(row => row.key === `analysis:${firstTranscript.key.split(':')[1]}:0`).value.model, 'gemini-helium');
  await primary.reload();
  await primary.waitForSelector('.lesson-part');
  assert.equal(transcriptCalls, beforePrimary + 1); // History reads never re-analyze.
  const edited = `${draft}\nWe will call a friend.`;
  await primary.fill('#lesson-input', edited);
  await primary.click('#transcript-gemini');
  await primary.waitForFunction(old => location.hash !== old && document.querySelector('.lesson-part')?.textContent.includes('Gemini · bản'),
    `#english/transcript?id=${firstTranscript.key.split(':')[1]}`);
  primarySnapshot = await primaryRead();
  assert.equal(primarySnapshot.rows.filter(row => row.key.startsWith('transcript:')).length, 2);
  assert.deepEqual(primarySnapshot.rows.find(row => row.key === firstTranscript.key), firstTranscript);
  assert.equal(transcriptCalls, beforePrimary + 2);
  for (const width of [1280, 375, 320]) {
    await primary.setViewportSize({ width, height: 850 });
    await primary.evaluate(() => window.scrollTo(0, 0));
    assert.ok(await primary.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `single Gemini action overflow ${width}`);
    await primary.screenshot({ path: `.generated/transcript-gemini-only-${width}.png` });
  }
  await primary.close();
  assert.deepEqual(errors, []);
  console.log('PASS signed-in Gemini (mock): access for learner/admin, metadata policy/errors/focus, visible transcript action, stale results, no background calls, part CAS/retry without repeat model calls, legacy outbox recovery, cross-device cache/backup and 320/375px.');
} finally {
  await browser.close();
  await Promise.all([new Promise(resolve => adultServer.close(resolve)), new Promise(resolve => learnerServer.close(resolve))]);
  adult.db.close(); learnerApp.db.close();
  fs.rmSync(dir, { recursive: true, force: true });
}
