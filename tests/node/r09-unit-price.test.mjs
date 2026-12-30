import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const price = fs.readFileSync(path.join(ROOT, 'snippets/price.liquid'), 'utf8');
const line = fs.readFileSync(path.join(ROOT, 'snippets/cart-line.liquid'), 'utf8');

test('R09: unit price renders in shared price snippet and cart-line snippet', () => {
  assert.match(price, /unit_price_measurement/);
  assert.match(price, /unit_price\s*\|\s*money/);
  assert.match(line, /item\.unit_price_measurement/);
  assert.match(line, /item\.unit_price\s*\|\s*money/);
});
