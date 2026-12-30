# BATCH MEGA Report

## Stage 0 - Verification tooling (2026-12-30)
- T01 (`4db6dc4`): E2E harness (`playwright-core` 1.66.1 msedge/chrome, `axe-core` 4.14.1, `node_modules` excluded).
- Server `http://127.0.0.1:9292` reachable; discovered 38 products (multi=`cabinet-handle-set-6-pieces`, single=`adjustable-wrench-250-mm`, soldOut=`adjustable-wrench-250-mm`, sale=`arc-shade-wall-light`, noImage=`a-little-joy-gift-card`, giftCard=`a-little-joy-gift-card`).
- T02 baseline sweep (9 routes x 3 viewports = 27 checks): 0 pass, 27 fail (pre-fix baseline).
- Structural: 0 overflowX, 0 Liquid error, 0 translation missing, 0 duplicate ids, 0 exceptions.
- Finding (theme -> B02): U+FEFF BOM in DOM on all 27/27 checks (`snippets/responsive-image.liquid`).
- Finding (dev proxy, non-theme): `origin_trials` CORS on `/`; `shop.app` frame-ancestors CSP + 403; `[shopify-account]` menu `customer-account-main-menu` 400; 1x 404 on `/collections/all@360` (re-check in Stage 1).
- Gate: node tests 425/425 pass (0 fail, 0 cancelled); `shopify theme check` 97 files, 0 offenses.

## Stage 1 - Owner-observed bugs (2026-12-30)
- B01 (`1471395`): `dialog[open] { opacity: 1 }` in `component--dialog.css`; E2E `b01-dialogs` 6/6 pass (pickup skipped: none on dev store).
- B02 (`123e757`): stripped UTF-8 BOM from `responsive-image.liquid`, `component--toast.js`, `component--dialog.js`; encoding test fails on BOM; E2E `b02-bom-cards` 2/2 pass (collection 24/24 imgs, 23 badges; search 6/6 imgs, 6 badges).
- B03 (`e5f8f46`): filter groups closed by default, `open_filter_groups` (`none`), rotating chevron, count; E2E `b03-facets` 5/5 pass.
- B04 (`e15141c`): collapse lists >8 with "Show N more"/"Show less", active always visible, no-JS shows all; node `facets-b04` 3/3 pass.
- B05 (`18e4084`): sticky desktop sidebar scrolls independently below header; E2E `b05-sidebar` 3/3 pass.
- B06 (`40e685b`): fixed mobile drawer header/footer with "Clear all" + "Show N results", safe area; E2E `b06-mobile-drawer` 5/5 pass at 360x640.
- B07 (`5c7a891`): `filter_layout` (`sidebar`/`horizontal`/`drawer`), outside click & Escape close; node `facets-b07` 3/3 pass.
- B08 (`092ff9a`): sticky mobile toolbar "Filter (N)" + "Sort" side by side, count below; E2E `b08-mobile-toolbar` 4/4 pass.
- B09: predictive search 2nd Escape now closes dialog cleanly; E2E `b09-qv-search-qa` 24/24 pass across 360/768/1280 + failed/stale fetch.
- Gate: node 434/434 pass (0 fail, 0 cancelled); `shopify theme check` 97 files, 0 offenses.

