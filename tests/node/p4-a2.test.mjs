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

test('A2: main-product emits data-unavailable when no variant and data-sold-out when unavailable', () => {
  const liquid = read('snippets/product-block.liquid');
  assert.match(liquid, /current_variant == nil[\s\S]*?disabled data-unavailable/);
  assert.match(liquid, /current_variant\.available == false[\s\S]*?disabled data-sold-out/);
  assert.match(liquid, /product\.buy_buttons\.unavailable/);
  assert.match(liquid, /product\.buy_buttons\.sold_out/);
});

test('A2: section--main-product.css hides .shopify-payment-button for sold-out, unavailable, and pending', () => {
  const css = read('assets/section--main-product.css');
  assert.match(css, /\.main-product__submit\[data-sold-out\]\s*~\s*\.shopify-payment-button/);
  assert.match(css, /\.main-product__submit\[data-unavailable\]\s*~\s*\.shopify-payment-button/);
  assert.match(css, /\.main-product__submit\[data-pending\]\s*~\s*\.shopify-payment-button/);
  assert.match(css, /display:\s*none;/);
});

test('A2: disabled payment button is visually styled as disabled', () => {
  const css = read('assets/section--main-product.css');
  assert.match(css, /\.shopify-payment-button__button\[disabled\][\s\S]*?opacity:\s*0\.5;/);
  assert.match(css, /cursor:\s*not-allowed;/);
});
