import fs from 'node:fs';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createApp } from '../server.js';

fs.mkdirSync('.generated', { recursive: true });
const dir = fs.mkdtempSync('.generated/vocabulary-browser-');
const { app, db } = createApp({ database: `${dir}/study.sqlite`, dir: `${dir}/content` });
const server = app.listen(0, '127.0.0.1');
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' });
const errors = [], calls = [];
try {
  const origin = `http://127.0.0.1:${server.address().port}`;
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.clock.setFixedTime(new Date('2026-12-28T10:00:00+07:00'));
  page.setDefaultTimeout(10000);
  page.on('pageerror', error => errors.push(error.message));
  page.on('request', req => { if (/generativelanguage|\/api\/(?:analysis|speech)\//i.test(req.url())) calls.push(req.url()); });
  const open = async (hash, tab = page) => {
    await tab.goto(`${origin}/${hash}`);
    // A hash-only navigation does not reload the store after fixture API writes.
    await tab.reload({ waitUntil: 'networkidle' });
    await tab.waitForSelector('#navigation a');
  };
  const saved = (tab = page) => tab.waitForFunction(() => document.querySelector('#save').textContent === 'Đã lưu');
  const progress = async () => (await page.request.post(`${origin}/api/study/progress`, { data: {} })).json();
  const change = async (key, value) => {
    const snapshot = await progress();
    const response = await page.request.post(`${origin}/api/study/sync`, { data: {
      key, value, scope: snapshot.scope, baseRevision: snapshot.rows.find(row => row.key === key)?.revision || 0,
      mutationId: crypto.randomUUID()
    } });
    assert.equal(response.status(), 200, await response.text());
  };
  const seed = (await (await page.request.get(`${origin}/api/vocabulary`)).json())[0];
  await open('#english/vocabulary');
  await page.waitForSelector('#delete-review-card');
  const originalTerm = await page.innerText('.recall-prompt h3');
  let accept = false, confirmation = '';
  page.on('dialog', async dialog => {
    confirmation = dialog.message();
    await (accept ? dialog.accept() : dialog.dismiss());
  });
  await page.click('#delete-review-card');
  assert.equal((await progress()).rows.filter(r => r.key.startsWith('archive:')).length, 0);
  accept = true;
  await page.click('#delete-review-card');
  await saved();
  const deleted = (await progress()).rows.find(r => r.key.startsWith('archive:'));
  assert.ok(deleted);
  assert.ok(!await page.locator('.recall-prompt h3').innerText().then(text => text === originalTerm));
  const other = await browser.newPage();
  other.setDefaultTimeout(10000);
  await open('#english/vocabulary?deck=trash', other);
  await other.waitForSelector('[data-restore]');
  assert.equal(await other.locator('.word-entry').count(), 1);
  await other.click('[data-restore]');
  await saved(other);
  assert.equal((await progress()).rows.find(r => r.key === deleted.key).value, null);
  await page.click('#save');
  await saved();
  // Edit the build-time card's title; its review ID must not become the bookmark UUID.
  await change(`review:${seed.id}`, [[Date.now() - 100000, 3]]);
  await open('#english/vocabulary?deck=all');
  await page.fill('#word-search', seed.word.term);
  const entry = page.locator('.word-entry').filter({ has: page.locator('h2', { hasText: seed.word.term }) }).first();
  await entry.locator('[data-edit]').click();
  await page.fill('[name=term]', 'my football nickname');
  await page.fill('[name=plain]', 'The name my friends use for me.');
  await page.selectOption('[name=level]', 'A1');
  await page.selectOption('[name=pos]', 'noun phrase');
  await page.fill('[name=example]', 'My football nickname / is Ace.');
  await page.click('#modal .primary');
  await saved();
  const edited = (await progress()).rows.find(r => r.key.startsWith('word:') && r.value?.cardId === seed.id);
  assert.equal(edited.value.term, 'my football nickname');
  assert.equal(edited.value.level, 'A1');
  await page.fill('#word-search', 'my football nickname');
  await page.selectOption('#word-level', 'A1');
  assert.equal(await page.locator('.word-entry').count(), 1);
  await page.reload();
  await page.waitForSelector('.word-entry');
  assert.equal(await page.inputValue('#word-level'), 'A1');
  assert.equal(await page.inputValue('#word-search'), 'my football nickname');
  assert.equal(await page.locator('.word-entry h2').innerText(), 'my football nickname');
  // Free review must use exactly the visible search results, and its return
  // link/reload must preserve the query as well as CEFR/category filters.
  const reviewsBeforeFree = (await progress()).rows.filter(r => r.key.startsWith('review:'));
  await page.locator('.word-entry').getByText('Ôn tự do', { exact: true }).click();
  await page.waitForSelector('#reveal-card');
  assert.equal(await page.innerText('#recall-count'), 'Thẻ · 1/1');
  await page.click('#reveal-card');
  await page.click('#next-free');
  assert.equal(await page.innerText('#recall-count'), 'Thẻ · 1/1');
  await page.reload();
  await page.waitForSelector('#reveal-card');
  assert.equal(await page.innerText('#recall-count'), 'Thẻ · 1/1');
  await page.getByText('Về kho thẻ', { exact: true }).click();
  await page.waitForSelector('#word-search');
  assert.equal(await page.inputValue('#word-search'), 'my football nickname');
  assert.equal(await page.inputValue('#word-level'), 'A1');
  assert.deepEqual((await progress()).rows.filter(r => r.key.startsWith('review:')), reviewsBeforeFree);
  await page.fill('#word-search', '');
  assert.equal(new URLSearchParams(new URL(page.url()).hash.split('?')[1]).has('q'), false);
  // An exact alias is one visible item; deleting it also tombstones the seed.
  const alias = crypto.randomUUID();
  const { cardId: ignored, ...sameWord } = edited.value;
  await change(`word:personal:${alias}`, sameWord);
  const before = (await progress()).rows.filter(r => r.key.startsWith('review:'));
  await open('#english/vocabulary?deck=all');
  await page.fill('#word-search', 'my football nickname');
  assert.equal(await page.locator('.word-entry').count(), 1);
  await page.click('[data-remove]');
  assert.match(confirmation, /2 bản giống hệt/);
  await saved();
  let rows = (await progress()).rows;
  assert.ok(rows.find(r => r.key === `archive:${seed.id}`).value);
  assert.ok(rows.find(r => r.key === `archive:${alias}`).value);
  assert.deepEqual(rows.filter(r => r.key.startsWith('review:')), before);
  await page.reload();
  await page.waitForSelector('.word-grid');
  await page.fill('#word-search', 'my football nickname');
  assert.equal(await page.locator('.word-entry').count(), 0);
  await open('#english/vocabulary?deck=trash');
  await page.waitForSelector('[data-restore]');
  for (const width of [375, 320]) {
    await page.setViewportSize({ width, height: 840 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `overflow at ${width}`);
  }
  await page.locator('[data-restore]').first().click();
  await saved();
  assert.deepEqual((await progress()).rows.filter(r => r.key.startsWith('review:')), before);
  // Manual sentence frames do not have to literally occur in their example.
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.click('#add-card');
  await page.fill('[name=term]', 'If + present simple, + will + verb');
  await page.selectOption('[name=kind]', 'structure');
  await page.fill('[name=meaningVi]', 'Nêu kết quả có thể xảy ra nếu điều kiện được đáp ứng.');
  await page.fill('[name=plain]', 'Say what may happen if a condition is met.');
  await page.selectOption('[name=level]', 'A2');
  await page.fill('[name=example]', 'If it rains, / we will play / at home.');
  await page.click('.word-more summary');
  await page.fill('[name=pattern]', 'If + S + V, S + will + V');
  await page.click('#modal .primary');
  await page.waitForSelector('.word-entry');
  await saved();
  await page.fill('#word-search', 'If + present simple, + will + verb');
  await page.selectOption('#word-kind', 'structure');
  await page.selectOption('#word-level', 'A2');
  assert.equal(await page.locator('.word-entry').count(), 1);
  assert.match(await page.innerText('.word-entry .card-kind'), /Cấu trúc câu/);
  const personalFrame = (await progress()).rows.find(r => r.key.startsWith('word:') && r.value?.kind === 'structure');
  await page.locator('.word-entry').getByText('Ôn tự do', { exact: true }).click();
  await page.waitForSelector('#delete-review-card');
  await page.context().setOffline(true);
  await page.click('#delete-review-card');
  assert.ok(await page.evaluate(() => Object.keys(localStorage).some(key => key.includes(':archive:'))));
  await page.context().setOffline(false);
  await saved();
  assert.ok((await progress()).rows.find(r => r.key === `archive:${personalFrame.key.split(':')[2]}`).value);
  assert.equal(await page.locator('#reveal-card').count(), 0);
  assert.deepEqual((await progress()).rows.filter(r => r.key.startsWith('review:')), before);
  // The standard account backup includes both tombstones and the untouched review log.
  await page.click('#profile');
  const download = page.waitForEvent('download');
  await page.click('#backup');
  const file = await download;
  const backup = JSON.parse(fs.readFileSync(await file.path(), 'utf8'));
  assert.ok(backup.progress.some(r => r.key.startsWith('archive:') && r.value));
  assert.deepEqual(backup.progress.filter(r => r.key.startsWith('review:')), before);
  // Searching unaccented Vietnamese works; URL-backed queries remain text,
  // even when they contain quotes, ampersands, fragments or HTML characters.
  await open('#english/vocabulary?deck=all&q=tranh');
  await page.waitForSelector('#word-search');
  assert.ok(await page.locator('.word-entry').count() > 0);
  const literalQuery = '"><img src=x onerror=alert(1)> & # học';
  await page.fill('#word-search', literalQuery);
  await page.selectOption('#word-kind', 'vocab');
  await page.reload();
  await page.waitForSelector('#word-search');
  assert.equal(await page.inputValue('#word-search'), literalQuery);
  assert.equal(await page.inputValue('#word-kind'), 'vocab');
  assert.equal(await page.locator('.word-library img').count(), 0);
  assert.equal(await page.locator('.word-entry').count(), 0);
  assert.deepEqual(calls, []);
  assert.deepEqual(errors, []);
  console.log('PASS vocabulary port: seed/personal delete, cancel, cross-device restore, stable IDs, aliases, CEFR/kind, persistent safe search, filtered free review, backup, 320px, no AI.');
} finally {
  await browser.close();
  await new Promise(resolve => server.close(resolve));
  db.close();
}
