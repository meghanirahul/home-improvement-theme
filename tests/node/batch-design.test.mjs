import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(root, rel), 'utf8');

// ─── D01: Single-column buy form for gift card recipient / selling plans ─────

test('D01: main-product and featured-product stack qty/buy row for recipient or selling plans', () => {
  for (const rel of ['sections/main-product.liquid', 'sections/featured-product.liquid']) {
    const liquid = read(rel);
    assert.match(liquid, /show_gift_card_recipient/, `${rel} should check show_gift_card_recipient`);
    assert.match(liquid, /selling_plan_groups\.size\s*>\s*0/, `${rel} should check selling_plan_groups`);
    assert.match(liquid, /main-product__qty-buy-row--stacked/, `${rel} should apply --stacked modifier`);
    assert.match(liquid, /quantity_html:\s*quantity_block_html/, `${rel} should pass quantity_html after fields`);
  }

  const block = read('snippets/product-block.liquid');
  assert.match(block, /main-product__qty-buy-pair/, 'product-block should wrap qty and submit in pair container');

  const css = read('assets/section--main-product.css');
  assert.match(css, /\.main-product__qty-buy-row:not\(\.main-product__qty-buy-row--stacked\)/);
  assert.match(css, /\.main-product__qty-buy-row--stacked/);
  assert.match(css, /\.main-product__qty-buy-pair/);
  assert.match(css, /\.main-product__qty-buy-pair:has\(\.main-product__submit\[data-sold-out\]\)/);
});

// ─── D02: Global [hidden] rule in base.css ───────────────────────────────────

test('D02: base.css enforces [hidden] display none so .btn[hidden] stays hidden', () => {
  const css = read('assets/base.css');
  assert.match(css, /\[hidden\]\s*\{\s*display:\s*none\s*!important;\s*\}/);

  const summary = read('snippets/cart-summary.liquid');
  assert.doesNotMatch(
    summary,
    /data-cart-update-btn[^>]*\bhidden\b/,
    'cart Update button must stay visible without JS'
  );
});

// ─── D03: Subgrid card grids have row-gap: 0 and item-margin spacing ─────────

test('D03: subgrid card grids do not get overridden row-gap and use item margins', () => {
  const cardCss = read('assets/component--product-card.css');
  assert.match(cardCss, /margin-block-end:\s*var\(--space-8\)/, 'desktop subgrid item margin should be 32px');
  assert.match(cardCss, /margin-block-end:\s*var\(--space-6\)/, 'phone subgrid item margin should be 24px');

  const facetsCss = read('assets/section--facets.css');
  const productGridBlocks = facetsCss.match(/\.product-grid[^{]*\{[^}]*\}/g) || [];
  for (const rule of productGridBlocks) {
    assert.doesNotMatch(
      rule,
      /(?<![a-z-])(gap|row-gap)\s*:/,
      `section--facets.css should not set gap/row-gap outside @supports not(subgrid): ${rule}`
    );
  }

  const homeCss = read('assets/section--homepage-grids.css');
  const fcLines = homeCss.split(/\r?\n/);
  const insideNotSubgrid = new Set();
  let depth = 0;
  let notStart = -1;
  fcLines.forEach((line, i) => {
    if (/@supports\s+not\s*\(\s*grid-template-rows:\s*subgrid\s*\)/.test(line)) notStart = depth;
    for (const ch of line) {
      if (ch === '{') depth++;
      if (ch === '}') {
        depth--;
        if (depth === notStart) notStart = -1;
      }
    }
    if (notStart !== -1) insideNotSubgrid.add(i);
  });
  for (let i = 0; i < fcLines.length; i++) {
    if (/\.featured-collection__grid/.test(fcLines[i]) && !insideNotSubgrid.has(i)) {
      const slice = fcLines.slice(i, i + 8).join('\n');
      assert.doesNotMatch(slice, /row-gap:\s*24px/, 'featured-collection__grid must guard row-gap behind @supports not (subgrid)');
    }
  }
  assert.doesNotMatch(
    homeCss,
    /\.featured-collection__grid\[data-columns="\d"\],\s*\r?\n\s*\.collection-list__grid\[data-columns="\d"\]\s*\{[^}]*\bgap:/,
    'featured-collection__grid[data-columns] must use column-gap, not shorthand gap'
  );

  const recCss = read('assets/section--product-recommendations.css');
  assert.doesNotMatch(
    recCss,
    /\.product-recommendations__grid\s*\{[^}]*(?<![a-z-])gap:/,
    'product-recommendations__grid must not set shorthand gap'
  );
  assert.doesNotMatch(
    recCss,
    /\.complementary-products__grid\s*\{[^}]*(?<![a-z-])gap:/,
    'complementary-products__grid must not set shorthand gap'
  );
});

// ─── D04: Native select arrow restored ───────────────────────────────────────

test('D04: base.css preserves native arrow on select elements', () => {
  const css = read('assets/base.css');
  assert.match(
    css,
    /select\s*\{\s*-webkit-appearance:\s*auto;\s*appearance:\s*auto;\s*\}/,
    'base.css must explicitly restore native select appearance'
  );
});
