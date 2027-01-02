import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { shouldShowStickyAtc } from '../../assets/core--ui-logic.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

test('B4/D08: shouldShowStickyAtc shows whenever main button is off screen (above or below) with no overlay', () => {
  assert.equal(shouldShowStickyAtc({ targetBottom: -10, isIntersecting: false, overlayOpen: false }), true);
  assert.equal(shouldShowStickyAtc({ targetBottom: 0, isIntersecting: false, overlayOpen: false }), true);
  assert.equal(shouldShowStickyAtc({ targetBottom: 900, isIntersecting: false, overlayOpen: false }), true);
  assert.equal(shouldShowStickyAtc({ targetBottom: -10, isIntersecting: true, overlayOpen: false }), false);
  assert.equal(shouldShowStickyAtc({ targetBottom: 400, isIntersecting: true, overlayOpen: false }), false);
  assert.equal(shouldShowStickyAtc({ targetBottom: -10, isIntersecting: false, overlayOpen: true }), false);
  assert.equal(shouldShowStickyAtc({ targetBottom: 900, isIntersecting: false, overlayOpen: true }), false);
  assert.equal(shouldShowStickyAtc({ targetBottom: NaN, isIntersecting: false, overlayOpen: false }), false);
  assert.equal(shouldShowStickyAtc(null), false);
});

test('B4: component--sticky-atc mirrors main form via requestSubmit with no second form, inert, scroll-padding-bottom, and cleanup', () => {
  const js = read('assets/component--sticky-atc.js');
  assert.match(js, /from '@ironwood\/core--base-element'/);
  assert.match(js, /from '@ironwood\/core--events'/);
  assert.match(js, /from '@ironwood\/core--ui-logic'/);
  assert.match(js, /shouldShowStickyAtc\(/);
  assert.match(js, /requestSubmit\(\)/);
  assert.match(js, /new IntersectionObserver\(/);
  assert.match(js, /new MutationObserver\(/);
  assert.match(js, /EVENTS\.DRAWER_OPENED/);
  assert.match(js, /EVENTS\.DIALOG_OPENED/);
  assert.match(js, /setAttribute\('inert', ''\)/);
  assert.match(js, /scrollPaddingBottom/);
  assert.match(js, /disconnectedCallback\(\)/);
});

test('B4: sticky ATC CSS has safe-area padding, z-sticky, logical props, and reduced motion', () => {
  const css = read('assets/section--main-product.css');
  assert.match(css, /\.sticky-atc\s*\{[\s\S]*?z-index:\s*var\(--z-sticky\);/);
  assert.match(css, /env\(safe-area-inset-bottom/);
  assert.match(css, /\.sticky-atc\[data-sticky-visible\]/);
  assert.match(css, /prefers-reduced-motion:\s*reduce[\s\S]*?\.sticky-atc/);
});

test('B4: main-product has sticky_atc block with no second form, and product.json defaults to phone-only (M13)', () => {
  const liquid = read('sections/main-product.liquid');
  const productBlock = read('snippets/product-block.liquid');
  assert.match(productBlock, /when 'sticky_atc'/);
  assert.match(productBlock, /<ironwood-sticky-atc\b[\s\S]*?inert/);
  assert.doesNotMatch(productBlock.slice(productBlock.indexOf("when 'sticky_atc'"), productBlock.indexOf('</ironwood-sticky-atc>')), /<form\b|form 'product'/);
  assert.match(liquid, /component--sticky-atc\.js/);
  const productJson = JSON.parse(read('templates/product.json'));
  assert.equal(productJson.sections.main.block_order.includes('sticky_atc'), true);
  assert.equal(productJson.sections.main.blocks.sticky_atc?.settings?.show_on, 'phone');
});
