# A01 Behavioural Audit of 40 BUILT Customer-Facing Requirements

Date: 2027-01-02 | Base: `e699a4e`
Method: Every requirement below was audited by behavioural evidence (real Playwright E2E against `http://127.0.0.1:9292` or pure-logic Node tests), never by file existence alone.

## Summary
- Audited: **40** requirements previously marked `BUILT` (customer-facing first)
- Verified PASS (behaviour proven): **38**
- Found defect & fixed during audit: **2** (`QA-003` `/cart` CLS `1.0042` -> `0.0009`; `SHP-022` stale E2E template views)
- Downgraded after audit: **1** (`SHP-022`: `BUILT -> PARTIAL` until owner restarts `shopify theme dev` so `qa-31` serves for `shop-the-room` editor check)
- Note on transient proxy 502: `a01-axe` and `baseline` saw a transient `502 Bad Gateway` on `/__ironwood_404_check__`; direct check returned HTTP `404` with `<html lang="en">` and `e05-content-extremes` passed `3/3` on rerun.

## Real Defects Found & Fixed in A01
1. **`sections/footer.liquid` (`QA-003` / `/cart` CLS)**: `section--footer.css` was deferred with `media="print" onload="this.media='all'"`. On short pages like `/cart` where the footer sits above the fold, unstyled footer blocks painted first and snapped into a grid at ~1.3s (`CLS=0.2378..1.0042`). Changed to `{{ 'section--footer.css' | asset_url | stylesheet_tag }}`; re-verified `CLS=0.0009` on `/cart` (`p03-budget`: 5/5 pass, all routes <= `0.001`).
2. **`tests/e2e/suites/p03-budget.mjs`**: `page.addInitScript` ran inside the route loop, stacking duplicate `PerformanceObserver`s across navigations (up to 5x on the 5th route, inflating `product` CLS to `0.7347`). Moved `addInitScript` outside the loop; re-verified `product` `CLS=0.001`.
3. **`tests/e2e/suites/foundation-e02-editor.mjs` (`SHP-022`)**: Referenced stale QA views (`qa-27`, `qa-18`, `qa-28`) after `5c8f3c6` renumbered templates (`4/8` fail). Updated to `qa-30`, `qa-21`, `qa-32`, `qa-31`; now `7/8` pass (`shop-the-room` on `qa-31` still falls back on the running `theme dev` server).

