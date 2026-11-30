/**
 * ui-logic-2i.test.mjs
 *
 * Tests for firstSelectedIndex() added in batch 2i.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { firstSelectedIndex } from '../../assets/core--ui-logic.js';

test('firstSelectedIndex: empty array returns -1', () => {
  assert.strictEqual(firstSelectedIndex([]), -1);
});

test('firstSelectedIndex: non-array returns -1', () => {
  assert.strictEqual(firstSelectedIndex(null), -1);
  assert.strictEqual(firstSelectedIndex(undefined), -1);
  assert.strictEqual(firstSelectedIndex('string'), -1);
  assert.strictEqual(firstSelectedIndex(42), -1);
});

test('firstSelectedIndex: all falsy returns -1', () => {
  assert.strictEqual(firstSelectedIndex([false, false, false]), -1);
});

test('firstSelectedIndex: one truthy returns its index', () => {
  assert.strictEqual(firstSelectedIndex([false, true, false]), 1);
  assert.strictEqual(firstSelectedIndex([true, false, false]), 0);
  assert.strictEqual(firstSelectedIndex([false, false, true]), 2);
});

test('firstSelectedIndex: several truthy returns FIRST index only', () => {
  assert.strictEqual(firstSelectedIndex([false, true, true]), 1);
  assert.strictEqual(firstSelectedIndex([true, true, false]), 0);
  assert.strictEqual(firstSelectedIndex([true, true, true]), 0);
});
