import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { buyState } from '../../assets/core--commerce-logic.js';
import { quantityEvents } from '../../assets/core--ui-logic.js';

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
  const liquid = read('snippets/product-block.liquid');
  assert.match(liquid, /data-label-error="\{\{\s*'product\.buy_buttons\.variant_error'/);
  const locale = JSON.parse(read('locales/en.default.json'));
  assert.equal(locale.product.buy_buttons.variant_error, "Couldn't load that option. Please try again.");
  assert.equal(buyState({ pending: true, variantId: '1', available: true }), 'pending');
});

// ─── F1.2 Lost add response + raw errors ──────────────────────────────────────

test('F1.2: core--cart uses addOutcome and never falls back to res.error', () => {
  const src = read('assets/core--cart.js');
  assert.match(src, /addOutcome\(\{/);
  assert.doesNotMatch(src, /const before\s*=\s*variantId && lastCart/);
  assert.doesNotMatch(src, /\{\s*description:\s*res\?\.error\s*\}/);
  assert.doesNotMatch(src, /emitError\([^)]*res\?\.error/);
  assert.match(src, /errorBody\s*=\s*res\?\.data\s*\?\?\s*null;/);
});

test('F1.2: product-form handles status unknown with data-label-unconfirmed and en.default.json defines add_unconfirmed', () => {
  const src = read('assets/component--product-form.js');
  assert.match(src, /data-label-unconfirmed/);
  assert.match(src, /res\.status\s*===\s*'unknown'/);
  const liquid = read('snippets/product-block.liquid');
  assert.match(liquid, /data-label-unconfirmed="\{\{\s*'product\.buy_buttons\.add_unconfirmed'/);
  const locale = JSON.parse(read('locales/en.default.json'));
  assert.equal(
    locale.product.buy_buttons.add_unconfirmed,
    "We couldn't confirm that. Check your cart before adding again."
  );
});

// ─── F1.3 Quantity rules after variant change ─────────────────────────────────

test('F1.3: no assets/component--*.js contains form.id', () => {
  const dir = path.join(ROOT, 'assets');
  const files = fs.readdirSync(dir).filter((f) => f.startsWith('component--') && f.endsWith('.js'));
  assert.ok(files.length > 0);
  const hits = [];
  for (const file of files) {
    const src = read(`assets/${file}`);
    if (/\bform\.id\b/.test(src)) {
      hits.push(`assets/${file}`);
    }
  }
  assert.deepEqual(hits, []);
});

test('F1.3: variant-picker uses form.getAttribute(id), clamps with clampCartQty, and dispatches change', () => {
  const src = read('assets/component--variant-picker.js');
  assert.match(src, /form\.getAttribute\('id'\)/);
  assert.match(src, /clampCartQty\(qtyInput\.value/);
  assert.match(src, /qtyInput\.dispatchEvent\(new Event\('change',\s*\{\s*bubbles:\s*true\s*\}\)\)/);
});

// ─── F1.4 Typed quantity events ───────────────────────────────────────────────

test('F1.4: quantityEvents returns [] for native and [input, change] for button', () => {
  assert.deepEqual(quantityEvents('native'), []);
  assert.deepEqual(quantityEvents('button'), ['input', 'change']);
  assert.deepEqual(quantityEvents('other'), []);
  assert.deepEqual(quantityEvents(undefined), []);
});

test('F1.4: quantity-selector uses quantityEvents and passes native source on native change', () => {
  const src = read('assets/component--quantity-selector.js');
  assert.match(src, /quantityEvents\(source\)/);
  assert.match(src, /this\._applyValue\(clamped,\s*true,\s*'native'\)/);
  assert.match(src, /dispatch\(EVENTS\.QUANTITY_CHANGED/);
});
