import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  pushRecentTerm,
  highlightMatchSegments,
  parsePopularSearches,
} from '../../assets/core--ui-logic.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

test('A3: pushRecentTerm deduplicates case-insensitively, keeps newest first, caps at 5', () => {
  assert.deepEqual(pushRecentTerm(['saw', 'drill'], 'DRILL', 5), ['DRILL', 'saw']);
  assert.deepEqual(pushRecentTerm(['a', 'b', 'c', 'd', 'e'], 'f', 5), ['f', 'a', 'b', 'c', 'd']);
  assert.deepEqual(pushRecentTerm(['a'], '   ', 5), ['a']);
  assert.deepEqual(pushRecentTerm(null, 'hammer', 5), ['hammer']);
});

test('A3: highlightMatchSegments splits case-insensitively without HTML injection', () => {
  assert.deepEqual(highlightMatchSegments('Cordless Drill Set', 'drill'), [
    { text: 'Cordless ', match: false },
    { text: 'Drill', match: true },
    { text: ' Set', match: false },
  ]);
  assert.deepEqual(highlightMatchSegments('<b>Drill</b>', 'drill'), [
    { text: '<b>', match: false },
    { text: 'Drill', match: true },
    { text: '</b>', match: false },
  ]);
  assert.deepEqual(highlightMatchSegments('Hammer', ''), [
    { text: 'Hammer', match: false },
  ]);
});

test('A3: parsePopularSearches trims, deduplicates, and caps list', () => {
  assert.deepEqual(parsePopularSearches('Drills, saws, DRILLS, , Lighting'), [
    'Drills',
    'saws',
    'Lighting',
  ]);
  assert.deepEqual(parsePopularSearches(''), []);
});

test('A3: predictive-search uses core--cache, core--storage, core--privacy, safe highlight, and Clear', () => {
  const js = read('assets/component--predictive-search.js');
  const header = read('sections/header.liquid');
  const layout = read('layout/theme.liquid');
  assert.match(js, /from '@ironwood\/core--cache'/);
  assert.match(js, /from '@ironwood\/core--storage'/);
  assert.match(js, /from '@ironwood\/core--privacy'/);
  assert.match(js, /from '@ironwood\/core--ui-logic'/);
  assert.match(js, /canPersistNonEssential\(\)/);
  assert.match(js, /highlightMatchSegments\(/);
  assert.match(js, /createElement\('mark'\)/);
  assert.match(js, /data-predictive-clear-recent/);
  assert.match(header, /"id": "popular_searches"/);
  assert.match(layout, /"@ironwood\/core--cache"/);
  assert.match(layout, /"@ironwood\/core--privacy"/);
  assert.match(layout, /"@ironwood\/core--storage"/);
});
