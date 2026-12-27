import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  lineQuantity,
  reconcileCartSnapshot,
  coalesceQtyOps,
} from '../../assets/core--commerce-logic.js';

// -- lineQuantity -------------------------------------------------------------

test('lineQuantity: sums quantity for matching line key', () => {
  const cart = {
    items: [
      { key: '111:aaa', variant_id: 111, quantity: 2 },
      { key: '222:bbb', variant_id: 222, quantity: 5 },
    ],
  };
  assert.equal(lineQuantity(cart, { key: '111:aaa' }), 2);
});

test('lineQuantity: sums multiple lines with same variantId', () => {
  const cart = {
    items: [
      { key: '111:aaa', variant_id: 111, quantity: 2 },
      { key: '111:bbb', variant_id: 111, quantity: 3 },
      { key: '222:ccc', variant_id: 222, quantity: 4 },
    ],
  };
  assert.equal(lineQuantity(cart, { variantId: 111 }), 5);
});

test('lineQuantity: accepts string variantId matching numeric variant_id', () => {
  const cart = { items: [{ key: '111:aaa', variant_id: 111, quantity: 3 }] };
  assert.equal(lineQuantity(cart, { variantId: '111' }), 3);
});

test('lineQuantity: falls back to item.id when variant_id is absent', () => {
  const cart = { items: [{ key: '111:aaa', id: 111, quantity: 4 }] };
  assert.equal(lineQuantity(cart, { variantId: 111 }), 4);
});

test('lineQuantity: requires both key and variantId when both are provided', () => {
  const cart = {
    items: [
      { key: '111:aaa', variant_id: 111, quantity: 2 },
      { key: '111:bbb', variant_id: 111, quantity: 3 },
      { key: '222:aaa', variant_id: 222, quantity: 7 },
    ],
  };
  assert.equal(lineQuantity(cart, { key: '111:aaa', variantId: 111 }), 2);
  assert.equal(lineQuantity(cart, { key: '111:aaa', variantId: 222 }), 0);
});

test('lineQuantity: returns 0 when no lines match or matcher empty', () => {
  const cart = { items: [{ key: '111:aaa', variant_id: 111, quantity: 2 }] };
  assert.equal(lineQuantity(cart, { key: 'missing' }), 0);
  assert.equal(lineQuantity(cart, {}), 0);
  assert.equal(lineQuantity(cart, { key: '', variantId: '' }), 0);
});

test('lineQuantity: ignores invalid item entries and negative/NaN quantities', () => {
  const cart = {
    items: [
      null,
      { key: '111:aaa', variant_id: 111, quantity: 'bad' },
      { key: '111:aaa', variant_id: 111, quantity: -2 },
      { key: '111:aaa', variant_id: 111, quantity: 3 },
    ],
  };
  assert.equal(lineQuantity(cart, { key: '111:aaa' }), 3);
});

test('lineQuantity: never throws on null, undefined, or malformed cart', () => {
  assert.equal(lineQuantity(null, { key: 'a' }), 0);
  assert.equal(lineQuantity(undefined, { variantId: 1 }), 0);
  assert.equal(lineQuantity({}, { key: 'a' }), 0);
  assert.equal(lineQuantity({ items: 'not-array' }, { key: 'a' }), 0);
  assert.equal(lineQuantity({ items: [] }, null), 0);
});

// -- reconcileCartSnapshot ----------------------------------------------------

test('reconcileCartSnapshot: returns applied when actual equals expected', () => {
  assert.equal(reconcileCartSnapshot({ before: 1, expected: 3 }, 3), 'applied');
});

test('reconcileCartSnapshot: prefers applied when before, expected, and actual all match', () => {
  assert.equal(reconcileCartSnapshot({ before: 2, expected: 2 }, 2), 'applied');
});

test('reconcileCartSnapshot: returns not_applied when actual equals before', () => {
  assert.equal(reconcileCartSnapshot({ before: 1, expected: 3 }, 1), 'not_applied');
});

test('reconcileCartSnapshot: returns adjusted when actual differs from both', () => {
  assert.equal(reconcileCartSnapshot({ before: 1, expected: 5 }, 3), 'adjusted');
  assert.equal(reconcileCartSnapshot({ before: 1, expected: 5 }, 0), 'adjusted');
});

test('reconcileCartSnapshot: handles removal to zero', () => {
  assert.equal(reconcileCartSnapshot({ before: 2, expected: 0 }, 0), 'applied');
  assert.equal(reconcileCartSnapshot({ before: 2, expected: 0 }, 2), 'not_applied');
  assert.equal(reconcileCartSnapshot({ before: 2, expected: 0 }, 1), 'adjusted');
});

test('reconcileCartSnapshot: handles numeric strings and never throws on invalid inputs', () => {
  assert.equal(reconcileCartSnapshot({ before: '1', expected: '3' }, '3'), 'applied');
  assert.equal(reconcileCartSnapshot(null, 2), 'adjusted');
  assert.equal(reconcileCartSnapshot({ before: 1, expected: 3 }, NaN), 'adjusted');
  assert.equal(reconcileCartSnapshot(undefined, undefined), 'adjusted');
});

// -- coalesceQtyOps -----------------------------------------------------------

test('coalesceQtyOps: appends op when key is not in queue and returns new array', () => {
  const queue = [{ key: 'a', quantity: 1 }];
  const next = coalesceQtyOps(queue, { key: 'b', quantity: 2 });
  assert.deepEqual(next, [
    { key: 'a', quantity: 1 },
    { key: 'b', quantity: 2 },
  ]);
  assert.notEqual(next, queue);
  assert.equal(queue.length, 1);
});

test('coalesceQtyOps: replaces existing key in place with latest quantity', () => {
  const queue = [
    { key: 'a', quantity: 1 },
    { key: 'b', quantity: 2 },
    { key: 'c', quantity: 3 },
  ];
  const next = coalesceQtyOps(queue, { key: 'b', quantity: 7 });
  assert.deepEqual(next, [
    { key: 'a', quantity: 1 },
    { key: 'b', quantity: 7 },
    { key: 'c', quantity: 3 },
  ]);
  assert.equal(queue[1].quantity, 2);
});

test('coalesceQtyOps: preserves earlier fields while letting latest op override', () => {
  const queue = [{ key: 'a', quantity: 1, sectionIds: ['main-cart'] }];
  const next = coalesceQtyOps(queue, { key: 'a', quantity: 4 });
  assert.deepEqual(next, [{ key: 'a', quantity: 4, sectionIds: ['main-cart'] }]);
});

test('coalesceQtyOps: ignores invalid op and returns shallow copy', () => {
  const queue = [{ key: 'a', quantity: 1 }];
  const nextNull = coalesceQtyOps(queue, null);
  const nextBlank = coalesceQtyOps(queue, { key: '   ', quantity: 2 });
  assert.deepEqual(nextNull, [{ key: 'a', quantity: 1 }]);
  assert.deepEqual(nextBlank, [{ key: 'a', quantity: 1 }]);
  assert.notEqual(nextNull, queue);
  assert.notEqual(nextBlank, queue);
});

test('coalesceQtyOps: handles non-array queue without throwing', () => {
  assert.deepEqual(coalesceQtyOps(null, { key: 'a', quantity: 2 }), [{ key: 'a', quantity: 2 }]);
  assert.deepEqual(coalesceQtyOps(undefined, null), []);
});
