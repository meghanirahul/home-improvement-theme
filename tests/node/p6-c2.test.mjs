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

test('C2: featured-collection uses shared product-card, quick add/view host scripts, view all, placeholder, and preset', () => {
  const sec = read('sections/featured-collection.liquid');
  assert.match(sec, /"type": "collection"/);
  assert.match(sec, /"id": "products_to_show"/);
  assert.match(sec, /"id": "columns_desktop"/);
  assert.match(sec, /render 'product-card'/);
  assert.match(sec, /component--quick-view\.js/);
  assert.match(sec, /component--product-form\.js/);
  assert.match(sec, /placeholder_svg_tag/);
  assert.match(sec, /"presets"/);
});
