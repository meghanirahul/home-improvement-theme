import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { buildQuickViewUrl } from '../../assets/core--commerce-logic.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

test('E1: buildQuickViewUrl sets section_id=quick-view and preserves existing params', () => {
  assert.equal(
    buildQuickViewUrl('/products/hammer-drill?variant=42'),
    '/products/hammer-drill?variant=42&section_id=quick-view'
  );
  assert.equal(
    buildQuickViewUrl('/en-in/products/gift-card'),
    '/en-in/products/gift-card?section_id=quick-view'
  );
});

test('E1: buildQuickViewUrl rejects blank, protocol-relative, and cross-origin URLs', () => {
  assert.equal(buildQuickViewUrl(''), null);
  assert.equal(buildQuickViewUrl('   '), null);
  assert.equal(buildQuickViewUrl('//evil.example/products/x'), null);
  assert.equal(buildQuickViewUrl('https://evil.example/products/x'), null);
});

test('E1: quick-view section reuses product-block, disables URL updates, has no scripts, and scopes IDs', () => {
  const sec = read('sections/quick-view.liquid');
  assert.match(sec, /id="\{\{ section\.id \}\}-root"/);
  assert.match(sec, /data-update-url="false"/);
  assert.match(sec, /update_url: false/);
  assert.match(sec, /block_type: 'title'/);
  assert.match(sec, /block_type: 'price'/);
  assert.match(sec, /block_type: 'variant_picker'/);
  assert.match(sec, /block_type: 'quantity_selector'/);
  assert.match(sec, /block_type: 'buy_buttons'/);
  assert.match(sec, /show_gift_card_recipient: true/);
  assert.equal(sec.includes('<script'), false);
});

test('E1: Choose options link stays PDP link without JS and hands off focus after cart add', () => {
  const card = read('snippets/product-card.liquid');
  const qv = read('assets/component--quick-view.js');
  const form = read('assets/component--product-form.js');
  const dialog = read('assets/component--dialog.js');
  const col = read('sections/main-collection.liquid');
  const search = read('sections/main-search.liquid');

  assert.match(card, /<a\s+href="\{\{ product\.url \}\}"[\s\S]*data-quick-view-trigger/);
  assert.match(qv, /from '@ironwood\/core--base-element'/);
  assert.match(qv, /from '@ironwood\/core--commerce-logic'/);
  assert.match(qv, /window\.location\.assign\(productUrl\)/);
  assert.match(qv, /closeForCart\(\)/);
  assert.match(qv, /restoreFocus: false/);
  assert.match(form, /closeForCart/);
  assert.match(dialog, /restoreFocus = true/);
  assert.match(col, /component--quick-view\.js/);
  assert.match(search, /component--quick-view\.js/);
});
