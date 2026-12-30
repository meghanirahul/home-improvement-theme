import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildPredictiveSearchUrl } from '../../assets/core--commerce-logic.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

test('D2: buildPredictiveSearchUrl builds locale-aware section URL with all resource types', () => {
  const url = buildPredictiveSearchUrl('/search/suggest', 'drill bit');
  assert.ok(url);
  const parsed = new URL(url, 'https://ironwood.local');
  assert.equal(parsed.pathname, '/search/suggest');
  assert.equal(parsed.searchParams.get('q'), 'drill bit');
  assert.equal(parsed.searchParams.get('section_id'), 'predictive-search');
  assert.equal(parsed.searchParams.get('resources[type]'), 'product,collection,page,article,query');
});

test('D2: buildPredictiveSearchUrl returns null for blank queries or invalid URLs', () => {
  assert.equal(buildPredictiveSearchUrl('/search/suggest', ''), null);
  assert.equal(buildPredictiveSearchUrl('/search/suggest', '   '), null);
  assert.equal(buildPredictiveSearchUrl('', 'drill'), null);
  assert.equal(buildPredictiveSearchUrl('//evil.example/search/suggest', 'drill'), null);
  assert.equal(buildPredictiveSearchUrl('https://evil.example/search/suggest', 'drill'), null);
});

test('D2: predictive-search section renders all 5 resource types with no scripts', () => {
  const sec = read('sections/predictive-search.liquid');
  assert.match(sec, /predictive_search\.performed/);
  assert.match(sec, /predictive_search\.resources\.queries/);
  assert.match(sec, /predictive_search\.resources\.products/);
  assert.match(sec, /predictive_search\.resources\.collections/);
  assert.match(sec, /predictive_search\.resources\.pages/);
  assert.match(sec, /predictive_search\.resources\.articles/);
  assert.match(sec, /role="listbox"/);
  assert.match(sec, /role="option"/);
  assert.equal(sec.includes('<script'), false);
});

test('D2: header wires dialog, real GET form, ARIA combobox, and default-on setting', () => {
  const header = read('sections/header.liquid');
  assert.match(header, /"id": "predictive_search_enabled"/);
  assert.match(header, /"default": true/);
  assert.match(header, /<ironwood-dialog id="predictive-search-dialog">/);
  assert.match(header, /action="\{\{ routes\.search_url \}\}" method="get"/);
  assert.match(header, /role="combobox"/);
  assert.match(header, /data-predictive-search-open/);
  assert.match(header, /component--predictive-search\.js/);
  assert.match(header, /aria-live="polite"[^>]*data-predictive-live/);
});

test('D2: component--predictive-search handles debounce, abort, arrows, Enter, Escape, and fallback', () => {
  const js = read('assets/component--predictive-search.js');
  assert.match(js, /from '@ironwood\/core--base-element'/);
  assert.match(js, /from '@ironwood\/core--commerce-logic'/);
  assert.match(js, /buildPredictiveSearchUrl\(/);
  assert.match(js, /createSequence\(\)/);
  assert.match(js, /new AbortController\(\)/);
  assert.match(js, /setTimeout\(/);
  assert.match(js, /'ArrowDown'/);
  assert.match(js, /'ArrowUp'/);
  assert.match(js, /'Enter'/);
  assert.match(js, /'Escape'/);
  assert.match(js, /aria-activedescendant/);
  assert.match(js, /_clearResults\(\)/);
});