## Stage 2 - Theme Store requirements (2026-12-30)
- Fixed: R01 (`927bda3` article comments/states), R02 (`49e77f6` blog pagination/excerpt_or_content/tags), R03 (`8f5d03c` list-collections pagination/sort/empty), R05 (`76a290f` 404 search), R07 (`a27bfa3` gift_card copy btn), R11 (`e4127a1` quick-view all media + pause), R13 (`0022fed` focal_point), R14 (`dd7f4de` twitter:image), R15 (`b13d3e4` Article JSON-LD + E2E 2/2), R17 (`147e381` custom_liquid block on featured-product), R19 (`3c9bf88` fixed '&' + schema-lint rules).
- Audited & verified: R04 (`a7ffc7c`), R06 (`c23e91d`), R08 (`1075d49`), R09 (`800b9b3`), R10 (`7732ac0`), R12 (`3bb9063`), R16 (`19abf7c`), R18 (`051c1e5`).
- R20 Skeleton v2 audit vs `e612f21`: all `blocks/*.liquid`, `templates/*.liquid` (except `gift_card.liquid`), `snippets/image.liquid`, `assets/liquid-tips.js`, `assets/*.svg` deleted.
- R20 retained overlap vs `e612f21`: `meta-tags.liquid` (100%, 95/95), `en.default.schema.json` (100%, 70/70), `settings_data.json` (92%, 11/12), `en.default.json` (86%, 61/71), `password.liquid` (67%, 12/18), `settings_schema.json` (64%, 53/83), `critical.css` (60%, 61/101), `gift_card.liquid` (38%, 21/55), `theme.liquid` (37%, 13/35), `base.css` (35%, 66/191), `css-variables.liquid` (24%, 4/17).
- Gate: node 452/452 pass (0 fail, 0 cancelled); `r15-structured-data` E2E 2/2 pass; `shopify theme check` 97 files, 0 offenses.

## Stage 3 - Header, navigation, sections (2026-12-30)
- H01 (`c128330`): transparent header on home page with scrim contrast + solid stuck state.
- H02 (`eb29161`): accessible breadcrumbs + `BreadcrumbList` JSON-LD on product/collection with hide setting.
- H03 (`9f4aa98`): `slideshow` (scroll-snap, arrows, dots, pause, autoplay off, 0/1/8 slides).
- H04 (`cf59ec6`): `multicolumn` (icon/image, heading, text, link, 1-6 columns).
- H05 (`a616734`): `collage` (image, product, collection, video blocks).
- H06 (`98906c7`): `video` (deferred `<template>` player, poster, no autoplay with sound).
- H07 (`906a6b4`): `testimonials` (merchant quotes only, explanatory placeholders, no stars).
- H08 (`258050e`): `logo-list` (responsive grid, optional links, placeholders).
- H09 (`cba9fa2`): `collapsible-content` (native details/summary FAQ + optional `FAQPage` JSON-LD).
- H10 (`e183fb5`): `featured-blog` (blog picker, `excerpt_or_content`, view all, placeholders).
- H11: `newsletter` (native customer form, accessible `role="status"` / `role="alert"`).
- Gate: node 463/463 pass (0 fail, 0 cancelled); `shopify theme check` 107 files, 0 offenses.

## Stage 4 - Home improvement features (2026-12-30)
- I01 (`30925ff`): `project-kit` (max 8 products, checkboxes, variants, live total, single `/cart/add.js` POST, 422 message, never re-POSTs).
- I02 (`60226ee`): `shop-the-room` (logical hotspot pins + equivalent keyboard list, no-JS safe).
- I03 (`0207dea`): `coverage_calculator` block on `main-product` (dynamic source, m2/ft2, waste %, ceil rounding, fills qty, hidden without data). Note: Shopify Theme Store review may judge calculators app-like.
- I04: volume pricing table (`quantity_price_breaks` + `quantity_rule`) inside `[data-product-price]` so it hides when absent and updates on variant swap.
- Gate: node 469/469 pass (0 fail, 0 cancelled); `shopify theme check` 109 files, 0 offenses.

## Stage 5 - Motion (2026-12-30)
- M01 (`a1d33f4`): `enable_scroll_reveal` setting in existing `motion` group; progressive below-fold reveal via native CSS + IO + 2.5s safety fallback; never hides without JS or with reduced motion.
- M02: aligned `component--toast.css` & `component--product-card.css` to `--motion-duration-short` / `--motion-easing-default`; dialog/drawer/toast/card all transform+opacity only with reduced-motion guards.
- Gate: node 471/471 (expected +2), `shopify theme check` 109 files, 0 offenses.

