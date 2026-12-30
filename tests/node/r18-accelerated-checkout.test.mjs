import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('R18: accelerated checkout enabled by default on product, featured-product, and cart', () => {
  const cart = read('sections/main-cart.liquid');
  const pdp = read('sections/main-product.liquid');
  const featured = read('sections/featured-product.liquid');
  const block = read('snippets/product-block.liquid');

  assert.match(cart, /content_for_additional_checkout_buttons/);
  assert.match(cart, /"id":\s*"show_accelerated_checkout"[^}]*"default":\s*true/s);
  assert.match(pdp, /"id":\s*"show_dynamic_checkout",\s*"default":\s*true/);
  assert.match(featured, /"id":\s*"show_dynamic_checkout",\s*"default":\s*true/);
  assert.match(block, /form\s*\|\s*payment_button/);
});
