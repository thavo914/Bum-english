import { test } from 'node:test';
import assert from 'node:assert/strict';
import { studyClock, studyDays } from '../public/js/study-time.js';
import { studyStreak, qualifiesStudyDay, streakMinimum } from '../public/js/streak.js';
import { streakBanner, timeGoal } from '../public/js/time-report.js';

function journal() {
  const rows = new Map();
  return {
    set: (key, value) => rows.set(key, { key, value }),
    entries: () => [...rows.values()]
  };
}

test('Active study needs two actions, discards idle gaps, pauses and clock jumps', () => {
  const store = journal();
  const clock = studyClock(store);
  const start = Date.parse('2026-12-23T09:00:00+07:00');
  const event = (seconds, tick = seconds) => clock.mark('english', start + seconds * 1000, tick * 1000);
  event(0);
  clock.pause();
  assert.equal(store.entries().length, 0);
  event(10);
  event(100); // exactly 90 seconds
  event(191); // the entire 91-second gap is idle
  event(196);
  clock.pause();
  event(200);
  event(215, 201); // wall clock jumped forward
  event(225, 211);
  clock.pause();
  assert.equal(studyDays(store).get('2026-12-23').total, 105);
});

test('Only confirmed time is flushed every 30s, with no idle tail', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const store = journal();
  const clock = studyClock(store);
  const start = Date.parse('2026-12-23T11:00:00+07:00');
  clock.mark('english', start, 0);
  clock.mark('listening', start + 5000, 5000);
  clock.mark('english', start + 12000, 12000);
  t.mock.timers.tick(30000);
  assert.deepEqual(studyDays(store).get('2026-12-23'), { english: 5, listening: 7, math: 0, total: 12 });
  t.mock.timers.tick(3600000);
  clock.pause();
  assert.equal(studyDays(store).get('2026-12-23').total, 12);
});

test('Independent tabs and devices share an interval only once, split at Vietnam midnight', () => {
  const store = journal();
  const time = Date.parse('2026-12-23T16:59:50Z');
  for (const [subject, from, to] of [['math', 0, 20], ['listening', 5, 25], ['english', 6, 9]]) {
    const clock = studyClock(store);
    clock.mark(subject, time + from * 1000, from * 1000);
    clock.mark(subject, time + to * 1000, to * 1000);
    clock.pause();
  }
  const days = studyDays(store);
  assert.deepEqual(days.get('2026-12-23'), { math: 10, listening: 0, english: 0, total: 10 });
  assert.equal(days.get('2026-12-24').total, 15);
});

test('A streak needs exactly ten confirmed minutes, not nine minutes 59 seconds or an estimated paper gap', () => {
  assert.equal(streakMinimum, 600);
  assert.equal(qualifiesStudyDay(599), false);
  assert.equal(qualifiesStudyDay(600), true);
  assert.equal(qualifiesStudyDay(Infinity), false);
  const today = '2026-12-28';
  const days = new Map([
    ['2026-12-27', { total: 600 }],
    ['2026-12-26', { total: 900 }],
    [today, { total: 599, mathGap: 3600 }]
  ]);
  assert.deepEqual(studyStreak(days, today), { count: 2, seconds: 599, earned: false, remaining: 1 });
  days.set(today, { total: 600 });
  assert.deepEqual(studyStreak(days, today), { count: 3, seconds: 600, earned: true, remaining: 0 });
  assert.match(streakBanner(days, today), /Đã đủ 10 phút hôm nay/);
  assert.match(timeGoal(days, today), /10 phút \/ 60 phút/);
  assert.match(timeGoal(days, today), /max="3600"/);
  days.set(today, { total: 480 });
  assert.match(streakBanner(days, today), /Hôm nay: 8\/10 phút để giữ chuỗi/);
  assert.match(streakBanner(days, today), /Còn 2 phút tương tác/);
});

test('The streak lasts through the current day, resets after a missed day and ignores future dates', () => {
  const days = new Map([
    ['2026-12-27', { total: 60 }],
    ['2026-12-28', { total: 600 }],
    ['2026-12-30', { total: 1200 }]
  ]);
  assert.equal(studyStreak(days, '2026-12-28').count, 1);
  assert.equal(studyStreak(days, '2026-12-29').count, 1);
  assert.equal(studyStreak(days, '2026-12-30').count, 1);
  assert.deepEqual(studyStreak(new Map(), '2026-12-29'), { count: 0, seconds: 0, earned: false, remaining: 600 });
  days.delete('2026-12-30');
  assert.equal(studyStreak(days, '2026-12-30').count, 0);
});

test('English, math and listening add to ten minutes without counting overlapping devices twice', () => {
  const store = journal();
  const at = Date.parse('2026-12-28T09:00:00+07:00');
  const add = (subject, from, to) => {
    const clock = studyClock(store);
    for (let seconds = from; seconds < to; seconds += 60) clock.mark(subject, at + seconds * 1000, seconds * 1000);
    clock.mark(subject, at + to * 1000, to * 1000);
    clock.pause();
  };
  add('english', 0, 240);
  add('math', 240, 480);
  add('listening', 480, 600);
  add('english', 60, 180);
  const days = studyDays(store);
  assert.equal(days.get('2026-12-28').total, 600);
  assert.equal(studyStreak(days, '2026-12-28').count, 1);
});

test('the ten-minute milestone is saved and flushed immediately, and survives a fresh store', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const store = journal(), writes = [];
  const set = store.set;
  store.set = (key, value) => { writes.push('save'); set(key, value); };
  store.flush = () => writes.push('flush');
  const day = '2026-12-28', start = Date.parse(`${day}T10:00:00+07:00`);
  // Previous sessions, already synced from D1: 9 minutes 59 seconds.
  const prior = [];
  for (let at = 0; at < 599; at += 60) prior.push([at, Math.min(at + 60, 599), 'english']);
  set(`active:${day}:${crypto.randomUUID()}`, prior);
  const clock = studyClock(store);
  clock.mark('math', start, 0);
  assert.equal(studyStreak(studyDays(store), day).earned, false);
  clock.mark('math', start + 1000, 1000);
  assert.deepEqual(writes, ['save', 'flush']); // No 30-second timer advance.
  const restored = journal();
  for (const row of JSON.parse(JSON.stringify(store.entries()))) restored.set(row.key, row.value);
  assert.equal(studyStreak(studyDays(restored), day).count, 1);
  assert.equal(studyDays(restored).get(day).total, 600);
  clock.mark('math', start + 2000, 2000);
  assert.deepEqual(writes, ['save', 'flush']); // The milestone is not emitted on every action.
  clock.pause();
  assert.deepEqual(writes.slice(-2), ['save', 'flush']);
});

test('pausing sends the last confirmed interval before page exit, not an unconfirmed idle tail', t => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const store = journal(), flushed = [];
  store.flush = () => flushed.push(JSON.parse(JSON.stringify(store.entries())));
  const clock = studyClock(store);
  const start = Date.parse('2026-12-28T10:00:00+07:00');
  clock.mark('english', start, 0);
  clock.mark('english', start + 12000, 12000);
  clock.pause(); // Leave the page before its thirty-second save timeout.
  assert.equal(flushed.length, 1);
  assert.equal(flushed[0][0].value[0][1] - flushed[0][0].value[0][0], 12);
  t.mock.timers.tick(600000);
  assert.equal(studyDays(store).get('2026-12-28').total, 12);
  assert.equal(studyStreak(studyDays(store), '2026-12-28').earned, false);
});
