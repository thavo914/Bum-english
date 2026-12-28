import fs from 'node:fs';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createApp } from '../server.js';

fs.mkdirSync('.generated', { recursive: true });
const dir = fs.mkdtempSync('.generated/transcript-desk-');
let calls = 0;
const text = 'Nora: The team postponed the match because of the rain.\nLeo: We can reschedule it for Friday.\nNora: Great, I will let everyone know.';
const lessonFor = lines => {
  const line = lines.findIndex(item => item.original.includes('reschedule'));
  return { lines: lines.map(({ original }) => ({ original, simple: original.replace('postponed', 'moved')
    .replace('reschedule it', 'plan it again').replace('reschedule our game', 'plan our game again'), chunked: original })),
    terms: line < 0 ? [] : [{ line, quote: 'reschedule', word: { term: 'reschedule', kind: 'vocab', pos: 'v',
      meaningVi: 'đổi lịch', plain: 'Arrange a new time.', level: 'B2', example: 'We can reschedule the match for Friday.', pattern: 'reschedule + event' } }],
    question: 'When can they play the match?' };
};
const options = { database: `${dir}/study.sqlite`, audioDir: `${dir}/audio`,
  analysisEnv: { GEMINI_API_KEY: 'mock-only-no-real-key' },
  sendGemini: async (url, init) => {
    calls++;
    const input = JSON.parse(JSON.parse(init.body).contents[0].parts[0].text);
    return Response.json({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: JSON.stringify(lessonFor(input.lines)) }] } }] });
  } };