## All 40 Audited Requirements
| # | ID | Claimed Behaviour | Proof (E2E / Logic Test) | Verdict |
| --- | --- | --- | --- | --- |
| 1 | PRD-008 | Header, nav, predictive search render & open | E2E `baseline` (26/27), `a02-keyboard` (6/6), `b09-qv-search-qa` (24/24) | PASS |
| 2 | PRD-009 | Mobile menu drawer layout & Escape/toggle | Node `mobile-m06-menu-drawer` (2/2) + live check in S01 (`mobile-nav-drawer` verified) | PASS |
| 3 | PRD-010 | Footer links render with 0 overflow @390 & @1440 | Live probe: `footerLinks=7`, `footerOverflow=false`; `e06-viewports` | PASS |
| 4 | PRD-011 | Home sections render visible content | E2E `b02-bom-cards` (`featured-collection` 4 cards/imgs), `e06-viewports`, `p03-budget` | PASS |
| 5 | PRD-013 | Collection page renders product grid & filters | E2E `b02-bom-cards` (24 cards), `b03-facets` (5/5), `b05-sidebar` (3/3) | PASS |
| 6 | PRD-014 | Native `collection.filters` apply & survive reload | E2E `b03-facets` (open state + selected count survive AJAX; active opens on reload) | PASS |
| 7 | PRD-015 | Product card renders image, title, badges | E2E `b02-bom-cards` (home 4, collection 24, search 6 cards with images & badges) | PASS |
| 8 | PRD-017 | Product gallery slides, thumbs, zoom | E2E `gallery-b02-variants` (11/11), `gallery-g07-edges` (15/15 incl. PhotoSwipe zoom) | PASS |
| 9 | PRD-018 | PDP buy box renders price, variants, ATC | Live probe (`hasPrice=true, hasVariantPicker=true, hasAtcBtn=true`), `e02-variants-edges` (3/3) | PASS |
| 10 | PRD-020 | PDP handles missing/sold-out/variant states cleanly | E2E `e02-variants-edges` (3/3), `e05-content-extremes` (3/3) | PASS |
| 11 | PRD-021 | Cart page & cart drawer render lines/checkout | Live probe (`drawerState.open=true, hasLineItem=true`, `cartPage.hasCheckoutBtn=true`) | PASS |
| 12 | PRD-022 | Cart Ajax add updates DOM & `/cart.js` | Live probe (`addStatus=200, itemCountAfterAdd=1`), Node `core-cart-integration` (8/8) | PASS |
| 13 | PRD-023 | Predictive search & full search page | E2E `b09-qv-search-qa` (24/24 incl. no results), `a02-keyboard` | PASS |
| 14 | ECM-001 | Cart drawer opens on add with line item | Live probe (`drawerState: { found: true, open: true, hasLineItem: true }`) | PASS |
| 15 | ECM-002 | Cart drawer displays authoritative summary/checkout | Live probe (`cartPage.hasCheckoutBtn=true`), Node `core-cart` (11/11) | PASS |
| 16 | ECM-003 | Cart line qty/reconcile/coalesce logic | Node `cart-logic` (19/19), `core-cart` (11/11) + S01 live qty/remove | PASS |
| 17 | ECM-004 | Cart endpoints append `.js` to Liquid routes | Node `core-cart` (`endpoints append .js to Liquid routes without hard-coding`) + live `/cart/add` 200 | PASS |
| 18 | ECM-006 | Quick view opens on collection without navigation | E2E `b01-dialogs` (`quick-view` Escape/Backdrop), `gallery-g07-edges` (open #1 & #2) | PASS |
| 19 | ECM-007 | Quick view renders scrollable panel & close | E2E `b09-qv-search-qa` (`quick-view close reachable`, `panel scrollable` @360/768/1280) | PASS |
| 20 | ECM-008 | Quick view mobile/desktop fits without overflow | E2E `b09-qv-search-qa` (`quick-view no overflowX` @360/768/1280) | PASS |
| 21 | ECM-010 | Direct ATC / double-click guard avoids duplicate POSTs | E2E `e01-cart-edges` (`double-click add avoids duplicate POSTs`, 5/5) | PASS |
| 22 | ECM-012 | Predictive search opens & renders results | E2E `b09-qv-search-qa` (24/24), `a02-keyboard` | PASS |
| 23 | ECM-013 | Search keyboard navigation & Escape close | E2E `a02-keyboard` (`keyboard opens, types, and closes search dialog`), `b01-dialogs` | PASS |
| 24 | ECM-014 | Search stale response & failed fetch resilience | E2E `b09-qv-search-qa` (`stays stable on failed fetch`, `ignores stale slow response`) | PASS |
| 25 | ECM-015 | Desktop facets sidebar sticky & scrollable | E2E `b05-sidebar` (3/3), `gallery-b03-sidebar` (2/2 focus ring not clipped) | PASS |
| 26 | ECM-016 | Mobile filter drawer locks scroll & keeps buttons visible | E2E `b06-mobile-drawer` (5/5 @360x640), `b08-mobile-toolbar` (4/4) | PASS |
| 27 | ECM-017 | Facets preserve open/selected state across AJAX/reload | E2E `b03-facets` (5/5) | PASS |
| 28 | ECM-018 | Recently viewed tracks handles & caps/dedups | Node `p6-b3` (`pushRecentHandle`, `selectRecentHandles`, `buildRecentCardUrl`) | PASS |
| 29 | ECM-019 | Recently viewed enforces privacy consent & clear | Node `p6-b3` (`recently-viewed uses storage, privacy consent, Clear button`) | PASS |
| 30 | ECM-021 | Recommendations host present on PDP | Live probe (`hasRecsHost=true`), Node `p5-a3` (4/4) | PASS |
| 31 | ECM-022 | Recommendations suppresses empty box until loaded | Node `p5-a3` (`CSS suppresses empty box... until data-loaded="true"`, `hides only on empty/error`) | PASS |
| 32 | ECM-023 | Scroll reveal never hides content without JS / error | Node `m01-scroll-reveal` (1/1) + E2E `e04-no-js` (4/4) | PASS |
| 33 | ECM-024 | Consistent motion tokens & reduced motion | Node `m02-motion-consistency` (1/1) | PASS |
| 34 | ECM-025 | Phone viewport renders cleanly with 0 overflow | E2E `e06-viewports` (320/390/768/1024/1440/1920/landscape/200% zoom) | PASS |
| 35 | ECM-026 | Mobile sheets fit 360/390 viewport cleanly | E2E `b06-mobile-drawer` (5/5), `b09-qv-search-qa` (24/24) | PASS |
| 36 | QA-003 | Byte budgets & CLS `< 0.1` across core routes | **FIXED** `sections/footer.liquid` + `p03-budget.mjs`; re-run: `CLS <= 0.001` (5/5 pass) | FIXED -> PASS |
| 37 | QA-009 | Keyboard-usable core shopping flow | E2E `a02-keyboard` (6/6), `a03-targets-semantics` (20/20) | PASS |
| 38 | QA-011 | No-JS collection, search, PDP ATC, cart work | E2E `e04-no-js` (4/4), `p03-failure-modes` (12/12) | PASS |
| 39 | QA-015 | SEO meta tags & JSON-LD structured data | Live probe (`hasCanonical=true, hasOgTitle=true, hasMetaDesc=true`), E2E `r15-structured-data` (2/2) | PASS |
| 40 | SHP-022 | Theme editor lifecycle events & double reload | **FIXED** stale views in `foundation-e02-editor.mjs`; now `7/8` pass (`qa-31` `shop-the-room` falls back on running `theme dev`) | DOWNGRADED -> PARTIAL |
