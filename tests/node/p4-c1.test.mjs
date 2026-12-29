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

const EXPECTED_BLOCK_TYPES = [
  'vendor',
  'title',
  'price',
  'tax_note',
  'variant_picker',
  'quantity_selector',
  'buy_buttons',
  'pickup_availability',
  'complementary',
  'sticky_atc',
  'sku_weight',
  'description',
  'collapsible_row',
  'custom_liquid',
];

const EXPECTED_DATA_ATTRS = [
  'data-product-price',
  'data-section-id',
  'data-product-url',
  'data-product-id',
  'data-update-url="false"',
  'data-label-add',
  'data-label-sold-out',
  'data-label-unavailable',
  'data-label-error',
  'data-label-unconfirmed',
  'data-quantity-action="decrease"',
  'data-quantity-action="increase"',
  'data-cart-url',
  'data-cart-add-url',
  'data-cart-change-url',
  'data-cart-update-url',
  'data-product-form-error',
  'data-unavailable',
  'data-sold-out',
  'data-root-url',
  'data-variant-id',
  'data-pickup-content',
  'data-url',
  'data-recommendations-content',
  'data-sticky-price',
  'data-sticky-submit',
  'data-product-sku-weight',
];

test('C1: snippets/product-block.liquid handles every main-product block type and preserves data attrs', () => {
  const snippet = read('snippets/product-block.liquid');
  for (const type of EXPECTED_BLOCK_TYPES) {
    assert.match(snippet, new RegExp(`when '${type}'`), `Missing block type: ${type}`);
  }
  for (const attr of EXPECTED_DATA_ATTRS) {
    assert.ok(snippet.includes(attr), `Missing data attribute: ${attr}`);
  }
  assert.equal(snippet.includes("when '@app'"), false, '@app must stay in section');
});

test('C1: main-product delegates blocks to product-block snippet and keeps @app in section', () => {
  const section = read('sections/main-product.liquid');
  assert.match(section, /block\.type == '@app'[\s\S]*?render block/);
  assert.match(section, /render 'product-block'/);
  assert.match(section, /data-variant-state/);
});
