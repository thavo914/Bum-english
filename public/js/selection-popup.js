import { selectedPhrase } from './language.js';

const clamp = (value, min, max) => Math.max(min, Math.min(value, Math.max(min, max)));

export function popupPosition(anchor, size, bounds) {
  const center = (anchor.left + anchor.right) / 2;
  const left = clamp(center - size.width / 2, bounds.left, bounds.right - size.width);
  const placement = anchor.top - size.height - 10 >= bounds.top ? 'above' : 'below';
  const top = clamp(placement === 'above' ? anchor.top - size.height - 10 : anchor.bottom + 10,
    bounds.top, bounds.bottom - size.height);
  return { left, top, placement, arrow: clamp(center - left, 14, size.width - 14) };
}

// The action follows the selected text, never a fixed bottom-of-screen dock.
// Keep the captured context when a mouse, touch or keyboard activates it.
export function selectionPopup(root, button, { signal, onPick }) {
  let picked, frame, dismissed = false;
  const hide = () => { button.hidden = true; picked = null; };
  const dismiss = () => { dismissed = true; hide(); };
  function update() {
    frame = null;
    if (dismissed || document.querySelector('dialog[open]')) return hide();
    const selection = getSelection();
    if (!selection?.rangeCount || selection.isCollapsed) return hide();
    const range = selection.getRangeAt(0);
    const node = range.startContainer;
    const line = (node.nodeType === Node.ELEMENT_NODE ? node : node.parentElement)?.closest('[data-line]');
    if (!line || !root.contains(line) || !line.contains(range.endContainer)) return hide();
    const prefix = range.cloneRange();
    prefix.setStart(line, 0);
    const end = prefix.toString().length;
    const phrase = selectedPhrase(line.textContent, end - range.toString().length, end);
    if (!phrase) return hide();
    const viewport = window.visualViewport;
    const bounds = {
      left: (viewport?.offsetLeft ?? 0) + 8,
      right: (viewport?.offsetLeft ?? 0) + (viewport?.width ?? innerWidth) - 8,
      top: Math.max((viewport?.offsetTop ?? 0) + 8, (document.querySelector('.top')?.getBoundingClientRect().bottom ?? 0) + 8),
      bottom: (viewport?.offsetTop ?? 0) + (viewport?.height ?? innerHeight) - 8
    };
    const navigation = document.querySelector('#navigation')?.getBoundingClientRect();
    if (navigation?.height && navigation.top > bounds.top && navigation.bottom >= bounds.bottom) bounds.bottom = navigation.top - 8;
    const anchor = [...range.getClientRects()].find(rect => rect.width && rect.height &&
      rect.bottom > bounds.top && rect.top < bounds.bottom && rect.right > bounds.left && rect.left < bounds.right);
    if (!anchor) return hide();
    picked = phrase;
    button.hidden = false;
    button.style.maxWidth = `${bounds.right - bounds.left}px`;
    const position = popupPosition(anchor, button.getBoundingClientRect(), bounds);
    button.style.left = `${position.left}px`;
    button.style.top = `${position.top}px`;
    button.style.setProperty('--arrow-left', `${position.arrow}px`);
    button.dataset.placement = position.placement;
    button.setAttribute('aria-label', `Lưu “${phrase.term}” vào kho thẻ`);
  }
  const schedule = () => { frame ??= requestAnimationFrame(update); };
  document.addEventListener('selectionchange', () => { dismissed = false; schedule(); }, { signal });
  document.addEventListener('pointerdown', event => {
    if (!button.contains(event.target)) {
      hide();
      dismissed = !root.contains(event.target) || !event.target.closest('[data-line]');
    }
  }, { signal });
  document.addEventListener('pointerup', schedule, { signal });
  document.addEventListener('keyup', schedule, { signal });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') dismiss();
    if (event.key === 'Tab' && !event.shiftKey && !button.hidden && document.activeElement !== button &&
      !event.target.closest('input, textarea, select, [contenteditable]')) {
      event.preventDefault();
      button.focus({ preventScroll: true });
    }
  }, { signal });
  button.addEventListener('pointerdown', event => event.preventDefault(), { signal });
  button.addEventListener('click', () => {
    const phrase = picked;
    dismiss();
    getSelection()?.removeAllRanges();
    if (phrase) onPick(phrase);
  }, { signal });
  window.addEventListener('scroll', schedule, { signal, capture: true, passive: true });
  window.addEventListener('resize', schedule, { signal, passive: true });
  window.visualViewport?.addEventListener('scroll', schedule, { signal, passive: true });
  window.visualViewport?.addEventListener('resize', schedule, { signal, passive: true });
  signal.addEventListener('abort', () => { cancelAnimationFrame(frame); hide(); }, { once: true });
}
