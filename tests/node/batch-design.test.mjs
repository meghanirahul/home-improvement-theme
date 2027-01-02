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

function linesOutsideNotSubgrid(css) {
  const lines = css.split(/\r?\n/);
  const out = [];
  let depth = 0;
  let notStart = -1;
  for (const line of lines) {
    if (/@supports\s+not\s*\(\s*grid-template-rows:\s*subgrid\s*\)/.test(line)) notStart = depth;
    if (notStart === -1) out.push(line);
    for (const ch of line) {
      if (ch === '{') depth++;
      if (ch === '}') {
        depth--;
        if (depth === notStart) notStart = -1;
      }
    }
  }
  return out.join('\n');
}

test('D03: subgrid card grids do not get overridden row-gap and use item margins', () => {
  const cardCss = read('assets/component--product-card.css');
  assert.match(cardCss, /margin-block-end:\s*var\(--space-8\)/, 'desktop subgrid item margin should be 32px');
  assert.match(cardCss, /margin-block-end:\s*var\(--space-6\)/, 'phone subgrid item margin should be 24px');

  for (const [rel, selectorRe] of [
    ['assets/section--facets.css', /\.product-grid[^{]*\{[^}]*\}/g],
    ['assets/section--homepage-grids.css', /\.featured-collection__grid[^{]*\{[^}]*\}/g],
    ['assets/section--product-recommendations.css', /\.(product-recommendations|complementary-products)__grid[^{]*\{[^}]*\}/g],
    ['assets/section--cart-drawer.css', /\.cart-drawer__recs\s+\.complementary-products__grid[^{]*\{[^}]*\}/g],
  ]) {
    const filtered = linesOutsideNotSubgrid(read(rel));
    const blocks = filtered.match(selectorRe) || [];
    for (const rule of blocks) {
      assert.doesNotMatch(
        rule,
        /(?<![a-z-])(gap|row-gap)\s*:/,
        `${rel} should not set gap/row-gap outside @supports not (subgrid): ${rule}`
      );
    }
  }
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

// ─── D05: Filters bottom sheet & no duplicate Sort in mobile drawer ──────────

test('D05: facets drawer renders as bottom sheet on phones and omits sort in mobile context', () => {
  const dialogCss = read('assets/component--dialog.css');
  assert.match(
    dialogCss,
    /ironwood-drawer\[data-side\]\s+dialog\[open\]:has\(\.facets-drawer__panel\)/,
    'bottom sheet rule must beat component--drawer.css [data-side="end"] specificity'
  );
  assert.match(dialogCss, /border-radius:\s*16px\s+16px\s+0\s+0/);

  const facetsCss = read('assets/section--facets.css');
  assert.match(
    facetsCss,
    /@media\s*\(\s*max-width:\s*749px\s*\)[\s\S]*?\.facets-drawer__panel\s*\{[\s\S]*?block-size:\s*auto/,
    'facets CSS must not force 100dvh height on phone bottom sheet'
  );

  const facetsLiquid = read('snippets/facets.liquid');
  assert.match(
    facetsLiquid,
    /results\.sort_options\.size\s*>\s*0\s+and\s+facet_context\s*!=\s*'mobile'/,
    'mobile filter drawer must drop duplicate Sort by control'
  );
});

// ─── D06: Menu drawer width/backdrop, short placeholder, panel header style ──

test('D06: mobile menu drawer uses clear 48px backdrop, short placeholder, and shared title style', () => {
  const css = read('assets/component--mobile-nav.css');
  assert.match(
    css,
    /\.drawer__panel\.mobile-nav__panel\s*\{[\s\S]*?calc\(100dvw\s*-\s*48px\)/,
    'menu drawer must leave a clear 48px backdrop instead of a 6px strip'
  );
  assert.match(
    css,
    /\.mobile-nav__title\s*\{[\s\S]*?font-family:\s*var\(--font-heading-family\)[\s\S]*?font-size:\s*var\(--font-size-h4/,
    'menu drawer title must match shared panel heading style'
  );

  const nav = read('snippets/mobile-nav-drawer.liquid');
  assert.match(nav, /search\.placeholder_short/, 'menu search should use short placeholder key');
});

// ─── D07: Cart polish ────────────────────────────────────────────────────────

test('D07: cart uses single divider, single summary surface, unit price only qty>1, compact stepper, text Remove, sticky bar', () => {
  const cartCss = read('assets/section--main-cart.css');
  assert.doesNotMatch(
    cartCss,
    /\.main-cart__list\s*\{[^}]*border-block-start:/,
    'main-cart__list must not duplicate the header bottom divider'
  );
  assert.match(
    cartCss,
    /\.main-cart\s+\.cart-summary\s*\{[\s\S]*?background-color:\s*transparent/,
    'mobile cart summary must not render a box inside a box'
  );
  assert.match(
    cartCss,
    /\.main-cart\s+\.cart-summary__actions\s*\{[\s\S]*?position:\s*sticky/,
    'mobile cart must keep a sticky checkout bar'
  );
  assert.doesNotMatch(
    cartCss,
    /@media\s*\(\s*max-width:\s*749px\s*\)[\s\S]*?\.cart-line__remove\s*\{[^}]*border:/,
    'mobile cart Remove must be a text link, not a bordered button'
  );

  const qtyCss = read('assets/component--quantity-selector.css');
  assert.match(
    qtyCss,
    /quantity-selector\s+input\[type="number"\]\s*\{[\s\S]*?inline-size:\s*3\.5rem/,
    'quantity input must be compact instead of inheriting base.css inline-size: 100%'
  );

  const lineLiquid = read('snippets/cart-line.liquid');
  assert.match(
    lineLiquid,
    /if\s+item\.quantity\s*>\s*1/,
    'cart line unit price should render only when quantity > 1'
  );
});

// ─── D08: Sticky ATC shown off-screen above/below + tight breadcrumb space ───

test('D08: sticky ATC shows whenever main button is off screen (above or below) and breadcrumb top space is reduced', async () => {
  const { shouldShowStickyAtc } = await import('../../assets/core--ui-logic.js');
  assert.equal(shouldShowStickyAtc({ targetBottom: -10, isIntersecting: false, overlayOpen: false }), true);
  assert.equal(shouldShowStickyAtc({ targetBottom: 900, isIntersecting: false, overlayOpen: false }), true);
  assert.equal(shouldShowStickyAtc({ targetBottom: 400, isIntersecting: true, overlayOpen: false }), false);
  assert.equal(shouldShowStickyAtc({ targetBottom: 900, isIntersecting: false, overlayOpen: true }), false);

  const productCss = read('assets/section--main-product.css');
  assert.match(
    productCss,
    /\.main-product\.section-pad-y\s*\{[\s\S]*?padding-block-start:/,
    'main-product should reduce top space above breadcrumbs'
  );
});

// ─── D09: Desktop filter headings & footer column headings alignment ─────────

test('D09: filter sidebar offsets padding without clipping and footer headings share exact line-height', () => {
  const facetsCss = read('assets/section--facets.css');
  assert.match(
    facetsCss,
    /\.facets__sidebar\s*\{[\s\S]*?padding-inline-start:\s*var\(--space-2\)[\s\S]*?margin-inline-start:\s*calc\(-1\s*\*\s*var\(--space-2\)\)/,
    'desktop facets sidebar must pull margin-inline-start back by padding so headings align at 0px without clipping'
  );

  const footerCss = read('assets/section--footer.css');
  assert.match(
    footerCss,
    /\.footer__heading\s*\{[\s\S]*?line-height:\s*1\.25/,
    'footer__heading must set explicit line-height so span and h2 headings align identically'
  );
  assert.match(
    footerCss,
    /\.footer__accordion-summary\s*\{[\s\S]*?padding:\s*0/,
    'footer__accordion-summary must reset UA padding'
  );
});

// ─── D10: Search page spacing & single result count ──────────────────────────

test('D10: search page has equal heading/form spacing and renders result count once', () => {
  const facetsCss = read('assets/section--facets.css');
  assert.match(facetsCss, /\.main-search__title\s*\{[\s\S]*?margin-block:\s*0\s+var\(--space-5\)/);
  assert.match(facetsCss, /\.main-search__form\s*\{[\s\S]*?margin-block-end:\s*var\(--space-5\)/);

  const searchLiquid = read('sections/main-search.liquid');
  assert.doesNotMatch(searchLiquid, /part:\s*'count'/, 'main-search must not render duplicate toolbar count');
  assert.match(searchLiquid, /class="main-search__count"\s+data-facets-count/, 'single count must keep data-facets-count for Ajax updates');
});

// ─── D11: Consistent neutral image placeholder icon everywhere ───────────────

test('D11: products without images use neutral image icon instead of product-1 backpack drawing', () => {
  for (const rel of [
    'snippets/product-gallery.liquid',
    'sections/featured-product.liquid',
    'snippets/cart-line.liquid',
    'sections/project-guide.liquid',
    'sections/project-kit.liquid',
  ]) {
    const liquid = read(rel);
    assert.doesNotMatch(
      liquid,
      /'product-1'\s*\|\s*placeholder_svg_tag/,
      `${rel} must use 'image' placeholder icon instead of 'product-1'`
    );
    assert.match(
      liquid,
      /'image'\s*\|\s*placeholder_svg_tag/,
      `${rel} must render neutral 'image' placeholder icon`
    );
  }
});
