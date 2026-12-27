/**
 * ui-logic-3j.test.mjs - unit tests for nextOptionIndex (Batch 3J.3).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { nextOptionIndex } from '../../assets/core--ui-logic.js';

test('nextOptionIndex: ArrowDown moves +1', () => {
  assert.equal(nextOptionIndex(4, 1, 'ArrowDown'), 2);
});

test('nextOptionIndex: ArrowDown clamps at count - 1 (no wrap)', () => {
  assert.equal(nextOptionIndex(4, 3, 'ArrowDown'), 3);
});

test('nextOptionIndex: ArrowUp moves -1', () => {
  assert.equal(nextOptionIndex(4, 2, 'ArrowUp'), 1);
});

test('nextOptionIndex: ArrowUp clamps at 0 (no wrap)', () => {
  assert.equal(nextOptionIndex(4, 0, 'ArrowUp'), 0);
});

test('nextOptionIndex: Home jumps to 0', () => {
  assert.equal(nextOptionIndex(5, 4, 'Home'), 0);
});

test('nextOptionIndex: End jumps to count - 1', () => {
  assert.equal(nextOptionIndex(5, 1, 'End'), 4);
});

test('nextOptionIndex: count <= 0 or non-integer returns -1', () => {
  assert.equal(nextOptionIndex(0, 0, 'ArrowDown'), -1);
  assert.equal(nextOptionIndex(-3, 0, 'Home'), -1);
  assert.equal(nextOptionIndex(NaN, 0, 'End'), -1);
});

test('nextOptionIndex: unknown key returns index unchanged', () => {
  assert.equal(nextOptionIndex(4, 2, 'Enter'), 2);
  assert.equal(nextOptionIndex(4, 1, 'ArrowRight'), 1);
});

test('nextOptionIndex: non-integer or NaN index returns index unchanged', () => {
  assert.ok(Number.isNaN(nextOptionIndex(4, NaN, 'ArrowDown')));
  assert.equal(nextOptionIndex(4, 1.5, 'ArrowDown'), 1.5);
  assert.equal(nextOptionIndex(4, null, 'Home'), null);
});

test('nextOptionIndex: non-string key returns index unchanged without throwing', () => {
  assert.equal(nextOptionIndex(4, 2, null), 2);
  assert.equal(nextOptionIndex(4, 2, undefined), 2);
  assert.equal(nextOptionIndex(4, 2, 40), 2);
});
