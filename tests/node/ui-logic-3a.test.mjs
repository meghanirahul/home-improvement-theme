/**
 * ui-logic-3a.test.mjs — Pure-logic unit tests for Phase 3A helpers.
 * Covers: nextMenuState (mega menu disclosure transitions).
 */

import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { nextMenuState } from '../../assets/core--ui-logic.js';

describe('nextMenuState', () => {
  test('toggle opens closed menu', () => {
    assert.equal(nextMenuState(-1, 'toggle', 0), 0);
    assert.equal(nextMenuState(-1, 'toggle', 2), 2);
  });

  test('toggle closes currently open menu when targeting same index', () => {
    assert.equal(nextMenuState(1, 'toggle', 1), -1);
  });

  test('toggle switches directly to another menu index', () => {
    assert.equal(nextMenuState(0, 'toggle', 2), 2);
  });

  test('open sets target index and stays idempotent', () => {
    assert.equal(nextMenuState(-1, 'open', 3), 3);
    assert.equal(nextMenuState(3, 'open', 3), 3);
    assert.equal(nextMenuState(3, 'open', 1), 1);
  });

  test('close / escape / outside always return -1', () => {
    assert.equal(nextMenuState(2, 'close'), -1);
    assert.equal(nextMenuState(0, 'escape'), -1);
    assert.equal(nextMenuState(1, 'outside'), -1);
    assert.equal(nextMenuState(-1, 'escape'), -1);
  });

  test('invalid targetIndex preserves normalized current state', () => {
    assert.equal(nextMenuState(2, 'toggle', -1), 2);
    assert.equal(nextMenuState(2, 'open', NaN), 2);
    assert.equal(nextMenuState(-5, 'toggle', -1), -1);
    assert.equal(nextMenuState(1, 'unknown', 0), 1);
  });
});
