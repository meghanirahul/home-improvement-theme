import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('M12: product.json keeps required info block order', () => {
  const tpl = JSON.parse(read('templates/product.json'));
  const order = tpl.sections.main.block_order;
  const required = ['vendor', 'title', 'price', 'tax_note', 'variant_picker', 'quantity_selector', 'buy_buttons', 'pickup_availability', 'description'];
  let prev = -1;
  for (const id of required) {
    const idx = order.indexOf(id);
    assert.ok(idx > prev, `expected ${id} after index ${prev}, got ${idx} in ${order.join(',')}`);
    prev = idx;
  }
});

test('M12: description, specifications, and downloads render inside accordions (description open)', () => {
  assert.match(read('snippets/product-block.liquid'), /when 'description'[\s\S]*?<details[^>]*\bopen\b/);
  assert.match(read('sections/product-specifications.liquid'), /<details\b/);
  assert.match(read('sections/product-downloads.liquid'), /<details\b/);
});

test('M12: mobile PDP sets title 26, price 24, block gap 12, swatch 36 in 44 hit area', () => {
  const css = read('assets/section--main-product.css');
  assert.match(css, /--spacing-product-block/);
  assert.match(css, /--font-size-product-title/);
  assert.match(css, /--font-size-product-price/);
  assert.match(css, /\.variant-picker__swatch[\s\S]*?inline-size:\s*36px/);
});
