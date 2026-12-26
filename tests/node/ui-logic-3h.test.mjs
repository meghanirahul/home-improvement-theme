import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeArrowKey, nextMegaPanel } from '../../assets/core--ui-logic.js';

test('normalizeArrowKey: rtl swaps ArrowLeft to ArrowRight', () => {
  assert.equal(normalizeArrowKey('ArrowLeft', 'rtl'), 'ArrowRight');
});

test('normalizeArrowKey: rtl swaps ArrowRight to ArrowLeft', () => {
  assert.equal(normalizeArrowKey('ArrowRight', 'rtl'), 'ArrowLeft');
});

test('normalizeArrowKey: ltr leaves ArrowLeft and ArrowRight unchanged', () => {
  assert.equal(normalizeArrowKey('ArrowLeft', 'ltr'), 'ArrowLeft');
  assert.equal(normalizeArrowKey('ArrowRight', 'ltr'), 'ArrowRight');
});

test('normalizeArrowKey: vertical and navigation keys unchanged in rtl', () => {
  assert.equal(normalizeArrowKey('ArrowUp', 'rtl'), 'ArrowUp');
  assert.equal(normalizeArrowKey('ArrowDown', 'rtl'), 'ArrowDown');
  assert.equal(normalizeArrowKey('Home', 'rtl'), 'Home');
  assert.equal(normalizeArrowKey('End', 'rtl'), 'End');
  assert.equal(normalizeArrowKey('Enter', 'rtl'), 'Enter');
});

test('normalizeArrowKey: unknown dir leaves keys unchanged', () => {
  assert.equal(normalizeArrowKey('ArrowLeft', 'auto'), 'ArrowLeft');
  assert.equal(normalizeArrowKey('ArrowRight', ''), 'ArrowRight');
  assert.equal(normalizeArrowKey('ArrowLeft', undefined), 'ArrowLeft');
  assert.equal(normalizeArrowKey('ArrowRight', null), 'ArrowRight');
});

test('normalizeArrowKey: non-string key returned unchanged without throwing', () => {
  assert.equal(normalizeArrowKey(null, 'rtl'), null);
  assert.equal(normalizeArrowKey(undefined, 'rtl'), undefined);
  assert.equal(normalizeArrowKey(37, 'rtl'), 37);
  const obj = { code: 'ArrowLeft' };
  assert.equal(normalizeArrowKey(obj, 'rtl'), obj);
});

test('normalizeArrowKey: rtl ArrowLeft in rail enters pane via nextMegaPanel', () => {
  const key = normalizeArrowKey('ArrowLeft', 'rtl');
  const res = nextMegaPanel({ count: 3, active: 1, zone: 'rail' }, { type: 'key', key });
  assert.deepEqual(res, { active: 1, zone: 'pane', focus: 'pane', tabbable: 1 });
});

test('normalizeArrowKey: rtl ArrowRight in pane returns to rail via nextMegaPanel', () => {
  const key = normalizeArrowKey('ArrowRight', 'rtl');
  const res = nextMegaPanel({ count: 3, active: 1, zone: 'pane' }, { type: 'key', key });
  assert.deepEqual(res, { active: 1, zone: 'rail', focus: 'rail', tabbable: 1 });
});

test('normalizeArrowKey: rtl ArrowRight in rail is a no-op via nextMegaPanel', () => {
  const key = normalizeArrowKey('ArrowRight', 'rtl');
  const res = nextMegaPanel({ count: 3, active: 1, zone: 'rail' }, { type: 'key', key });
  assert.deepEqual(res, { active: 1, zone: 'rail', focus: null, tabbable: 1 });
});
