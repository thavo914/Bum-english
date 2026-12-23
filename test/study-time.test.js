import { test } from 'node:test';
import assert from 'node:assert/strict';
import { studyClock, studyDays } from '../public/js/study-time.js';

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
