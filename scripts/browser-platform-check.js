import fs from 'node:fs';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { createApp } from '../server.js';
import { grammarCards } from '../public/js/practice-data.js';
import { mockTranscriptGemini } from './fixtures/gemini-transcript.js';

fs.mkdirSync('.generated', { recursive: true });
const dir = fs.mkdtempSync('.generated/platform-browser-');
let speechCalls = 0;
const common = { database: `${dir}/study.sqlite`, audioDir: `${dir}/audio` };
const learner = createApp({ ...common, dir: `${dir}/learner`, ...mockTranscriptGemini,
  speechEnv: { AZURE_SPEECH_KEY: 'test-only-not-a-secret', AZURE_SPEECH_REGION: 'southeastasia' },
  sendSpeech: async (url, init) => {
    speechCalls++;
    assert.match(url, /^https:\/\/southeastasia\.(stt|tts)\.speech\.microsoft\.com\//);
    if (url.includes('.tts.')) return new Response('mock tts', { headers: { 'Content-Type': 'audio/mpeg' } });
    assert.ok(init.body.byteLength > 44);
    return Response.json({ NBest: [{ Display: 'I play football after school.', PronunciationAssessment: {
      PronScore: 81, AccuracyScore: 82, FluencyScore: 77, CompletenessScore: 100, ProsodyScore: 75
    }, Words: [{ Word: 'school', PronunciationAssessment: { AccuracyScore: 70, ErrorType: 'Mispronunciation' },
      Phonemes: [{ Phoneme: 's', PronunciationAssessment: { AccuracyScore: 60 } }] }] }] });
  }
});
const viewer = createApp({ ...common, dir: `${dir}/admin`, admin: true, speechEnv: {} });
const server = learner.app.listen(0, '127.0.0.1'), admin = viewer.app.listen(0, '127.0.0.1');
const browser = await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome',
  args: ['--use-fake-device-for-media-stream', '--use-fake-ui-for-media-stream'] });
