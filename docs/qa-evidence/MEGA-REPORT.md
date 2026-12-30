# BATCH MEGA Report

## Stage 0 - Verification tooling (2026-12-30)
- T01 (`4db6dc4`): E2E harness (`playwright-core` 1.66.1 msedge/chrome, `axe-core` 4.14.1, `node_modules` excluded).
- Server `http://127.0.0.1:9292` reachable; discovered 38 products (multi=`cabinet-handle-set-6-pieces`, single=`adjustable-wrench-250-mm`, soldOut=`adjustable-wrench-250-mm`, sale=`arc-shade-wall-light`, noImage=`a-little-joy-gift-card`, giftCard=`a-little-joy-gift-card`).
- T02 baseline sweep (9 routes x 3 viewports = 27 checks): 0 pass, 27 fail (pre-fix baseline).
- Structural: 0 overflowX, 0 Liquid error, 0 translation missing, 0 duplicate ids, 0 exceptions.
- Finding (theme -> B02): U+FEFF BOM in DOM on all 27/27 checks (`snippets/responsive-image.liquid`).
- Finding (dev proxy, non-theme): `origin_trials` CORS on `/`; `shop.app` frame-ancestors CSP + 403; `[shopify-account]` menu `customer-account-main-menu` 400; 1x 404 on `/collections/all@360` (re-check in Stage 1).
- Gate: node tests 425/425 pass (0 fail, 0 cancelled); `shopify theme check` 97 files, 0 offenses.
