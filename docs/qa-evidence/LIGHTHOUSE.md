# Lighthouse Report (P01)

Date: 2027-01-01
Browser: Microsoft Edge headless (Lighthouse 13.9.1)
Target: `http://127.0.0.1:9292` (Shopify `theme dev` proxy)

> **Important:** Dev server numbers are **indicative only**. `shopify theme dev` introduces ~1.15-1.26 s root document TTFB, serves Shopify `checkout-web` prefetch bundles (~4.5 MB of the ~6.4 MB total byte weight), and triggers `<shopify-account>` CSP/400/403 console errors on `127.0.0.1` that lower Best Practices. Re-run on an unpublished theme preview URL (`*.myshopify.com`) before Theme Store submission.

## Changes Applied
- Removed duplicate `section--main-product.css` stylesheet loads in `sections/featured-collection.liquid`, `sections/main-collection.liquid`, and `sections/main-search.liquid`.
- Deferred non-critical overlay CSS (Quick View, selling plans, quantity selector, product CSS on grid pages, cart drawer CSS, dialog/drawer CSS in `cart-drawer.liquid`) using `media="print" onload="this.media='all'"` with `<noscript>` fallback.
- Home mobile performance improved from **65** (single baseline run) to **70** (median of 3 runs), with `CLS = 0`.

## Medians (3 runs per cell)

| Page | Mode | Valid runs | Perf (raw) | A11y | BP | SEO | LCP | CLS | TBT | Total KB |
|---|---|---|---|---|---|---|---|---|---|---|
| Home (`/`) | Mobile | 3 | 70 (43, 70, 72) | 100 | 54 | 92 | 4104 ms | 0 | 420 ms | 6420 |
| Home (`/`) | Desktop | 3 | 95 (96, 90, 95) | 100 | 54 | 92 | 1182 ms | 0.0042 | 0 ms | 6504 |
| Collection (`/collections/all`) | Mobile | 2* | 50 (50, 50) | 100 | 54 | 92 | 6415.5 ms | 0 | 562.5 ms | 6169 |
| Collection (`/collections/all`) | Desktop | 3 | 91 (92, 91, 88) | 100 | 54 | 92 | 1536 ms | 0.0006 | 53 ms | 6407 |
| Product (`/products/cabinet-handle-set-6-pieces`) | Mobile | 3 | 57 (57, 66, 57) | 100 | 54 | 100 | 4582 ms | 0 | 521 ms | 6564 |
| Product (`/products/cabinet-handle-set-6-pieces`) | Desktop | 3 | 94 (95, 94, 93) | 100 | 73 | 100 | 1134 ms | 0.0005 | 5 ms | 6580 |

\* `collection mobile #2` returned transient dev-server `401` (`ERRORED_DOCUMENT_REQUEST`) and was excluded from the median.

## Target Check
- Accessibility target (95): **PASS** (100/100 on all 6 cells).
- Desktop Performance target (80): **PASS** (95 / 91 / 94).
- Mobile Performance target (80): **NOT MET ON DEV SERVER** (70 / 50 / 57; indicative only due to 1.2 s dev-proxy TTFB + Shopify `checkout-web` prefetch + unminified first-party files required by Theme Store rules).

## Theme + Font Byte Breakdown (Mobile)
- `home-mobile-2`: 1,240 ms TTFB | 56 theme+font requests, 602 KB (first-party JS/CSS + 4 WOFF2 fonts)
- `collection-mobile-1`: 1,260 ms TTFB | 53 theme+font requests, 615 KB
- `product-mobile-1`: 1,150 ms TTFB | 60 theme+font requests, 677 KB