const errors = [];
// Silent PCM is only a binary transport fixture, not music or a generated voice.
const silence = Buffer.alloc(64044);
silence.write('RIFF'); silence.writeUInt32LE(silence.length - 8, 4); silence.write('WAVE', 8); silence.write('fmt ', 12);
silence.writeUInt32LE(16, 16); silence.writeUInt16LE(1, 20); silence.writeUInt16LE(1, 22);
silence.writeUInt32LE(16000, 24); silence.writeUInt32LE(32000, 28); silence.writeUInt16LE(2, 32);
silence.writeUInt16LE(16, 34); silence.write('data', 36); silence.writeUInt32LE(silence.length - 44, 40);
try {
  const origin = `http://127.0.0.1:${server.address().port}`;
  const adminOrigin = `http://127.0.0.1:${admin.address().port}`;
  const page = await browser.newPage({ viewport: { width: 1366, height: 850 } });
  page.setDefaultTimeout(10000);
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
  const outside = [];
  page.on('request', req => { if (!req.url().startsWith(origin) && !req.url().startsWith('blob:')) outside.push(req.url()); });
  await page.addInitScript(() => {
    speechSynthesis.speak = () => {};
    speechSynthesis.cancel = () => {};
    window.testStreams = [];
    const get = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
    navigator.mediaDevices.getUserMedia = async options => { const stream = await get(options); window.testStreams.push(stream); return stream; };
  });
  const saved = () => page.waitForFunction(() => document.querySelector('#save').textContent === 'Đã lưu');
  const open = async hash => { await page.goto(origin + '/' + hash); await page.waitForSelector('#navigation a'); };
  const noOverflow = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), page.url());
  await open('#today');
  assert.equal(await page.locator('.tool-cards a').count(), 3);
  await page.click('.tool-cards a[href="#english/practice"]');
  await page.waitForSelector('#workout-body');
  await noOverflow();
  await page.click('#workout-done');
  assert.equal(await page.getAttribute('#workout-done', 'aria-pressed'), 'true');
  await page.click('.workout-steps a[href$="step=2"]');
  await page.fill('[data-rewrite="who"]', 'PRIVATE rewrite from the learner');
  await saved();
  await page.reload();
  assert.equal(await page.inputValue('[data-rewrite="who"]'), 'PRIVATE rewrite from the learner');
  await page.click('.workout-steps a[href$="step=1"]');
  await page.waitForSelector('#sprint-count');
  await page.clock.install();
  await page.click('#sprint-count');
  await page.clock.fastForward(3100);
  assert.equal(await page.getAttribute('#sprint-answer', 'open'), '');
  await page.click('[data-speed="fast"]');
  await saved();
  await page.reload();
  await page.waitForSelector('#sprint-count');
  assert.match(await page.innerText('#workout-body'), /Phản xạ tự do · 2\//);
  await page.click('.workout-steps a[href$="step=3"]');
  await page.fill('#workout-speech', 'PRIVATE speaking draft. I play with my friends.');
  await page.click('[data-record]');
  await page.waitForSelector('[data-record-status]:has-text("Đang ghi")');
  assert.ok(await page.evaluate(() => testStreams.some(s => s.getTracks().some(t => t.readyState === 'live'))));
  await page.click('.workout-steps a[href$="step=4"]');
  await page.waitForSelector('#workout-notes');
  assert.ok(await page.evaluate(() => testStreams.every(s => s.getTracks().every(t => t.readyState === 'ended'))));
  await page.fill('#workout-notes', 'PRIVATE daily error → corrected example.');
  await saved();
  await page.reload();
  assert.equal(await page.inputValue('#workout-notes'), 'PRIVATE daily error → corrected example.');
  await page.click('#focus-open');
  await page.selectOption('#focus-mode', 'short');
  assert.equal(await page.innerText('#focus-time'), '05:00');
  await page.click('#focus-run');
  await page.click('#modal form .text-link');
  await saved();
  await page.reload();
  await page.waitForSelector('#focus-open[data-mode="short"]');
  assert.equal(await page.getAttribute('#focus-open', 'data-mode'), 'short');
  assert.match(await page.getAttribute('#focus-open', 'aria-label'), /Nghỉ/);
  await page.click('#focus-open');
  await page.click('#focus-reset');
  await page.click('#modal form .text-link');

  await open('#english/vocabulary?deck=grammar');
  await page.waitForSelector('.word-entry');
  assert.equal(await page.locator('.word-entry').count(),
    learner.manifest.vocabulary.filter(c => ['grammar','structure'].includes(c.word.kind)).length + grammarCards.length);
  await page.locator('.word-entry').first().getByText('Ôn tự do', { exact: true }).click();
  await page.waitForSelector('#reveal-card');
  await page.click('#reveal-card');
  assert.ok((await page.innerText('.recall-explanation')).includes(
    learner.manifest.vocabulary.find(c => c.word.kind === 'grammar').word.meaningVi));
  await page.click('a:text("Về kho thẻ")');
  await page.click('#add-card');
  await page.fill('[name=term]', 'because');
  await page.selectOption('[name=kind]', 'grammar');
  await page.fill('[name=meaningVi]', 'Nối một mệnh đề chỉ lý do.');
  await page.fill('[name=example]', 'I stay home because it is raining.');
  await page.click('#modal .primary');
  await saved();
  await page.reload();
  await page.waitForSelector('.word-entry');
  assert.match(await page.innerText('.word-entry'), /because/);
  assert.equal(await page.locator('.word-entry .card-kind:text("Ngữ pháp")').count(), 1);

  await page.route('**/api/speech/status', route => route.fulfill({ json: { configured: false, audioStorage: true } }));
  await open('#english/pronunciation');
  await page.waitForSelector('#pron-service:has-text("Chưa cấu hình Azure")');
  await page.screenshot({ path: '.generated/platform-pronunciation-desktop.png' });
  assert.equal(await page.isDisabled('#pron-assess'), true);
  assert.equal(await page.isDisabled('#pron-azure'), true);
  assert.equal(speechCalls, 0);
  await page.evaluate(() => {
    navigator.mediaDevices.getUserMedia = async () => { throw new DOMException('Denied', 'NotAllowedError'); };
  });
  await page.click('[data-record]');
  await page.waitForSelector('[data-record-status]:has-text("Chưa có quyền micro")');
  await page.unroute('**/api/speech/status');
  await page.reload();
  await page.waitForSelector('#pron-service:has-text("Azure đã được cấu hình")');
  await page.fill('#pron-text', 'I play football after school.');
  await page.click('[data-record]');
  await page.waitForSelector('[data-record-status]:has-text("Đang ghi")');
  // Wait for real fake-device audio packets, not a mocked pronunciation score.
  await page.waitForFunction(() => testStreams.some(s => s.active));
  await page.clock.fastForward(1000);
  await page.click('[data-record]');
  await page.waitForSelector('[data-record-status]:has-text("Đã ghi")');
  assert.equal(await page.isDisabled('#pron-assess'), true);
  assert.equal(speechCalls, 0);
  await page.check('#pron-consent');
  await page.click('#pron-assess');
  await page.waitForSelector('#pron-result:has-text("Kết quả tham khảo")');
  assert.equal(speechCalls, 1);
  assert.match(await page.innerText('.pron-scores'), /81/);
  await saved();
  await page.reload();
  assert.match(await page.innerText('#pron-history'), /81\/100/);

  await open('#english/audio');
  await page.waitForSelector('#audio-upload');
  const upload = async title => {
    await page.fill('#audio-upload [name=title]', title);
    await page.setInputFiles('#audio-upload [name=file]', { name: 'transport-fixture.wav', mimeType: 'audio/wav', buffer: silence });
    await page.check('#audio-upload input[type=checkbox]');
    await page.click('#audio-upload .primary');
    await page.waitForSelector('#audio-status:has-text("Đã lưu trong kho riêng")');
    await page.waitForFunction(() => document.querySelector('#audio-upload button').disabled === false);
  };
  await upload('Private audio one');
  await upload('Private audio two');
  const files = await (await page.request.get(origin + '/api/audio')).json();
  assert.equal(files.items.length, 2);
  const first = files.items[0].id;
  const range = await page.request.get(`${origin}/api/audio/${first}`, { headers: { Range: 'bytes=0-3' } });
  assert.equal(range.status(), 206);
  assert.equal((await range.body()).toString(), 'RIFF');
  await page.waitForFunction(() => Number.isFinite(document.querySelector('#audio-player audio').duration));
  await page.locator('#audio-player audio').evaluate(a => { a.currentTime = .3; });
  await page.click('[data-ab]');
  await page.locator('#audio-player audio').evaluate(a => { a.currentTime = 1; });
  await page.click('[data-ab]');
  assert.equal(await page.getAttribute('[data-ab]', 'aria-pressed'), 'true');
  await page.locator('#audio-player audio').evaluate(a => { a.currentTime = 1.5; a.dispatchEvent(new Event('timeupdate')); });
  assert.ok((await page.locator('#audio-player audio').evaluate(a => a.currentTime)) < .6);
  await page.selectOption('[data-speed]', '1.25');
  assert.equal(await page.locator('#audio-player audio').evaluate(a => a.playbackRate), 1.25);
  await page.click('[data-ab]');
  await page.selectOption('[data-track]', files.items[0].id);
  await page.click('[data-playlist]');
  await page.locator('#audio-player audio').dispatchEvent('ended');
  assert.equal(await page.inputValue('[data-track]'), files.items[1].id);
  await page.click('#navigation a[href="#english"]');
  await page.click('.tabs a[href="#english/transcript"]');
  await page.click('#lesson-sample');
  page.once('dialog', dialog => dialog.accept());
  await page.click('#transcript-gemini');
  await page.waitForFunction(() => location.hash.includes('?id='));
  await page.waitForSelector(`#transcript-attachment option[value="${first}"]`, { state: 'attached' });
  await page.fill('#transcript-title', 'My private transcript');
  await page.selectOption('#transcript-category', 'exam');
  await page.fill('#transcript-code', 'Story 1');
  await page.fill('#retell-draft', 'PRIVATE retelling. My controller needs power.');
  await page.check('[data-transcript-step="0"]');
  await page.selectOption('#transcript-attachment', first);
  await page.click('[data-blind]');
  assert.equal(await page.isVisible('#lesson-results'), false);
  assert.equal(await page.isVisible('.lesson-input'), false);
  await page.click('[data-blind]');
  assert.equal(await page.isVisible('#lesson-results'), true);
  await saved();
  await page.reload();
  await page.waitForSelector(`#transcript-attachment option[value="${first}"]`, { state: 'attached' });
  assert.equal(await page.inputValue('#transcript-title'), 'My private transcript');
  assert.equal(await page.inputValue('#retell-draft'), 'PRIVATE retelling. My controller needs power.');
  assert.equal(await page.isChecked('[data-transcript-step="0"]'), true);
  assert.equal(await page.inputValue('#transcript-attachment'), first);
  await page.selectOption('#lesson-category-filter', 'other');
  assert.equal(await page.locator('.history-row').count(), 0);
  await page.selectOption('#lesson-category-filter', 'exam');
  assert.equal(await page.locator('.history-row').count(), 1);
  await noOverflow();
  await page.setViewportSize({ width: 375, height: 812 });
  await noOverflow();
  await page.screenshot({ path: '.generated/platform-transcript-mobile.png' });
  for (const hash of ['#english/practice?step=2', '#english/pronunciation', '#english/audio', '#english/vocabulary?deck=grammar', '#english/listening?source=schedule']) {
    await open(hash);
    await page.waitForSelector('.tabs .current');
    await noOverflow();
    if (hash === '#english/practice?step=2') await page.screenshot({ path: '.generated/platform-practice-mobile.png' });
  }
  await page.waitForSelector('#listen-plan-start');
  await page.selectOption('#listen-plan-start', '4');
  assert.equal(await page.locator('[data-plan]').count(), 6);
  await page.check('[data-plan="4"]');
  await saved();
  await page.reload();
  assert.ok(await page.isChecked('[data-plan="4"]'));
  await page.click('#plan-next');
  assert.equal(await page.inputValue('#listen-plan-start'), '6');
  assert.equal(await page.locator('[data-plan]:checked').count(), 0);
  await saved();
  await page.click('#header-streak');
  await page.waitForSelector('#progress-popover:not([hidden])');
  await page.waitForSelector('#export');
  const [download] = await Promise.all([page.waitForEvent('download'), page.click('#export')]);
  const exported = JSON.parse(fs.readFileSync(await download.path(), 'utf8'));
  assert.ok(exported.progress.some(r => r.key.startsWith('workout:') && r.value === 'PRIVATE daily error → corrected example.'));
  assert.ok(exported.progress.some(r => r.key.startsWith('transcript-meta:') && r.value?.audio === first));
  assert.ok(exported.progress.some(r => r.key.startsWith('pron:') && r.value.overall === 81));
  assert.ok(!Object.hasOwn(exported, 'audio'));
  assert.equal(speechCalls, 1);
  assert.deepEqual(outside, []);
  const reportPage = await browser.newPage({ viewport: { width: 375, height: 812 } });
  await reportPage.goto(adminOrigin + '/#admin');
  await reportPage.waitForSelector('.admin-overview');
  assert.doesNotMatch(await reportPage.innerText('#admin-report'), /PRIVATE|My private transcript/);
  assert.equal((await reportPage.request.get(`${adminOrigin}/api/audio/${first}`)).status(), 404);
  assert.equal((await (await reportPage.request.get(adminOrigin + '/api/audio')).json()).items.length, 0);

  // A separate, controlled Vietnam day verifies the 9:59 -> 10:00 boundary live,
  // without changing a real learner database or letting a timer award study time.
  const streakPage = await browser.newPage({ viewport: { width: 375, height: 812 } });
  streakPage.setDefaultTimeout(8000);
  streakPage.on('pageerror', e => errors.push(e.message));
  const seedTime = (date, seconds) => {
    const spans = [];
    for (let at = 0; at < seconds; at += 90) spans.push([at, Math.min(seconds, at + 90), 'math']);
    learner.db.prepare('INSERT INTO learning_progress VALUES (?,?,?,1,?,?)').run(
      'local', `active:${date}:${crypto.randomUUID()}`, JSON.stringify(spans), crypto.randomUUID(), Date.now());
  };
  seedTime('2026-12-13', 600);
  seedTime('2026-12-14', 599);
  await streakPage.clock.install({ time: new Date('2026-12-14T10:00:00+07:00') });
  const math = learner.manifest.docs.find(d => d.subject === 'math' && d.week === 1 && d.kind === 'knowledge');
  await streakPage.goto(`${origin}/#read/${math.id}`);
  await streakPage.waitForSelector('#draft');
  await streakPage.click('#header-streak');
  await streakPage.waitForSelector('#progress-popover:not([hidden])');
  assert.equal(await streakPage.innerText('#header-streak strong'), '1');
  assert.match(await streakPage.innerText('#progress-popover'), /1 ngày liên tiếp/);
  assert.match(await streakPage.innerText('#progress-popover'), /9\/10 phút/);
  assert.match(await streakPage.innerText('#progress-popover'), /Còn 1 giây/);
  assert.ok(await streakPage.locator('#progress-popover').evaluate(e => e.getBoundingClientRect().top >= 0 && e.getBoundingClientRect().bottom <= innerHeight));
  await streakPage.clock.fastForward(3600000);
  assert.equal(await streakPage.getAttribute('#progress-popover .streak-banner progress', 'value'), '599');
  await streakPage.click('[data-close-progress]');
  await streakPage.click('#draft');
  await streakPage.clock.fastForward(1000);
  const thresholdWrite = streakPage.waitForResponse(response =>
    response.url().endsWith('/api/study/sync') &&
    response.request().postDataJSON()?.key?.startsWith('active:2026-12-14:'));
  await streakPage.keyboard.type('x');
  assert.equal((await thresholdWrite).status(), 200); // No thirty-second clock advance.
  await streakPage.waitForSelector('#header-streak.earned');
  await streakPage.click('#header-streak');
  await streakPage.waitForSelector('#progress-popover:not([hidden])');
  const { studyDays } = await import('../public/js/study-time.js');
  const persistedTime = learner.db.prepare("SELECT item, content FROM learning_progress WHERE owner=? AND item GLOB 'active:*'").all('local');
  assert.equal(studyDays({ entries: () => persistedTime.map(row => ({ key: row.item, value: JSON.parse(row.content) })) })
    .get('2026-12-14').total, 600);
  assert.equal(await streakPage.getAttribute('#progress-popover .streak-banner progress', 'value'), '600');
  assert.match(await streakPage.innerText('#progress-popover'), /2 ngày liên tiếp/);
  assert.match(await streakPage.innerText('#progress-popover'), /Đã đủ 10 phút hôm nay/);
  assert.equal(await streakPage.innerText('#header-streak strong'), '2');
  const restoredStreak = await browser.newPage();
  restoredStreak.on('pageerror', e => errors.push(e.message));
  await restoredStreak.clock.install({ time: new Date('2026-12-14T11:00:01+07:00') });
  await restoredStreak.goto(`${origin}/#today`);
  await restoredStreak.click('#header-streak');
  await restoredStreak.waitForSelector('#progress-popover .earned');
  assert.equal(await restoredStreak.innerText('#header-streak strong'), '2');
  assert.equal(await restoredStreak.getAttribute('#progress-popover .streak-banner progress', 'value'), '600');
  await restoredStreak.close();
  await streakPage.goto(`${origin}/#today`);
  await streakPage.waitForSelector('.days .now.studied');
  assert.equal(await streakPage.locator('#main .days .now.studied .icon').count(), 1);
  assert.match(await streakPage.innerText('.time-goal'), /\/ 60 phút/);
  await streakPage.clock.setSystemTime(new Date('2026-12-15T00:00:01+07:00'));
  await streakPage.evaluate(() => window.dispatchEvent(new Event('focus')));
  await streakPage.waitForFunction(() => document.querySelector('#header-streak').getAttribute('aria-label').includes('0/10 phút'));
  await streakPage.click('#header-streak');
  await streakPage.waitForSelector('#progress-popover:not([hidden])');
  assert.match(await streakPage.innerText('#progress-popover'), /2 ngày liên tiếp/);
  await streakPage.clock.setSystemTime(new Date('2026-12-16T00:00:01+07:00'));
  await streakPage.evaluate(() => window.dispatchEvent(new Event('focus')));
  await streakPage.waitForFunction(() => document.querySelector('#header-streak strong').textContent==='0');
  await streakPage.setViewportSize({ width: 1366, height: 850 });
  assert.ok(await streakPage.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  await streakPage.goto(`${origin}/#admin`);
  await streakPage.waitForSelector('h1:text("Không có quyền xem")');
  assert.equal(await streakPage.isVisible('#progress-popover'), false);
  assert.equal(await streakPage.isVisible('#header-streak'), false);

  await page.goto(origin + '/#today');
  await page.waitForSelector('.hero');
  for (const tab of [page, reportPage]) {
    for (const width of [320, 375, 480, 550, 801, 820, 1024, 1200, 1201, 1280, 1366]) {
      await tab.setViewportSize({ width, height: 850 });
      const layout = await tab.evaluate(() => {
        const head = document.querySelector('.top').getBoundingClientRect();
        const timer = document.querySelector('#focus-open').getBoundingClientRect();
        const controls = [...document.querySelectorAll('.header-tools > *')].map(e => e.getBoundingClientRect()).filter(r => r.width);
        return {
          overflow: document.documentElement.scrollWidth > innerWidth,
          timerInside: timer.top >= head.top && timer.bottom <= head.bottom && timer.right <= innerWidth,
          overlap: controls.some((r, i) => i && controls[i - 1].right > r.left + 1),
          floating: getComputedStyle(document.querySelector('#focus-open')).position === 'fixed'
        };
      });
      assert.deepEqual(layout, { overflow: false, timerInside: true, overlap: false, floating: false }, `${tab.url()} · ${width}px`);
      if (tab === page && [375, 1366].includes(width)) await tab.screenshot({ path: `.generated/header-tools-${width}.png` });
    }
  }
  // Isolated contexts emulate two devices: no shared cookies or localStorage.
  // This browser server uses temporary SQLite; worker-check verifies the same
  // endpoints against the actual Worker and its temporary D1 binding.
  const deviceOne = await browser.newContext(), deviceTwo = await browser.newContext();
  try {
    const firstDevice = await deviceOne.newPage(), secondDevice = await deviceTwo.newPage();
    for (const device of [firstDevice, secondDevice]) {
      device.setDefaultTimeout(10000);
      device.on('pageerror', e => errors.push(e.message));
      await device.clock.install({ time: new Date('2026-12-20T10:00:00+07:00') });
    }
    const progressURL = origin + '/api/study/progress';
    const { scope } = await (await firstDevice.request.post(progressURL, { data: {} })).json();
    const activeKey = `active:2026-12-20:${crypto.randomUUID()}`;
    assert.equal((await firstDevice.request.post(origin + '/api/study/sync', { data: {
      scope, key: activeKey, baseRevision: 0, mutationId: crypto.randomUUID(),
      value: Array.from({ length: 10 }, (_, i) => [i * 60, (i + 1) * 60, 'math'])
    } })).status(), 200);
    const readerURL = `${origin}/#read/${math.id}`;
    const savedOn = device => device.waitForFunction(() => document.querySelector('#save').textContent === 'Đã lưu');
    const settle = async device => { await device.clock.runFor(500); await savedOn(device); };
    await firstDevice.goto(readerURL);
    await firstDevice.waitForSelector('#draft');
    await firstDevice.fill('#draft', 'PRIVATE draft saved by device one');
    await firstDevice.click('#focus-open');
    await firstDevice.selectOption('#focus-mode', 'focus');
    await firstDevice.selectOption('#focus-length', '15');
    await firstDevice.selectOption('#focus-subject', 'math');
    await firstDevice.click('#modal form .text-link');
    await settle(firstDevice);
    assert.equal((await deviceTwo.storageState()).origins.length, 0);
    await secondDevice.goto(readerURL);
  await secondDevice.waitForSelector('#draft');
    assert.equal(await secondDevice.inputValue('#draft'), 'PRIVATE draft saved by device one');
    assert.equal(await secondDevice.innerText('#focus-open strong'), '15:00');
    assert.equal(await secondDevice.innerText('#header-streak strong'), '1');
    await secondDevice.click('#header-streak');
    await secondDevice.waitForSelector('#progress-popover:not([hidden])');
    assert.match(await secondDevice.innerText('#progress-popover'), /Đã đủ 10 phút hôm nay/);
    await settle(secondDevice);

    // A failed save stays queued only on its device, then reaches the server
    // after reconnecting. The second device pulls it using the sync button.
    await deviceOne.setOffline(true);
    await firstDevice.fill('#draft', 'PRIVATE queued while offline');
    await firstDevice.clock.runFor(500);
    await firstDevice.waitForFunction(() => document.querySelector('#save').textContent === 'Cần thử lại');
    const beforeReconnect = await (await secondDevice.request.post(progressURL, { data: {} })).json();
    assert.equal(beforeReconnect.rows.find(r => r.key === `draft:${math.id}:main`).value, 'PRIVATE draft saved by device one');
    await deviceOne.setOffline(false);
    await savedOn(firstDevice);
    await secondDevice.click('#save');
    await secondDevice.waitForFunction(() => document.querySelector('#draft')?.value === 'PRIVATE queued while offline');
    await settle(secondDevice);

    // Removing a synchronized device cache must not remove server progress.
    await secondDevice.evaluate(() => localStorage.clear());
    await secondDevice.reload();
    await secondDevice.waitForSelector('#draft');
    assert.equal(await secondDevice.inputValue('#draft'), 'PRIVATE queued while offline');
    assert.equal(await secondDevice.innerText('#focus-open strong'), '15:00');
    assert.equal(await secondDevice.innerText('#header-streak strong'), '1');
  } finally {
    await deviceOne.close(); await deviceTwo.close();
  }
  // A transcript that previously needed three parts must now open whole,
  // including an existing saved cursor pointing to the former third part.
  const toeicText = fs.readFileSync('test/fixtures/toeic-dialogue.txt', 'utf8').trim();
  const toeicId = crypto.randomUUID(), toeicKey = `transcript:${toeicId}`;
  const progressSnapshot = await (await page.request.post(origin + '/api/study/progress', { data: {} })).json();
  const originalTranscript = { text: toeicText, source: '', part: 2 };
  assert.equal((await page.request.post(origin + '/api/study/sync', { data: {
    key: toeicKey, value: originalTranscript, scope: progressSnapshot.scope,
    baseRevision: 0, mutationId: crypto.randomUUID()
  } })).status(), 200);
  const toeicPage = await browser.newPage({ viewport: { width: 375, height: 812 } });
  toeicPage.setDefaultTimeout(10000);
  toeicPage.on('pageerror', e => errors.push(e.message));
  await toeicPage.goto(`${origin}/#english/transcript?id=${toeicId}`);
  await toeicPage.waitForSelector('.lesson-part');
  assert.equal(await toeicPage.innerText('.lesson-part h2'), 'Phần 1/1');
  assert.equal(await toeicPage.isDisabled('#part-back'), true);
  assert.equal(await toeicPage.isDisabled('#part-next'), true);
  assert.equal(await toeicPage.inputValue('#lesson-input'), toeicText);
  assert.equal((await toeicPage.locator('.line-original [data-line]').allTextContents()).join(' '), toeicText.replace(/\s+/g, ' '));
  assert.match(await toeicPage.innerText(`#lesson-saved a[href$="${toeicId}"] small`), /Phần 1$/);
  await toeicPage.reload();
  await toeicPage.waitForSelector('.lesson-part');
  assert.equal(await toeicPage.innerText('.lesson-part h2'), 'Phần 1/1');
  await toeicPage.goto(`${origin}/#english/transcript`);
  await toeicPage.waitForSelector('#lesson-input');
  await toeicPage.fill('#lesson-input', toeicText);
  assert.match(await toeicPage.innerText('#lesson-count'), /· 1 phần$/);
   toeicPage.once('dialog', dialog => dialog.accept());
   await toeicPage.click('#transcript-gemini');
  await toeicPage.waitForSelector('.lesson-part');
  assert.equal(await toeicPage.innerText('.lesson-part h2'), 'Phần 1/1');
  const afterOpening = await (await toeicPage.request.post(origin + '/api/study/progress', { data: {} })).json();
  assert.deepEqual(afterOpening.rows.find(row => row.key === toeicKey).value, originalTranscript);
  await toeicPage.screenshot({ path: '.generated/toeic-transcript-375.png' });
  assert.ok(await toeicPage.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
  const selectPhrase = async (term, reverse = false, tab = toeicPage) => {
    const line = tab.locator('.line-original [data-line]').filter({ hasText: 'I just came by' });
    await line.evaluate(element => window.scrollTo({ top: scrollY + element.getBoundingClientRect().top - 260, behavior: 'instant' }));
    return line.evaluate((element, { term, reverse }) => {
      const start = element.textContent.indexOf(term);
      if (start < 0) throw Error('Selection fixture not found');
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      const nodes = [];
      let offset = 0;
      while (walker.nextNode()) {
        nodes.push({ node: walker.currentNode, start: offset });
        offset += walker.currentNode.length;
      }
      const point = at => {
        const entry = nodes.find(entry => entry.start + entry.node.length >= at);
        return [entry.node, at - entry.start];
      };
      const from = point(start), to = point(start + term.length);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.setBaseAndExtent(...(reverse ? to : from), ...(reverse ? from : to));
      const rect = selection.getRangeAt(0).getClientRects()[0];
      return { top: rect.top, bottom: rect.bottom };
    }, { term, reverse });
  };
  for (const width of [1366, 375, 320]) {
    await toeicPage.setViewportSize({ width, height: 850 });
    const selectedRect = await selectPhrase('drop off', width === 375);
    await toeicPage.waitForSelector('#phrase-save:visible');
    let popup = await toeicPage.locator('#phrase-save').boundingBox();
    assert.ok(popup.x >= 7 && popup.x + popup.width <= width - 7, `popup width at ${width}px`);
    assert.ok(popup.y + popup.height <= selectedRect.top && selectedRect.top - popup.y - popup.height <= 12,
      `popup must appear above the selected words at ${width}px`);
    assert.match(await toeicPage.getAttribute('#phrase-save', 'aria-label'), /drop off/);
    const oldTop = popup.y;
    await toeicPage.evaluate(() => window.scrollBy({ top: 40, behavior: 'instant' }));
    await toeicPage.waitForFunction(top => Math.abs(document.querySelector('#phrase-save').getBoundingClientRect().top - (top - 40)) < 2, oldTop);
    if (width !== 320) await toeicPage.screenshot({ path: `.generated/transcript-selection-${width}.png` });
    await toeicPage.keyboard.press('Escape');
    assert.equal(await toeicPage.isVisible('#phrase-save'), false);
    await toeicPage.evaluate(() => window.scrollBy({ top: -20, behavior: 'instant' }));
    assert.equal(await toeicPage.isVisible('#phrase-save'), false);
  }
  await selectPhrase('drop off');
  await toeicPage.waitForSelector('#phrase-save:visible');
  await toeicPage.locator('.lesson-part h2').click();
  assert.equal(await toeicPage.isVisible('#phrase-save'), false);
  // A multi-line phrase has one action near its first selected line; keyboard
  // activation must retain the full phrase and its surrounding sentence.
  await selectPhrase('drop off these documents');
  await toeicPage.waitForSelector('#phrase-save:visible');
  await toeicPage.keyboard.press('Tab');
  assert.equal(await toeicPage.evaluate(() => document.activeElement.id), 'phrase-save');
  await toeicPage.keyboard.press('Enter');
  await toeicPage.waitForSelector('#modal [name="term"]');
  assert.equal(await toeicPage.inputValue('#modal [name="term"]'), 'drop off these documents');
  assert.match(await toeicPage.inputValue('#modal [name="example"]'), /drop off these documents/);
  assert.equal(await toeicPage.isVisible('#phrase-save'), false);
  await toeicPage.fill('#modal [name="meaningVi"]', 'gửi lại những tài liệu này');
  await toeicPage.click('#modal .primary');
  await toeicPage.waitForFunction(() => document.querySelector('#save').textContent === 'Đã lưu');
  const withPhrase = await (await toeicPage.request.post(origin + '/api/study/progress', { data: {} })).json();
  assert.ok(withPhrase.rows.some(row => row.key.startsWith(`word:tr-${toeicId}:`) && row.value?.term === 'drop off these documents'));
  // Mouse/touch-style activation keeps the selection until the form captures it.
  await selectPhrase('drop off');
  await toeicPage.waitForSelector('#phrase-save:visible');
  await toeicPage.click('#phrase-save');
  await toeicPage.waitForSelector('#modal [name="term"]');
  assert.equal(await toeicPage.inputValue('#modal [name="term"]'), 'drop off');
  await toeicPage.keyboard.press('Escape');
  await toeicPage.goto(`${origin}/#today`);
  await toeicPage.waitForSelector('.hero');
  assert.equal(await toeicPage.locator('#phrase-save').count(), 0);
  await toeicPage.close();
  const touchContext = await browser.newContext({ viewport: { width: 375, height: 812 }, isMobile: true, hasTouch: true });
  try {
    const touchPage = await touchContext.newPage();
    touchPage.setDefaultTimeout(10000);
    touchPage.on('pageerror', e => errors.push(e.message));
    await touchPage.goto(`${origin}/#english/transcript?id=${toeicId}`);
    await touchPage.waitForSelector('.lesson-part');
    await selectPhrase('drop off', false, touchPage);
    await touchPage.waitForSelector('#phrase-save:visible');
    await touchPage.tap('#phrase-save');
    await touchPage.waitForSelector('#modal [name="term"]');
    assert.equal(await touchPage.inputValue('#modal [name="term"]'), 'drop off');
    assert.equal(await touchPage.isVisible('#phrase-save'), false);
  } finally {
    await touchContext.close();
  }
  assert.deepEqual(errors, []);
  console.log('Platform merge: Daily Practice, grammar FSRS, local recording cleanup, mocked Azure assessment, private audio/ranges, A–B/playlist, transcript metadata/blind mode, anchored selection popup (mouse/keyboard/touch), listening plan, focus clock, live ten-minute streak, isolated-device synchronization/offline recovery, JSON export and admin privacy OK (desktop + 375px).');
} finally {
  await browser.close();
  server.close(); admin.close();
  learner.db.close(); viewer.db.close();
  fs.rmSync(dir, { recursive: true, force: true });
}
