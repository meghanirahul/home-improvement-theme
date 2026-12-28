import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  galleryKeyIndex,
  mediaIndexForId,
  createSequence,
} from '../../assets/core--commerce-logic.js';

test('galleryKeyIndex: LTR ArrowRight advances +1 and clamps at end', () => {
  assert.equal(galleryKeyIndex('ArrowRight', 0, 3, 'ltr'), 1);
  assert.equal(galleryKeyIndex('ArrowRight', 2, 3, 'ltr'), 2);
});

test('galleryKeyIndex: LTR ArrowLeft moves -1 and clamps at 0', () => {
  assert.equal(galleryKeyIndex('ArrowLeft', 2, 3, 'ltr'), 1);
  assert.equal(galleryKeyIndex('ArrowLeft', 0, 3, 'ltr'), 0);
});

test('galleryKeyIndex: RTL ArrowLeft advances +1 and ArrowRight moves -1', () => {
  assert.equal(galleryKeyIndex('ArrowLeft', 0, 3, 'rtl'), 1);
  assert.equal(galleryKeyIndex('ArrowRight', 2, 3, 'rtl'), 1);
  assert.equal(galleryKeyIndex('ArrowLeft', 2, 3, 'rtl'), 2);
  assert.equal(galleryKeyIndex('ArrowRight', 0, 3, 'rtl'), 0);
});

test('galleryKeyIndex: ArrowDown and ArrowUp move regardless of dir', () => {
  assert.equal(galleryKeyIndex('ArrowDown', 0, 4, 'ltr'), 1);
  assert.equal(galleryKeyIndex('ArrowUp', 3, 4, 'rtl'), 2);
  assert.equal(galleryKeyIndex('ArrowDown', 3, 4, 'rtl'), 3);
  assert.equal(galleryKeyIndex('ArrowUp', 0, 4, 'ltr'), 0);
});

test('galleryKeyIndex: Home and End jump to bounds', () => {
  assert.equal(galleryKeyIndex('Home', 2, 5, 'ltr'), 0);
  assert.equal(galleryKeyIndex('End', 1, 5, 'rtl'), 4);
});

test('galleryKeyIndex: unknown or non-string key returns clamped current index', () => {
  assert.equal(galleryKeyIndex('Enter', 1, 4, 'ltr'), 1);
  assert.equal(galleryKeyIndex('Space', 9, 4, 'ltr'), 3);
  assert.equal(galleryKeyIndex(null, -2, 4, 'ltr'), 0);
});

test('galleryKeyIndex: invalid or empty count returns -1', () => {
  assert.equal(galleryKeyIndex('ArrowRight', 0, 0, 'ltr'), -1);
  assert.equal(galleryKeyIndex('ArrowRight', 0, -1, 'ltr'), -1);
  assert.equal(galleryKeyIndex('ArrowRight', 0, NaN, 'ltr'), -1);
  assert.equal(galleryKeyIndex('ArrowRight', 0, 2.5, 'ltr'), -1);
});

test('galleryKeyIndex: non-integer index returns -1', () => {
  assert.equal(galleryKeyIndex('ArrowRight', NaN, 3, 'ltr'), -1);
  assert.equal(galleryKeyIndex('ArrowRight', 1.2, 3, 'ltr'), -1);
  assert.equal(galleryKeyIndex('ArrowRight', undefined, 3, 'ltr'), -1);
});

test('mediaIndexForId: matches string and numeric IDs', () => {
  assert.equal(mediaIndexForId(['101', '102', '103'], '102'), 1);
  assert.equal(mediaIndexForId([101, 102, 103], '103'), 2);
  assert.equal(mediaIndexForId(['101', '102'], 101), 0);
});

test('mediaIndexForId: trims whitespace around IDs', () => {
  assert.equal(mediaIndexForId([' 11 ', '22'], '11'), 0);
  assert.equal(mediaIndexForId(['11', '22'], ' 22 '), 1);
});

test('mediaIndexForId: returns -1 when not found or invalid inputs', () => {
  assert.equal(mediaIndexForId(['1', '2'], '9'), -1);
  assert.equal(mediaIndexForId([], '1'), -1);
  assert.equal(mediaIndexForId(null, '1'), -1);
  assert.equal(mediaIndexForId(['1', '2'], ''), -1);
  assert.equal(mediaIndexForId(['1', '2'], null), -1);
  assert.equal(mediaIndexForId(['1', '2'], true), -1);
  assert.equal(mediaIndexForId([null, {}, '5'], '5'), 2);
});

test('createSequence: returns incrementing tokens and only latest is current', () => {
  const seq = createSequence();
  const t1 = seq.next();
  assert.equal(seq.isCurrent(t1), true);
  const t2 = seq.next();
  assert.equal(seq.isCurrent(t1), false);
  assert.equal(seq.isCurrent(t2), true);
  assert.ok(t2 > t1);
});

test('createSequence: rejects initial 0 and non-number tokens', () => {
  const seq = createSequence();
  assert.equal(seq.isCurrent(0), false);
  assert.equal(seq.isCurrent(undefined), false);
  assert.equal(seq.isCurrent('1'), false);
  const t1 = seq.next();
  assert.equal(seq.isCurrent(String(t1)), false);
  assert.equal(seq.isCurrent(t1), true);
});

test('createSequence: independent instances do not collide', () => {
  const a = createSequence();
  const b = createSequence();
  const a1 = a.next();
  const b1 = b.next();
  a.next();
  assert.equal(a.isCurrent(a1), false);
  assert.equal(b.isCurrent(b1), true);
});
