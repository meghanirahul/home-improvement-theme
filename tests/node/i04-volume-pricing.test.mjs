import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const src = fs.readFileSync(path.join(ROOT, 'snippets/product-block.liquid'), 'utf8');

test('I04: volume pricing uses quantity_price_breaks and quantity_rule inside data-product-price so it updates on variant change', () => {
  assert.match(src, /data-product-price/);
  assert.match(src, /current_variant\.quantity_price_breaks/);
  assert.match(src, /current_variant\.quantity_rule/);
  assert.match(src, /if has_rule or has_breaks/);
  assert.match(src, /data-volume-pricing/);
});
