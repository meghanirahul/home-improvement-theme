import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { quickAddMode } from '../../assets/core--commerce-logic.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

test('B3: quickAddMode classifies add, choose, and none accurately', () => {
  assert.equal(quickAddMode({ available: true, variantsCount: 1, giftCard: false, requiresSellingPlan: false }), 'add');
  assert.equal(quickAddMode({ available: true, variantsCount: 2, giftCard: false, requiresSellingPlan: false }), 'choose');
  assert.equal(quickAddMode({ available: true, variantsCount: 1, giftCard: true, requiresSellingPlan: false }), 'choose');
  assert.equal(quickAddMode({ available: true, variantsCount: 1, giftCard: false, requiresSellingPlan: true }), 'choose');
  assert.equal(quickAddMode({ available: false, variantsCount: 1, giftCard: false, requiresSellingPlan: false }), 'none');
  assert.equal(quickAddMode({ available: false, variantsCount: 3, giftCard: true, requiresSellingPlan: false }), 'none');
  assert.equal(quickAddMode(null), 'none');
});

test('B3: product-card reuses ironwood-product-form with unique id, min qty, alert error, and accessible title', () => {
  const liquid = read('snippets/product-card.liquid');
  assert.match(liquid, /<ironwood-product-form\b/);
  assert.match(liquid, /form 'product',\s*product,\s*id:\s*qa_form_id/);
  assert.match(liquid, /qa_form_id = 'quick-add-' \| append: card_section_id \| append: '-' \| append: product\.id/);
  assert.match(liquid, /card_variant\.quantity_rule\.min \| default: 1/);
  assert.match(liquid, /role="alert"[^>]*data-product-form-error/);
  assert.match(liquid, /product\.quick_add\.add_with_title/);
  assert.match(liquid, /product\.quick_add\.choose_options/);
  assert.match(liquid, /product\.variants\.size == 1/);
  assert.match(liquid, /product\.gift_card\? == false/);
  assert.match(liquid, /product\.requires_selling_plan == false/);
});

test('B3: quick-add wrapper stacks above stretched card link', () => {
  const css = read('assets/component--product-card.css');
  assert.match(css, /\.product-card__quick-add\s*\{[\s\S]*?position:\s*relative;[\s\S]*?z-index:\s*calc\(var\(--z-raised\) \+ 1\);/);
  assert.match(css, /\.product-card__quick-add-btn\s*\{[\s\S]*?min-block-size:\s*44px;/);
});

test('B3: collection, search, and recommendations expose show_quick_add (default true) and pass it to product-card', () => {
  for (const file of [
    'sections/main-collection.liquid',
    'sections/main-search.liquid',
    'sections/product-recommendations.liquid',
  ]) {
    const src = read(file);
    assert.match(src, /"id":\s*"show_quick_add"[\s\S]*?"default":\s*true/, `${file} missing show_quick_add default true`);
    assert.match(src, /show_quick_add:\s*section\.settings\.show_quick_add/, `${file} must pass show_quick_add`);
    assert.match(src, /section_id:\s*section\.id/, `${file} must pass section_id`);
    assert.match(src, /component--product-form\.js/, `${file} must load component--product-form.js`);
  }
});
