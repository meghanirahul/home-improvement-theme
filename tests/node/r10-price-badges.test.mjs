import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const price = fs.readFileSync(path.join(ROOT, 'snippets/price.liquid'), 'utf8');
const card = fs.readFileSync(path.join(ROOT, 'snippets/product-card.liquid'), 'utf8');

test('R10: price range when price_varies, compare-at price, and consistent sale/sold-out badges', () => {
  assert.match(price, /product\.price_varies/);
  assert.match(price, /compare_at_price/);
  assert.match(card, /is_sold_out/);
  assert.match(card, /is_sold_out\s*==\s*false\s+and\s+card_variant\.compare_at_price/);
});
