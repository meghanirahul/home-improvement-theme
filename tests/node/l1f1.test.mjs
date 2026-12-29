import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { buyState } from '../../assets/core--commerce-logic.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

// ─── F1.1 Variant pending/failure ─────────────────────────────────────────────

test('F1.1: variant-picker sets data-pending, aria-busy, clears id with change, and restores committed state on error', () => {
  const src = read('assets/component--variant-picker.js');
  assert.match(src, /buyState\(\{\s*pending:\s*true\s*\}\)/);
  assert.match(src, /setAttribute\('data-pending',\s*''\)/);
  assert.match(src, /setAttribute\('aria-busy',\s*'true'\)/);
  assert.match(src, /idInput\.value\s*=\s*'';\s*\r?\n\s*idInput\.dispatchEvent\(new Event\('change'/);
  assert.match(src, /removeAttribute\('data-pending'\)/);
  assert.match(src, /removeAttribute\('aria-busy'\)/);
  assert.match(src, /_restoreCommitted\(\)/);
  assert.match(src, /this\._seq\.isCurrent\(token\)/);
  assert.match(src, /data-label-error/);
  assert.match(src, /\[data-product-form-error\]/);
});

test('F1.1: product-form blocks submit when data-pending or id empty before drawer check, and finally guards pending', () => {
  const src = read('assets/component--product-form.js');
  const pendingIdx = src.indexOf("hasAttribute('data-pending')");
  const drawerIdx = src.indexOf('this._drawer()');
  assert.ok(pendingIdx > -1 && drawerIdx > -1 && pendingIdx < drawerIdx);
  assert.match(src, /finally\s*\{[\s\S]*?hasAttribute\('data-pending'\)/);
  assert.match(src, /btn\.disabled\s*=\s*true;/);
});

test('F1.1: main-product passes data-label-error and en.default.json defines variant_error', () => {
  const liquid = read('sections/main-product.liquid');
  assert.match(liquid, /data-label-error="\{\{\s*'product\.buy_buttons\.variant_error'/);
  const locale = JSON.parse(read('locales/en.default.json'));
  assert.equal(locale.product.buy_buttons.variant_error, "Couldn't load that option. Please try again.");
  assert.equal(buyState({ pending: true, variantId: '1', available: true }), 'pending');
});
