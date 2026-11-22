/**
 * tests/node/ui-logic-2d.test.mjs
 *
 * Node.js built-in test runner for Batch 2d additions to core--ui-logic.js:
 *   clampQuantity, stepQuantity, createToastQueue, createOwnerCounter.
 *
 * Run: node --test tests/node/ui-logic-2d.test.mjs
 *      node --test "tests/node/*.test.mjs"   (all suites)
 *
 * Node-safe: no DOM globals required.
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

const {
  clampQuantity,
  stepQuantity,
  createToastQueue,
  createOwnerCounter,
} = await import('../../assets/core--ui-logic.js');

// ─── clampQuantity ────────────────────────────────────────────────────────────

describe('clampQuantity — NaN / empty / null input', () => {
  test('NaN returns fallback when provided', () => {
    assert.equal(clampQuantity(NaN, { min: 1, max: 10, fallback: 5 }), 5);
  });
  test('empty string returns fallback when provided', () => {
    assert.equal(clampQuantity('', { min: 1, max: 10, fallback: 3 }), 3);
  });
  test('null returns fallback when provided', () => {
    assert.equal(clampQuantity(null, { min: 1, fallback: 2 }), 2);
  });
  test('NaN without fallback returns min', () => {
    assert.equal(clampQuantity(NaN, { min: 1, max: 10 }), 1);
  });
  test('empty string without fallback returns min', () => {
    assert.equal(clampQuantity('', { min: 2, max: 10 }), 2);
  });
});

describe('clampQuantity — min / max boundaries', () => {
  test('value below min returns min', () => {
    assert.equal(clampQuantity(0, { min: 1, max: 10 }), 1);
  });
  test('value at min returns min', () => {
    assert.equal(clampQuantity(1, { min: 1, max: 10 }), 1);
  });
  test('value above max returns largest step-grid value <= max', () => {
    // min=1, max=10, step=3: grid is 1,4,7,10 → 10
    assert.equal(clampQuantity(99, { min: 1, max: 10, step: 3 }), 10);
  });
  test('value at max returns max (when on grid)', () => {
    assert.equal(clampQuantity(10, { min: 1, max: 10, step: 1 }), 10);
  });
});

describe('clampQuantity — step snapping', () => {
  test('value on grid unchanged', () => {
    // min=0, step=5: grid 0,5,10... → 10 unchanged
    assert.equal(clampQuantity(10, { min: 0, max: 20, step: 5 }), 10);
  });
  test('value off-grid snaps down', () => {
    // min=0, step=5: 13 → 10
    assert.equal(clampQuantity(13, { min: 0, max: 20, step: 5 }), 10);
  });
  test('value above max snaps to largest grid <= max', () => {
    // min=1, max=9, step=3: grid 1,4,7 → 7
    assert.equal(clampQuantity(99, { min: 1, max: 9, step: 3 }), 7);
  });
});

describe('clampQuantity — non-integer input floored', () => {
  test('3.9 is floored to 3', () => {
    assert.equal(clampQuantity(3.9, { min: 1, max: 10, step: 1 }), 3);
  });
  test('1.1 is floored to 1 (at min)', () => {
    assert.equal(clampQuantity(1.1, { min: 1, max: 10, step: 1 }), 1);
  });
});

// ─── stepQuantity ─────────────────────────────────────────────────────────────

describe('stepQuantity — increase', () => {
  test('increase from mid returns next step value', () => {
    const r = stepQuantity(2, 1, { min: 1, max: 5, step: 1 });
    assert.equal(r.value, 3);
    assert.equal(r.atMin, false);
    assert.equal(r.atMax, false);
  });
  test('increase from max stays at max, atMax true', () => {
    const r = stepQuantity(5, 1, { min: 1, max: 5, step: 1 });
    assert.equal(r.value, 5);
    assert.equal(r.atMax, true);
  });
});

describe('stepQuantity — decrease', () => {
  test('decrease from mid returns previous step value', () => {
    const r = stepQuantity(3, -1, { min: 1, max: 5, step: 1 });
    assert.equal(r.value, 2);
    assert.equal(r.atMin, false);
    assert.equal(r.atMax, false);
  });
  test('decrease from min stays at min, atMin true', () => {
    const r = stepQuantity(1, -1, { min: 1, max: 5, step: 1 });
    assert.equal(r.value, 1);
    assert.equal(r.atMin, true);
  });
  test('decrease to min sets atMin true', () => {
    const r = stepQuantity(2, -1, { min: 1, max: 5, step: 1 });
    assert.equal(r.value, 1);
    assert.equal(r.atMin, true);
  });
});

// ─── createToastQueue ─────────────────────────────────────────────────────────

describe('createToastQueue — max visible', () => {
  test('up to max items are immediately visible', () => {
    const q = createToastQueue({ max: 3 });
    const r1 = q.add({ message: 'a' });
    const r2 = q.add({ message: 'b' });
    const r3 = q.add({ message: 'c' });
    assert.equal(r1.visible, true);
    assert.equal(r2.visible, true);
    assert.equal(r3.visible, true);
    assert.equal(q.getVisible().length, 3);
  });

  test('overflow goes to queued', () => {
    const q = createToastQueue({ max: 3 });
    q.add({ message: 'a' });
    q.add({ message: 'b' });
    q.add({ message: 'c' });
    const r4 = q.add({ message: 'd' });
    assert.equal(r4.visible, false);
    assert.equal(r4.queued, true);
    assert.equal(q.getQueued().length, 1);
  });
});

describe('createToastQueue — promote on remove', () => {
  test('removing a visible item promotes the first queued item', () => {
    const q = createToastQueue({ max: 2 });
    const r1 = q.add({ message: 'a' });
    q.add({ message: 'b' });
    const r3 = q.add({ message: 'c' }); // queued
    assert.equal(r3.queued, true);
    q.remove(r1.id);
    assert.equal(q.getVisible().length, 2);
    assert.equal(q.getQueued().length, 0);
    const msgs = q.getVisible().map((t) => t.message);
    assert.ok(msgs.includes('c'));
  });
});

describe('createToastQueue — dedupe by key', () => {
  test('adding same key while visible returns deduped=true, no duplicate', () => {
    const q = createToastQueue({ max: 3 });
    q.add({ key: 'k1', message: 'first' });
    const r2 = q.add({ key: 'k1', message: 'second' });
    assert.equal(r2.deduped, true);
    assert.equal(q.getVisible().length, 1);
  });
  test('adding same key while queued returns deduped=true', () => {
    const q = createToastQueue({ max: 1 });
    q.add({ key: 'k2', message: 'a' }); // visible
    q.add({ key: 'k2', message: 'b' }); // would queue — but deduped
    const r = q.add({ key: 'k2', message: 'b' });
    assert.equal(r.deduped, true);
    assert.equal(q.getQueued().length, 0);
  });
});

describe('createToastQueue — clear', () => {
  test('clear removes all visible and queued items', () => {
    const q = createToastQueue({ max: 2 });
    q.add({ message: 'a' });
    q.add({ message: 'b' });
    q.add({ message: 'c' }); // queued
    q.clear();
    assert.equal(q.getVisible().length, 0);
    assert.equal(q.getQueued().length, 0);
  });
});

// ─── createOwnerCounter ───────────────────────────────────────────────────────

describe('createOwnerCounter — basic lifecycle', () => {
  test('starts at count 0', () => {
    const c = createOwnerCounter();
    assert.equal(c.count(), 0);
  });

  test('first acquire returns true', () => {
    const c = createOwnerCounter();
    assert.equal(c.acquire('x'), true);
  });

  test('second acquire of same owner returns false', () => {
    const c = createOwnerCounter();
    c.acquire('x');
    assert.equal(c.acquire('x'), false);
    assert.equal(c.count(), 1);
  });

  test('release last owner returns true', () => {
    const c = createOwnerCounter();
    c.acquire('x');
    assert.equal(c.release('x'), true);
    assert.equal(c.count(), 0);
  });

  test('release unknown owner returns false', () => {
    const c = createOwnerCounter();
    assert.equal(c.release('nobody'), false);
  });

  test('two owners: release first returns false (not last)', () => {
    const c = createOwnerCounter();
    c.acquire('a');
    c.acquire('b');
    assert.equal(c.release('a'), false);
    assert.equal(c.count(), 1);
    assert.equal(c.release('b'), true);
    assert.equal(c.count(), 0);
  });

  test('each instance is independent', () => {
    const c1 = createOwnerCounter();
    const c2 = createOwnerCounter();
    c1.acquire('shared');
    assert.equal(c2.count(), 0);
  });
});
