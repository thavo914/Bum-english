import test from 'node:test';
import assert from 'node:assert/strict';
import { popupPosition } from '../public/js/selection-popup.js';

const bounds = { left: 8, right: 367, top: 78, bottom: 730 };
const size = { width: 170, height: 42 };

test('The save popup sits just above the selection and follows its screen position', () => {
  const anchor = { left: 140, right: 200, top: 300, bottom: 325 };
  assert.deepEqual(popupPosition(anchor, size, bounds), { left: 85, top: 248, placement: 'above', arrow: 85 });
  assert.equal(popupPosition({ ...anchor, top: 260, bottom: 285 }, size, bounds).top, 208);
});

test('The save popup stays within narrow viewports and falls below text near the header', () => {
  const left = popupPosition({ left: 9, right: 30, top: 300, bottom: 325 }, size, bounds);
  assert.equal(left.left, 8);
  assert.ok(left.arrow >= 14);
  const right = popupPosition({ left: 340, right: 365, top: 300, bottom: 325 }, size, bounds);
  assert.equal(right.left + size.width, bounds.right);
  assert.ok(right.arrow <= size.width - 14);
  const nearHeader = popupPosition({ left: 140, right: 200, top: 90, bottom: 115 }, size, bounds);
  assert.equal(nearHeader.placement, 'below');
  assert.equal(nearHeader.top, 125);
});