const app = createApp({ ...options, dir: `${dir}/assets` }), admin = createApp({ ...options, admin: true, dir: `${dir}/admin` });
const server = app.app.listen(0, '127.0.0.1'), adminServer = admin.app.listen(0, '127.0.0.1');
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' });
// Silent PCM is an audio transport fixture, not generated music or speech.
const silence = Buffer.alloc(320044);
silence.write('RIFF'); silence.writeUInt32LE(silence.length - 8, 4); silence.write('WAVE', 8);
silence.write('fmt ', 12); silence.writeUInt32LE(16, 16); silence.writeUInt16LE(1, 20); silence.writeUInt16LE(1, 22);
silence.writeUInt32LE(16000, 24); silence.writeUInt32LE(32000, 28); silence.writeUInt16LE(2, 32); silence.writeUInt16LE(16, 34);
silence.write('data', 36); silence.writeUInt32LE(silence.length - 44, 40);
try {
  const origin = `http://127.0.0.1:${server.address().port}`, adminOrigin = `http://127.0.0.1:${adminServer.address().port}`;
  const page = await browser.newPage({ viewport: { width: 1366, height: 1000 } });
  page.setDefaultTimeout(12000);
  const errors = [], requests = [], dialogs = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', request => requests.push({ url: request.url(), method: request.method() }));
  page.on('dialog', dialog => { dialogs.push(dialog.message()); return dialog.dismiss(); });
  await page.addInitScript(() => {
    HTMLMediaElement.prototype.play = function () { this.dispatchEvent(new Event('play')); return Promise.resolve(); };
    speechSynthesis.speak = () => {}; speechSynthesis.cancel = () => {};
  });
  const read = async () => (await page.request.post(origin + '/api/study/progress', { data: {} })).json();
  const write = async (key, value) => {
    const snapshot = await read(), row = snapshot.rows.find(row => row.key === key);
    const response = await page.request.post(origin + '/api/study/sync', { data: { scope: snapshot.scope, key, value,
      baseRevision: row?.revision ?? 0, mutationId: crypto.randomUUID() } });
    assert.equal(response.status(), 200, await response.text());
  };
  const saved = () => page.waitForFunction(() => document.querySelector('#save').textContent === 'Đã lưu');
  const audioIds = [crypto.randomUUID(), crypto.randomUUID()], ids = [crypto.randomUUID(), crypto.randomUUID(), crypto.randomUUID()];
  for (const id of audioIds) assert.equal((await page.request.put(`${origin}/api/audio/${id}`, {
    headers: { 'Content-Type': 'audio/wav', 'X-Audio-Title': encodeURIComponent('Private audio') }, data: silence })).status(), 200);
  for (let index = 0; index < ids.length; index++) {
    await write(`transcript:${ids[index]}`, { text: index ? `A different source ${index}.` : text, source: '', part: 0 });
    await write(`transcript-meta:${ids[index]}`, { title: ['Bóng đá · Short Talk 64', 'Podcast · My weekend', 'Missing audio'][index],
      category: index === 1 ? 'other' : 'exam', lesson: `E${index + 1}`, steps: [true, false, false, false], retell: 'Original private draft',
      audio: audioIds[index] || crypto.randomUUID() });
    app.db.prepare('UPDATE learning_progress SET updated=? WHERE owner=? AND item=?').run(1000 * (index + 1), 'local', `transcript:${ids[index]}`);
  }
  await page.goto(`${origin}/#english/transcript?id=${ids[0]}`);
  await page.waitForSelector('[data-library-play]:enabled');
  assert.equal(await page.locator('.history-row').count(), 3);
  const libraryRow = page.locator('.history-row').filter({ hasText: 'Bóng đá' });
  const playBox = await libraryRow.locator('[data-library-play]').boundingBox();
  const linkBox = await libraryRow.locator('a').boundingBox();
  assert.ok(Math.abs(playBox.y + playBox.height / 2 - linkBox.y - linkBox.height / 2) < 3, 'desktop library stays in a compact row');
  assert.equal(calls, 0);
  assert.equal(await page.isHidden('#lesson-composer-body'), true);
  assert.equal(await page.getAttribute('#lesson-composer-close', 'aria-expanded'), 'false');
  assert.equal(await page.isVisible('#transcript-gemini'), true);
  assert.equal(await page.locator('.transcript-compare > section').count(), 2);
  assert.match(await page.innerText('.plain-column'), /Plain English · A2–B1/);
  assert.match(await page.innerText('.plain-empty'), /Chưa có bản viết lại/);
  assert.equal(await page.locator('.line-simple,.lesson-term,.shadowing').count(), 0); // No heuristic analysis.
  await page.click('#lesson-composer-close');
  assert.equal(await page.isVisible('#lesson-input'), true);
  assert.equal(await page.inputValue('#lesson-input'), text);
  await page.click('#lesson-composer-close');
  assert.equal(calls, 0); // Expanding/collapsing never calls Gemini.
  await page.click('[data-analyze-part]');
  await page.waitForSelector('.lesson-term');
  assert.equal(calls, 1);
  assert.equal(await page.locator('.transcript-compare > section').count(), 2);
  assert.equal(await page.locator('.phrase.term-B2').count(), 1);
  assert.equal(await page.locator('.original-column .lesson-term').count(), 1);
  assert.equal(await page.locator('.plain-column .lesson-term').count(), 0);
  assert.match((await page.locator('.plain-column .line-simple').allTextContents()).join(' '), /plan it again/);
  assert.match(await page.innerText('.plain-word-list'), /reschedule[\s\S]*Arrange a new time/);
  assert.equal(await page.isHidden('#lesson-composer-body'), true);
  const original = await page.locator('.transcript-column').first().boundingBox(), plain = await page.locator('.plain-column').boundingBox();
  assert.ok(plain.x > original.x);
  await page.selectOption('#lesson-sort', 'oldest');
  assert.match(await page.locator('.history-row a strong').first().innerText(), /Bóng đá/);
  await page.fill('#lesson-filter', 'bong da');
  assert.equal(await page.locator('.history-row').count(), 1);
  await page.fill('#lesson-filter', '');
  await page.click('#lesson-audio-only');
  assert.equal(await page.locator('.history-row').count(), 2);
  await page.click('#lesson-playlist-select');
  await saved();
  let snapshot = await read();
  assert.equal(snapshot.rows.find(row => row.key === 'settings:transcript-playlist').value.ids.length, 2);
  await page.click('#lesson-playlist-start');
  assert.equal(await page.locator('#transcript-audio [data-track] option').count(), 2);
  const playing = await page.inputValue('#transcript-audio [data-track]');
  await page.fill('#lesson-filter', 'podcast');
  assert.equal(await page.locator('.history-row').count(), 1);
  assert.equal(await page.inputValue('#transcript-audio [data-track]'), playing); // Filtering cannot retarget a running queue.
  await page.locator('#transcript-audio audio').dispatchEvent('ended');
  assert.notEqual(await page.inputValue('#transcript-audio [data-track]'), playing);
  await page.selectOption('#transcript-audio [data-track]', playing);
  await page.locator('#transcript-audio audio').dispatchEvent('error');
  assert.notEqual(await page.inputValue('#transcript-audio [data-track]'), playing); // Unplayable tracks cannot stall a queue.
  await page.click('#transcript-audio [data-blind]');
  assert.equal(await page.isHidden('#lesson-results'), true);
  assert.equal(await page.isHidden('#lesson-composer'), true);
  await page.locator('[data-library-play]:enabled').click();
  assert.equal(await page.isHidden('#lesson-results'), false); // Replacing a player clears its old blind state.
  assert.equal(await page.getAttribute('#transcript-audio [data-blind]', 'aria-pressed'), 'false');
  await page.fill('#lesson-filter', '');
  await page.selectOption('#lesson-category-filter', 'exam');
  const firstRow = page.locator('.history-row').filter({ hasText: 'Bóng đá' });
  await firstRow.locator('[aria-label^="Nghe lại lần 1:"]').click();
  await saved();
  assert.equal((await read()).rows.find(row => row.key === `transcript-meta:${ids[0]}`).value.steps[2], true);
  await page.selectOption('#lesson-playlist-mode', 'review');
  assert.match(await page.innerText('#lesson-playlist-info'), /^1 bài học/);
  await firstRow.locator('[aria-label^="Nghe lại lần 2:"]').click();
  assert.match(await page.innerText('#lesson-playlist-info'), /^0 bài học/);
  await page.reload();
  await page.waitForSelector('[data-library-play]:enabled');
  assert.equal(calls, 1);
  assert.equal(await page.isHidden('#lesson-composer-body'), true);
  assert.equal(await page.locator('.plain-column .line-simple').count(), 3); // Existing caches remain readable.
  assert.match(await page.innerText('#lesson-playlist-info'), /^0 bài học/);
  const other = await browser.newPage();
  await other.goto(`${adminOrigin}/#english/transcript`);
  await other.waitForSelector('#lesson-playlist-info');
  assert.equal(await other.locator('.history-row').count(), 0);
  assert.match(await other.innerText('#lesson-playlist-info'), /^0 bài đã chọn/);
  await other.close();
  await page.selectOption('#lesson-category-filter', '');
  await page.selectOption('#lesson-playlist-mode', 'custom');
  await page.click('#lesson-playlist-select');
  await page.click('#lesson-playlist-start');
  for (const width of [1366, 1024, 934, 820, 768, 480, 375, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.evaluate(() => window.scrollTo(0, 0));
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `desk overflow ${width}`);
    const filterBoxes = await page.locator('#lesson-category-filter, #lesson-filter, #lesson-sort, #lesson-audio-only')
      .evaluateAll(controls => controls.map(control => {
        const { top, bottom, left, right, height } = control.getBoundingClientRect();
        const panel = control.closest('.transcript-library').getBoundingClientRect();
        return { top, bottom, height, contained: left >= panel.left && right <= panel.right };
      }));
    assert.ok(filterBoxes.every(box => box.contained && box.height === 44), `filter sizing ${width}`);
    if (width > 800) {
      assert.ok(filterBoxes.every(box => Math.abs(box.bottom - filterBoxes[0].bottom) < 1), `filter alignment ${width}: ${JSON.stringify(filterBoxes)}`);
    } else if (width > 480) {
      assert.ok(Math.abs(filterBoxes[0].bottom - filterBoxes[1].bottom) < 1, `tablet search alignment ${width}`);
      assert.ok(Math.abs(filterBoxes[2].bottom - filterBoxes[3].bottom) < 1, `tablet sort alignment ${width}`);
    }
    await page.screenshot({ path: `.generated/transcript-library-${width}.png`, fullPage: true });
  }
  await page.setViewportSize({ width: 1366, height: 1000 });
  await page.click('#lesson-new');
  await page.waitForSelector('#transcript-upload');
  assert.equal(await page.isVisible('#lesson-composer-body'), true);
  await page.fill('#transcript-title', 'New attached transcript');
  await page.selectOption('#transcript-category', 'other');
  await page.fill('#transcript-code', 'Podcast 2');
  await page.fill('#lesson-input', 'We can reschedule our game for Friday.');
  await page.setInputFiles('#transcript-upload', { name: 'my-audio.wav', mimeType: 'audio/wav', buffer: silence });
  const uploadsBefore = requests.filter(request => request.method === 'PUT').length;
  assert.equal(calls, 1);
  assert.equal(requests.filter(request => request.method === 'PUT').length, uploadsBefore);
  let failUpload = true;
  const uploadURLs = [];
  await page.route('**/api/audio/*', async route => {
    if (route.request().method() !== 'PUT') return route.continue();
    uploadURLs.push(route.request().url());
    if (failUpload) { failUpload = false; return route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ error: 'Upload failed (mock)' }) }); }
    return route.continue();
  });
  await page.click('#transcript-gemini');
  await page.waitForFunction(() => document.querySelector('#transcript-analysis-job').textContent.includes('Upload failed'));
  assert.equal(calls, 1);
  assert.equal(await page.inputValue('#lesson-input'), 'We can reschedule our game for Friday.');
  await page.click('#transcript-gemini');
  await page.waitForFunction(() => location.hash.includes('?id=') && document.querySelector('.lesson-term'));
  assert.equal(calls, 2);
  assert.equal(uploadURLs.length, 2); assert.equal(uploadURLs[0], uploadURLs[1]);
  snapshot = await read();
  assert.equal(snapshot.rows.filter(row => row.key.startsWith('transcript:') && row.value).length, ids.length + 1,
    'retrying an upload must reuse its prepared transcript, not create a duplicate lesson');
  const newest = snapshot.rows.find(row => row.key.startsWith('transcript-meta:') && row.value?.title === 'New attached transcript');
  assert.equal(newest.value.category, 'other'); assert.equal(newest.value.lesson, 'Podcast 2');
  assert.ok(newest.value.audio); assert.deepEqual(newest.value.steps, [false, false, false, false]);
  assert.equal(snapshot.rows.filter(row => row.key.startsWith('review:')).length, 0);
  assert.ok(snapshot.rows.some(row => row.key === `transcript-meta:${ids[0]}` && row.value.retell === 'Original private draft'));
  assert.deepEqual(errors, []);
  assert.deepEqual(dialogs, [], 'analysis with an attachment must run directly without a popup');
  assert.ok(requests.every(request => request.url.startsWith(origin) || request.url.startsWith('blob:')));
  console.log('PASS Transcript & Audio desk: comparison, colored CEFR terms, library filters/sort, private queues/checklists, sticky audio/blind mode, direct analysis/upload retry, legacy data and desktop/375/320px.');
} finally {
  await browser.close();
  await Promise.all([new Promise(resolve => server.close(resolve)), new Promise(resolve => adminServer.close(resolve))]);
  app.db.close(); admin.db.close(); fs.rmSync(dir, { recursive: true, force: true });
}
