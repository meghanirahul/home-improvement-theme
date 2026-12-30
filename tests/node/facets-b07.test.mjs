import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('B07: main-collection and main-search expose filter_layout setting (sidebar default, horizontal, drawer)', () => {
  for (const file of ['sections/main-collection.liquid', 'sections/main-search.liquid']) {
    const src = read(file);
    assert.match(src, /"id":\s*"filter_layout"/, `${file} missing filter_layout setting`);
    assert.match(src, /"value":\s*"sidebar"/, `${file} missing sidebar option`);
    assert.match(src, /"value":\s*"horizontal"/, `${file} missing horizontal option`);
    assert.match(src, /"value":\s*"drawer"/, `${file} missing drawer option`);
    assert.match(src, /data-filter-layout=/, `${file} missing data-filter-layout hook`);
    assert.match(src, /facets-layout--/, `${file} missing facets-layout modifier`);
  }
});

test('B07: component--facets closes horizontal dropdowns on outside click and Escape', () => {
  const js = read('assets/component--facets.js');
  assert.match(js, /data-filter-layout/);
  assert.match(js, /horizontal/);
  assert.match(js, /Escape/);
  assert.match(js, /_closeHorizontalDropdowns|closeDropdown/);
});

test('B07: section--facets.css styles horizontal dropdown and drawer-only layouts logically', () => {
  const css = read('assets/section--facets.css');
  assert.match(css, /\.facets-layout--horizontal/);
  assert.match(css, /\.facets-layout--drawer/);
});