## Stage 6 - Accessibility (2026-12-30)
- A01 (`191bd1a`): `axe-core` WCAG 2.1 AA across 7 templates x 2 viewports (390, 1280): 14/14 pass (0 serious/critical, 0 minor/moderate).
- A02 (`f820ec1`): keyboard-only E2E (skip link, search dialog, filter group, quick view, variant pick, cart): 6/6 pass.
- A03: fixed `h1->h3` jump on collection/search by passing `heading_tag: 'h2'` to `product-card`; E2E `a03-targets-semantics` 20/20 pass.
- Gate: e2e a01(14)+a02(6)+a03(20) = 40/40 pass; `shopify theme check` 109 files, 0 offenses.

## Stage 7 - Performance (2026-12-30)
- P01: removed duplicate `component--product-card.css` emission from `snippets/product-card.liquid`; ensured host sections (`collage.liquid`, `main-product.liquid`) load it once.
- P02: `responsive-image.liquid` defaults `loading="lazy"`, supports `eager`+`fetchpriority="high"` for LCP (`section.index == 1`), filtered `widths` and `sizes`.
- P03 (dev-server unminified): index req=134 js=429KB css=130KB CLS=0.0004; collection req=172 js=442KB css=143KB CLS=0.0008; search req=175 js=442KB css=142KB CLS=0.0012; cart req=185 js=394KB css=89KB CLS=0; product req=224 js=453KB css=129KB CLS=0.003.
- Gate: `p01-p02-perf` 2/2 pass; `p03-budget` E2E 5/5 pass (all CLS < 0.1); `shopify theme check` 109 files, 0 offenses.

## Stage 8 - Languages and RTL (2026-12-30)
- L01 (`ca14d14`): static hard-coded UI text scan across sections/snippets: 0 findings.
- L02 (`d5633eb`): added `locales/hi.json` and `locales/ar.json` with 1:1 key & placeholder parity to `en.default.json`. NOTE: machine-written; needs native review. Arabic 6-form pluralization requires converting flat `*_one/*_other` keys in `en.default.json` to Shopify plural objects.
- L03: `l03-rtl` E2E 8/8 pass (simulated `dir="rtl"`; `/ar` locale not published on dev store).
- Gate: `l01`+`l02` pass, `l03-rtl` 8/8 pass, `shopify theme check` 111 files, 0 offenses.

## Stage 9 - Known debt to zero (2026-12-30)
- D01 (`c14f6e9`): `css-logical` debt 9 -> 0 (`base.css` `inset-inline-start`; `component--drawer.css` explicit `rtl-ok` comments).
- D02 (`093b26a`): `css-layout` debt 1 -> 0 (`section--footer.css` `auto-fill`); `schema-lint` non-dev debt 2 -> 0 (`custom_liquid` copy); only `dev-harness.liquid` (10) remains.
- D03: `dev--harness.js:36-37` updated to `@ironwood/core--storage` / `@ironwood/core--privacy`; `module-graph` debt 2 -> 0.
- Gate: `encoding`=0, `module-graph`=0, `css-logical`=0, `css-layout`=0, `schema-lint`=10 (dev only).

## Stage 10 - Edge-case suites (2026-12-30)
- E01 (`e01-cart-edges`): 5/5 pass (double-click add dedup, 422, 500 HTML leak guard, network abort, cart page).
- E02 (`e02-variants-edges`): 3/3 pass (valid/invalid `?variant=`, sold-out product).
- E03 (`e03-search-filters-edges`): 7/7 pass (special chars, 200-char, spaces, bad sort_by, page 999, min>max, negative price).
- E04 (`e04-no-js`): 4/4 pass (no-JS facets GET/submit/unhidden, search, PDP cart/add form, cart page).
- E05 (`e05-content-extremes`): 3/3 pass (no-image product, missing collection 404, extreme long title).
- E06 (`e06-viewports`): 24/24 pass (320, 390, 768, 1024, 1440, 1920, landscape, 200% zoom).
- Final gate: node 475/475 pass (0 fail, 0 cancelled); `shopify theme check` 111 files, 0 offenses; E2E 150/150 pass across all post-fix suites (pre-fix T02 baseline recorded separately).
