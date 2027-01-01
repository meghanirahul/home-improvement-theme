# Lighthouse Report (Q02)

Date: 2027-01-01
Browser: Microsoft Edge headless (Lighthouse 13.9.1)
Target: `http://127.0.0.1:9292` (Shopify `theme dev` proxy)

> **Important:** Dev server numbers are **indicative only**. `shopify theme dev` introduces ~713-1,240 ms root document TTFB, serves Shopify `checkout-web` prefetch bundles (~4.5 MB of the ~6.3-6.6 MB total transfer), injects `accelerated-checkout.css` / `shopify-perf-kit` / `portable-wallets.en.js` / `bc50d2325...js`, and triggers `<shopify-account>` CSP/400/403 console errors on `127.0.0.1` that lower Best Practices. Re-run on an unpublished theme preview URL (`*.myshopify.com`) before Theme Store submission.

## Changes Applied (Q02 — zero features removed)
- Deferred non-critical/overlay/below-the-fold CSS (`component--mega-menu.css`, `component--dialog.css`, `component--predictive-search.css`, `component--drawer.css`, `component--mobile-nav.css`, `component--localization-form.css`, `section--footer.css`, `section--product-recommendations.css`, `section--recently-viewed.css`, and `component--product-card.css` on PDP) with `media="print" onload="this.media='all'"` and `<noscript>` fallbacks.
- Removed duplicate `component--product-card.css` in `sections/main-product.liquid` and made `component--selling-plans.{css,js}`, `section--coverage-calculator.css`, `component--pickup-availability.js`, `component--sticky-atc.js`, and `section--product-recommendations.css` / `component--product-recommendations.js` conditional on actual product/block presence.
- Added `ironwood-mega-menu { display: contents; }` and the single-row mobile header grid rule to `assets/critical.css` so deferring `component--mega-menu.css` produces zero layout shift (`CLS = 0` median on both mobile pages).
- Compacted repeated filter-item whitespace in `snippets/facets.liquid` (identical DOM, attributes, IDs, and accessibility).

## Measured First-Party Byte Savings (local unminified assets, `<noscript>` excluded)

| Page | Metric | Before (P01) | After (Q02) | Saved |
| --- | --- | --- | --- | --- |
| Collection (`/collections/all`) | HTML document | 508.8 KB | 375.4 KB | **-133.4 KB (-26.2%)** |
| Collection (`/collections/all`) | Blocking CSS tags | 20 (16 unique) | 9 (9 unique) | **-11 tags** |
| Collection (`/collections/all`) | Blocking CSS bytes | 162.9 KB raw / 137.3 KB unique | 80.8 KB raw / 80.8 KB unique | **-82.1 KB raw / -56.5 KB unique (-41.2%)** |
| Product (`/products/cabinet-handle-set-6-pieces`) | Blocking CSS tags | 29 (21 unique) | 10 (9 unique) | **-19 tags** |
| Product (`/products/cabinet-handle-set-6-pieces`) | Blocking CSS bytes | 218.5 KB raw / 157.1 KB unique | 79.8 KB raw / 79.8 KB unique | **-138.7 KB raw / -77.3 KB unique (-49.2%)** |
| Product (`/products/cabinet-handle-set-6-pieces`) | First-party JS tags | 25 (20 unique) | 23 (19 unique) | **-2 tags (-8.2 KB raw / -4.6 KB unique)** |

## Medians (3 runs per cell, Q02)

| Page | Mode | Valid runs | Perf (raw) | A11y | BP | SEO | LCP | FCP | TBT | CLS | Total KB |
|---|---|---|---|---|---|---|---|---|---|---|---|
| Collection (`/collections/all`) | Mobile | 3 | 51 (49, 52, 51) | 100 | 54 | 92 | 5901 ms | 3806 ms | 652 ms | 0 | 6362 |
| Collection (`/collections/all`) | Desktop | 3 | 94 (91, 94, 95) | 100 | 54 | 92 | 1347 ms | 701 ms | 51 ms | 0.0001 | 6311 |
| Product (`/products/cabinet-handle-set-6-pieces`) | Mobile | 3 | 55 (56, 52, 55) | 100 | 54 | 100 | 7337 ms | 2557 ms | 606 ms | 0 | 6598 |
| Product (`/products/cabinet-handle-set-6-pieces`) | Desktop | 3 | 91 (91, 94, 89) | 100 | 73 | 100 | 1625 ms | 770 ms | 48 ms | 0.0088 | 6592 |

## Comparison vs P01 Baseline Medians
- Collection Mobile: `50 -> 51` (+1), LCP `6415.5 -> 5901 ms` (-514.5 ms), CLS `0 -> 0`.
- Collection Desktop: `91 -> 94` (+3), LCP `1536 -> 1347 ms` (-189 ms), CLS `0.0006 -> 0.0001`.
- Product Mobile: `57 -> 55` (-2, high dev-proxy LCP variance: 4775 / 7337 / 7507 ms), FCP `2557 ms`, CLS `0 -> 0`, `resourceLoadDelay = 24.96 ms`.
- Product Desktop: `94 -> 91` (-3, still >= 90).

## Target Check
- Desktop >= 90: **PASS** (Collection `94`, Product `91`).
- Accessibility >= 95: **PASS** (`100/100` on all 4 cells).
- Mobile >= 65 on dev server: **BLOCKED** (Collection `51`, Product `55`). JS bootup trace on `product-mobile-1` confirms first-party theme JS maxes out at `vendor--embla-carousel.js` (`60 ms`), while platform/proxy overhead dominates (`Unattributable` `5,921 ms`, HTML parse `2,277 ms`, Shopify `bc50d2325...js` `836 ms`, `shopify-perf-kit` `367 ms`, `chunk.register` `325 ms`, `portable-wallets.en.js` `167 ms`, `account.js` `97 ms`). Re-test on an unpublished `*.myshopify.com` preview URL before submission.
