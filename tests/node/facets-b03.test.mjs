import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import * as uiLogic from '../../assets/core--ui-logic.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('B03: shouldFacetGroupOpen handles none, first, all, and active override', () => {
  assert.equal(typeof uiLogic.shouldFacetGroupOpen, 'function', 'shouldFacetGroupOpen must be exported');
  const fn = uiLogic.shouldFacetGroupOpen;
  assert.equal(fn('none', 0, false), false);
  assert.equal(fn('none', 1, false), false);
  assert.equal(fn('none', 2, true), true);
  assert.equal(fn('first', 0, false), true);
  assert.equal(fn('first', 1, false), false);
  assert.equal(fn('first', 3, true), true);
  assert.equal(fn('all', 0, false), true);
  assert.equal(fn('all', 5, false), true);
  assert.equal(fn('unknown', 0, false), false);
  assert.equal(fn(undefined, 0, true), true);
});

test('B03: facets.liquid closes groups by default, opens active, renders chevron and count', () => {
  const facets = read('snippets/facets.liquid');
  assert.doesNotMatch(facets, /forloop\.index\s*<=\s*3/, 'groups must not default first 3 open');
  assert.match(facets, /open_groups/);
  assert.match(facets, /facets__summary-chevron/);
  assert.match(facets, /chevron-down/);
  assert.match(facets, /facets__summary-count/);
});

test('B03: main-collection and main-search expose open_filter_groups setting defaulting to none', () => {
  for (const file of ['sections/main-collection.liquid', 'sections/main-search.liquid']) {
    const src = read(file);
    assert.match(src, /"id":\s*"open_filter_groups"/, `${file} missing open_filter_groups setting`);
    assert.match(src, /"default":\s*"none"/, `${file} open_filter_groups must default to none`);
    assert.match(src, /open_groups:\s*section\.settings\.open_filter_groups/, `${file} must pass open_groups`);
  }
});
