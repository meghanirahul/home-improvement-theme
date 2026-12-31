import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  calcDiscountPercent,
  sliceSwatches,
} from '../../assets/core--commerce-logic.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

test('A1: calcDiscountPercent computes real rounded percentage or 0', () => {
  assert.equal(calcDiscountPercent(800, 1000), 20);
  assert.equal(calcDiscountPercent(750, 1000), 25);
  assert.equal(calcDiscountPercent(1000, 1000), 0);
  assert.equal(calcDiscountPercent(1200, 1000), 0);
  assert.equal(calcDiscountPercent(500, 0), 0);
  assert.equal(calcDiscountPercent(null, 1000), 0);
  assert.equal(calcDiscountPercent(1, 10000), 99);
});

test('A1: sliceSwatches caps visible swatches at max and reports overflow', () => {
  assert.deepEqual(sliceSwatches(['a', 'b'], 4), { visible: ['a', 'b'], overflow: 0 });
  assert.deepEqual(sliceSwatches(['a', 'b', 'c', 'd'], 4), { visible: ['a', 'b', 'c', 'd'], overflow: 0 });
  assert.deepEqual(sliceSwatches(['a', 'b', 'c', 'd', 'e', 'f'], 4), {
    visible: ['a', 'b', 'c', 'd'],
    overflow: 2,
  });
  assert.deepEqual(sliceSwatches(null, 4), { visible: [], overflow: 0 });
});

test('A1: settings_schema adds Product cards group with required defaults', () => {
  const schema = JSON.parse(read('config/settings_schema.json'));
  const group = schema.find((entry) => entry.name === 't:settings_schema.product_cards.name');
  assert.ok(group, 'expected Product cards group');
  const byId = Object.fromEntries(group.settings.map((s) => [s.id, s]));
  assert.equal(byId.product_card_image_ratio.default, '1/1');
  assert.equal(byId.product_card_show_secondary_image.default, false);
  assert.equal(byId.product_card_show_vendor.default, false);
  assert.equal(byId.product_card_show_sale_percentage.default, true);
  assert.equal(byId.product_card_show_swatches.default, true);
});

test('A1: product-card supports ratio, lazy fine-pointer hover image, sale %, swatches max 4 + overflow', () => {
  const card = read('snippets/product-card.liquid');
  const css = read('assets/component--product-card.css');
  assert.match(card, /settings\.product_card_image_ratio/);
  assert.match(card, /settings\.product_card_show_secondary_image/);
  assert.match(card, /settings\.product_card_show_vendor/);
  assert.match(card, /settings\.product_card_show_sale_percentage/);
  assert.match(card, /settings\.product_card_show_swatches/);
  assert.match(card, /loading: 'lazy'/);
  assert.match(card, /product\.badges\.sale_percent/);
  assert.match(card, /limit: card_swatches_max/);
  assert.match(card, /product\.card\.swatch_overflow/);
  assert.match(css, /@media \(hover: hover\) and \(pointer: fine\)/);
  assert.match(css, /--card-ratio/);
});
