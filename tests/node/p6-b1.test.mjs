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

test('B1: product-specifications renders semantic table with row headers and hides when empty', () => {
  const sec = read('sections/product-specifications.liquid');
  assert.match(sec, /"type": "spec_row"/);
  assert.match(sec, /<table/);
  assert.match(sec, /<th scope="row"/);
  assert.match(sec, /block\.settings\.label != blank and block\.settings\.value != blank/);
  assert.match(sec, /valid_rows > 0 or request\.design_mode/);
  assert.match(sec, /product\.specifications\.editor_hint/);

  const productJson = JSON.parse(read('templates/product.json'));
  assert.equal(productJson.sections.specifications.type, 'product-specifications');
  assert.ok(productJson.order.includes('specifications'));
});
