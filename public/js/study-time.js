import { dayKey } from './common.js';
import { qualifiesStudyDay } from './streak.js';

const idle = 90_000;
const dayStart = day => Date.parse(`${day}T00:00:00+07:00`) / 1000;

// Each tab owns its own small batches. A timer can flush confirmed intervals,
// but only a second action can confirm the time since the first one.
export function studyClock(store) {
  let previous, key, midnight, pending;
  let spans = [];
  const earned = new Set();

  function save() {
    if (!pending) return;
    clearTimeout(pending);
    pending = null;
    store.set(key, spans.slice());
  }

  function pause() {
    previous = null;
    save();
    // Enqueue the confirmed tail before flushing: visibility/pagehide may freeze
    // the page before the store's normal debounce has had a chance to run.
    store.flush?.();
  }

  function append(from, to, subject) {
    while (from < to) {
      if (!key || from < midnight || from >= midnight + 86400 ||
          spans.length >= 256 || from < midnight + spans.at(-1)[1]) {
        save();
        const day = dayKey(from * 1000);
        midnight = dayStart(day);
        key = `active:${day}:${crypto.randomUUID()}`;
        spans = [];
      }
      const start = from - midnight;
      const end = Math.min(to - midnight, 86400);
      const last = spans.at(-1);
      if (last && last[1] === start && last[2] === subject && end - last[0] <= idle / 1000) {
        spans[spans.length - 1] = [last[0], end, subject];
      } else {
        spans.push([start, end, subject]);
      }
      pending ??= setTimeout(save, 30_000);
      const day = dayKey(midnight * 1000);
      if (!earned.has(day)) {
        const confirmed = store.entries('active').filter(row => row.key !== key && row.key.split(':')[1] === day)
          .flatMap(row => row.value);
        if (qualifiesStudyDay(sumStudyTime([...confirmed, ...spans]).total)) {
          earned.add(day);
          // Persist the milestone immediately rather than showing a transient
          // locally-earned streak for up to another thirty seconds.
          save();
          store.flush?.();
        }
      }
      from = midnight + end;
    }
  }

  function mark(subject, wall = Date.now(), tick = performance.now()) {
    const prior = previous;
    previous = { wall, tick, subject };
    if (!prior) return;
    const elapsed = wall - prior.wall;
    const monotonic = tick - prior.tick;
    // Discard the entire gap on idle, sleep or a system clock change.
    if (elapsed <= 0 || elapsed > idle || monotonic <= 0 || monotonic > idle ||
        Math.abs(elapsed - monotonic) > 2000) return;
    append(Math.floor(prior.wall / 1000), Math.floor(wall / 1000), prior.subject);
  }
  return { mark, pause };
}

// Use foreground gestures on actual learning surfaces. Scroll events alone
// also fire during automatic scroll restoration and programmatic navigation.
export function trackStudy(store) {
  const clock = studyClock(store);
  const visible = () => document.visibilityState === 'visible' && document.hasFocus();
  let generation = 0, subject;
  function pause() {
    generation++;
    subject = null;
    clock.pause();
  }
  function interact(event) {
    if (!event.isTrusted || !visible()) return;
    const target = event.target;
    if (!(target instanceof Element)) return;
    const keyboard = event.type === 'keydown';
    if (keyboard && (event.repeat || !['PageUp', 'PageDown', 'ArrowUp', 'ArrowDown', 'Home', 'End', ' '].includes(event.key))) return;
    if (event.type === 'wheel' && event.ctrlKey) return;
    let area = target.closest('[data-study]');
    if ((keyboard || event.type === 'wheel' || event.type === 'touchmove') &&
        (target === document.body || target.id === 'main')) area = document.querySelector('.reader[data-study]');
    const studyForm = target.closest('#modal form:has([name="term"], [name="reason"])');
    const kind = studyForm ? subject : area?.dataset.study;
    if (!kind || target.closest('a[target="_blank"]')) {
      if (event.type === 'click') pause();
      return;
    }
    subject = kind;
    clock.mark(kind);
  }
  for (const name of ['click', 'input', 'change', 'wheel', 'touchmove', 'keydown']) {
    document.addEventListener(name, interact, { capture: true, passive: true });
  }
  window.addEventListener('blur', pause);
  window.addEventListener('pagehide', pause);
  document.addEventListener('visibilitychange', pause, true);
  document.addEventListener('freeze', pause);

  function audioStarted() {
    if (!visible() || !subject) return;
    const start = generation;
    clock.mark('listening');
    return () => {
      if (generation === start && visible()) clock.mark(subject);
    };
  }
  // Shortcuts may start with focus outside the card; their synthetic button
  // clicks are ignored by interact(), so mark the original key instead.
  function shortcut(event, kind) {
    if (!event.isTrusted || !visible()) return;
    subject = kind;
    clock.mark(kind);
  }
  return { pause, audioStarted, shortcut };
}

// Union intervals before summing: retries and simultaneous tabs/devices must
// not inflate the total. The earlier interval keeps the overlapping seconds.
export function sumStudyTime(spans) {
  const sums = { english: 0, math: 0, listening: 0, total: 0 };
  spans.sort((a,b) => a[0] - b[0] || b[1] - a[1] || a[2].localeCompare(b[2]));
  let until = 0;
  for (const [start, end, kind] of spans) {
    const seconds = Math.max(0, end - Math.max(until, start));
    sums[kind] += seconds;
    sums.total += seconds;
    until = Math.max(until, end);
  }
  return sums;
}

export function studyDays(store) {
  const grouped = new Map();
  for (const { key, value } of store.entries('active')) {
    const day = key.split(':')[1];
    if (!grouped.has(day)) grouped.set(day, []);
    grouped.get(day).push(...value);
  }
  return new Map([...grouped].map(([day, spans]) => [day, sumStudyTime(spans)]));
}
