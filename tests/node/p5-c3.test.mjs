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

test('C3: pagination snippet uses locale keys and preserves paginate URLs', () => {
  const pag = read('snippets/pagination.liquid');
  assert.match(pag, /paginate\.previous\.url/);
  assert.match(pag, /part\.url/);
  assert.match(pag, /paginate\.next\.url/);
  assert.match(pag, /'pagination\.label' \| t/);
  assert.match(pag, /'pagination\.previous' \| t/);
  assert.match(pag, /'pagination\.next' \| t/);
  assert.match(pag, /'pagination\.page' \| t/);
  assert.match(pag, /'pagination\.current_page' \| t/);
  assert.equal(pag.includes('aria-label="Pagination"'), false);
});

test('C3: facets component strips section_id from injected pagination and chip links', () => {
  const js = read('assets/component--facets.js');
  assert.match(js, /_stripSectionParamsFromLinks\(\)/);
  assert.match(js, /href\.includes\('section_id='\)/);
});

test('C3: main-collection distinguishes filtered-empty (with clear all) from empty collection', () => {
  const col = read('sections/main-collection.liquid');
  assert.match(col, /collection\.all_products_count > 0 or has_active_filters/);
  assert.match(col, /collection\.general\.no_matches_filtered/);
  assert.match(col, /collection\.general\.clear_all/);
  assert.match(col, /collection\.general\.empty_collection/);
});
