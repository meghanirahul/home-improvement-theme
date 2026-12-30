import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import * as uiLogic from '../../assets/core--ui-logic.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

const makeItems = (n, activeIndices = []) => {
  const activeSet = new Set(activeIndices);
  return Array.from({ length: n }, (_, i) => ({ active: activeSet.has(i) }));
};

test('B04: partitionFacetValues handles 0, 1, 8, 9, 60 items and active beyond limit', () => {
  assert.equal(typeof uiLogic.partitionFacetValues, 'function', 'partitionFacetValues must be exported');
  const fn = uiLogic.partitionFacetValues;

  // 0 values
  assert.deepEqual(fn(makeItems(0)), { hiddenIndices: [], hiddenCount: 0, showToggle: false });
  // 1 value
  assert.deepEqual(fn(makeItems(1)), { hiddenIndices: [], hiddenCount: 0, showToggle: false });
  // 8 values (exact limit)
  assert.deepEqual(fn(makeItems(8)), { hiddenIndices: [], hiddenCount: 0, showToggle: false });
  // 9 values (1 hidden)
  assert.deepEqual(fn(makeItems(9)), { hiddenIndices: [8], hiddenCount: 1, showToggle: true });
  // 9 values with #9 active -> nothing hidden, no toggle
  assert.deepEqual(fn(makeItems(9, [8])), { hiddenIndices: [], hiddenCount: 0, showToggle: false });
  // 60 values with #20 and #55 active -> 50 hidden, active NOT in hiddenIndices
  const res60 = fn(makeItems(60, [20, 55]));
  assert.equal(res60.hiddenCount, 50);
  assert.equal(res60.showToggle, true);
  assert.equal(res60.hiddenIndices.includes(20), false);
  assert.equal(res60.hiddenIndices.includes(55), false);
  // 60 values expanded -> showToggle stays true for "Show less", hiddenIndices empty
  const res60Exp = fn(makeItems(60, [20, 55]), { expanded: true });
  assert.deepEqual(res60Exp.hiddenIndices, []);
  assert.equal(res60Exp.hiddenCount, 50);
  assert.equal(res60Exp.showToggle, true);
});

test('B04: facets.liquid renders all items unhidden by default (no-JS) with JS toggle hook', () => {
  const facets = read('snippets/facets.liquid');
  assert.match(facets, /data-facets-list/);
  assert.match(facets, /data-facet-item/);
  assert.match(facets, /data-facets-toggle/);
  assert.match(facets, /facets\.show_more/);
  assert.match(facets, /facets\.show_less/);
});

test('B04: section--facets.css wraps very long value names cleanly', () => {
  const css = read('assets/section--facets.css');
  assert.match(css, /\.facets__value-label\s*\{[^}]*overflow-wrap:\s*anywhere/s);
  assert.match(css, /\.facets__show-more/);
});
