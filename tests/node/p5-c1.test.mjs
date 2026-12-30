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

test('C1: facets snippet supports list, boolean, price_range, swatch, sort_by, chips, count, and no-JS GET submit', () => {
  const facets = read('snippets/facets.liquid');
  assert.match(facets, /when 'boolean', 'list'/);
  assert.match(facets, /when 'price_range'/);
  assert.match(facets, /filter\.presentation == 'swatch'/);
  assert.match(facets, /value\.swatch\.image/);
  assert.match(facets, /value\.swatch\.color/);
  assert.match(facets, /name="sort_by"/);
  assert.match(facets, /url_to_remove/);
  assert.match(facets, /facets\.clear_all/);
  assert.match(facets, /data-facets-count/);
  assert.match(facets, /method="get"/);
  assert.match(facets, /type="submit"/);
});

test('C1: main-collection renders desktop sidebar, mobile ironwood-drawer, and unique form contexts', () => {
  const col = read('sections/main-collection.liquid');
  assert.match(col, /class="facets__sidebar"/);
  assert.match(col, /<ironwood-drawer id="facets-drawer-\{\{ section\.id \}\}"/);
  assert.match(col, /data-dialog-open="facets-drawer-\{\{ section\.id \}\}"/);
  assert.match(col, /context: 'desktop'/);
  assert.match(col, /context: 'mobile'/);
  assert.match(col, /component--product-card\.css/);
  assert.match(col, /component--drawer\.js/);
  assert.match(col, /section--facets\.css/);
});

test('C1: section--facets.css uses logical properties and no physical left/right/top/bottom props', () => {
  const css = read('assets/section--facets.css');
  assert.doesNotMatch(css, /(?:^|[\s;])(margin|padding)-(left|right|top|bottom)\s*:/m);
  assert.doesNotMatch(css, /(?:^|[\s;])border-(left|right|top|bottom)\s*:/m);
  assert.doesNotMatch(css, /(?:^|[\s;])(width|height)\s*:/m);
});
