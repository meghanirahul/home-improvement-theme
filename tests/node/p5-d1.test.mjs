import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

test('D1: main-search reuses facets snippet and ironwood-facets with search_terms preserved', () => {
  const liquid = read('sections/main-search.liquid');
  assert.match(liquid, /render 'facets'/);
  assert.match(liquid, /results: search/);
  assert.match(liquid, /search_terms: search\.terms/);
  assert.match(liquid, /<ironwood-facets data-section-id="\{\{ section\.id \}\}">/);
  assert.match(liquid, /render 'pagination', paginate: paginate/);
});

test('D1: main-search handles product, page, article, empty-query, and no-result states', () => {
  const liquid = read('sections/main-search.liquid');
  assert.match(liquid, /when 'product'/);
  assert.match(liquid, /when 'page'/);
  assert.match(liquid, /when 'article'/);
  assert.match(liquid, /search\.empty_query/);
  assert.match(liquid, /search\.no_results_html/);
  assert.match(liquid, /search\.no_results_filtered/);
});
