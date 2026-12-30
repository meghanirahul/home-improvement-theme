import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const line = fs.readFileSync(path.join(ROOT, 'snippets/cart-line.liquid'), 'utf8');
const summary = fs.readFileSync(path.join(ROOT, 'snippets/cart-summary.liquid'), 'utf8');

test('R08: line and order discounts render on cart page and drawer snippets', () => {
  assert.match(line, /item\.line_level_discount_allocations/);
  assert.match(line, /allocation\.discount_application\.title/);
  assert.match(summary, /cart\.cart_level_discount_applications/);
  assert.match(summary, /discount\.total_allocated_amount/);
});
