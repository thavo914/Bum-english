import { $, dayKey, icon } from './common.js';
import { progress } from './pages.js';
import { studyDays } from './study-time.js';
import { streakBanner } from './time-report.js';

// Read-only, non-modal progress view. Hover never changes the route or awards
// study time. Click/tap pins it; keyboard focus and Escape work without a mouse.
export function setupStreakProgress(context, pause) {
  const trigger = $('#header-streak');
  const root = document.createElement('section');
  root.id = 'progress-popover';
  root.className = 'progress-popover';
  root.hidden = true;
  root.tabIndex = -1;
  root.setAttribute('role', 'dialog');
  root.setAttribute('aria-label', 'Tiến độ học tập');
  document.body.append(root);
  let closing, pinned = false, restoringFocus = false;
  const cancelClose = () => clearTimeout(closing);
  function position() {
    if (root.hidden) return;
    const box = trigger.getBoundingClientRect();
    const navigation = $('#navigation').getBoundingClientRect();
    const bottom = navigation.top > box.bottom && navigation.bottom >= innerHeight - 2
      ? navigation.top - 12 : innerHeight - 12;
    const anchor = Math.max(box.bottom, $('.top').getBoundingClientRect().bottom);
    const width = Math.min(740, innerWidth - 24);
    const top = Math.max(12, Math.min(anchor + 10, bottom - 170));
    root.style.width = `${width}px`;
    root.style.left = `${Math.max(12, Math.min(box.right - width, innerWidth - width - 12))}px`;
    root.style.top = `${top}px`;
    root.style.maxHeight = `${bottom - top}px`;
  }
  function close(focus = false) {
    cancelClose();
    root.hidden = true;
    pinned = false;
    trigger.setAttribute('aria-expanded', 'false');
    if (focus && root.contains(document.activeElement)) {
      restoringFocus = true;
      trigger.focus({ preventScroll: true });
      restoringFocus = false;
    }
  }
  function refresh() {
    if (root.hidden) return;
    const scroll = root.scrollTop;
    const range = $('[data-days][aria-pressed="true"]', root)?.dataset.days;
    const ctx = context();
    root.innerHTML = `<div class="popover-top"><strong>${icon('flame')}Tiến độ học tập</strong>
      <button class="round" data-close-progress aria-label="Đóng tiến độ">${icon('x')}</button></div>
      ${streakBanner(studyDays(ctx.store), dayKey())}<div class="popover-content"></div>`;
    progress({ ...ctx, today: dayKey(), main: $('.popover-content', root), inProgressPopover: true });
    $('[data-close-progress]', root).onclick = () => close(true);
    if (range) $(`[data-days="${range}"]`, root)?.click();
    root.scrollTop = scroll;
    position();
  }
  function open(pin = false, focus = false) {
    if (trigger.hidden) return;
    cancelClose();
    const wasHidden = root.hidden;
    pinned ||= pin;
    root.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    if (wasHidden) { pause(); refresh(); }
    if (focus) root.focus({ preventScroll: true });
  }
  const deferClose = () => {
    cancelClose();
    if (!pinned) closing = setTimeout(() => {
      if (!root.matches(':hover') && !trigger.matches(':hover') &&
        !root.contains(document.activeElement) && document.activeElement !== trigger) close();
    }, 180);
  };
  trigger.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') open(); });
  trigger.addEventListener('pointerleave', deferClose);
  trigger.addEventListener('focus', () => { if (!restoringFocus) open(); });
  trigger.addEventListener('click', e => {
    if (!root.hidden && pinned) close();
    else open(true, e.detail === 0);
  });
  root.addEventListener('pointerenter', cancelClose);
  root.addEventListener('pointerleave', deferClose);
  for (const element of [trigger, root]) element.addEventListener('focusout', e => {
    if (!root.contains(e.relatedTarget) && e.relatedTarget !== trigger) {
      cancelClose();
      closing = setTimeout(() => close(), 180);
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !root.hidden) { e.preventDefault(); close(true); }
  });
  document.addEventListener('click', e => {
    const button = e.target.closest('[data-progress-open]');
    if (button) { open(true, e.detail === 0); return; }
    if (!root.hidden && !root.contains(e.target) && !trigger.contains(e.target)) close();
  });
  window.addEventListener('resize', position);
  window.addEventListener('blur', () => close());
  return { open, close, refresh };
}
