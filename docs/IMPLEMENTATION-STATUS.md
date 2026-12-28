# IMPLEMENTATION STATUS

**Current Phase:** 4 - IN_PROGRESS (phase3 tagged; 3K/4A/4A-R/4B-1/L1 owner checks OPEN; 4A, 4A-R, 4B-1, L1 = CODE_WRITTEN)
**Last Updated:** 2026-12-28
**Last Commit:** Batch L1 (base `4506fb4`; A1-A3, B1-B5, C1-C5 + C6 docs)

> Batch history (Phases 0-2): `docs/archive/STATUS-HISTORY.md`.

## Status Ladder

`NOT_STARTED -> IN_PROGRESS -> CODE_WRITTEN -> INTEGRATED -> VISUALLY_VERIFIED -> FUNCTIONALLY_VERIFIED -> REGRESSION_VERIFIED (= DONE)` | `BLOCKED` | `UNVERIFIED(reason)`

## Phase Table

| Phase | Name | Status | Notes |
|---|---|---|---|
| 0 | Project Audit & Technical Research | CODE_WRITTEN | Batch A, B, 0 (ADR-011) |
| 1 | Core Architecture & Global Config | DONE | Tagged `phase1`; 0 offenses |
| 2 | JS Engine & Reusable Components | FUNCTIONALLY_VERIFIED | Harness 1920 owner-verified: 22 pass, 1 skip |
| 3 | Global Shell & Navigation | IN_PROGRESS | `phase3` tagged; 3K = CODE_WRITTEN (owner checks OPEN) |
| 4 | Commerce Foundations (4A, 4B-1, L1) | IN_PROGRESS | 4A, 4A-R, 4B-1, L1 = CODE_WRITTEN (no visual level claimed) |
| 5-12 | Collections through Submission | NOT_STARTED | Phase 4 planned in `docs/BATCH-4-PLAN.md` |

## STATUS (Batch 3J, base `5345865`; 202/202 node, theme-check 70/1 warn)
- `3J.1` (`0f65f1e`): `text-direction.liquid` + `<html dir>`, `rtl-direction` 1/1 (owner-verified manual).
- `3J.2` (`f74c5f7`): 12 sections `shopify-section-` -> `section.id-root`, `liquid-ids` 2/2 (owner-verified manual).
- `3J.3` (`79a3220`): `nextOptionIndex` in `core--ui-logic.js`, `ui-logic-3j` 10/10 (owner-verified manual).
- `3J.4` (`1ad49fa`,`08f5bde`,`1776826`): one-step `<ironwood-localization>` + CSS + contract + tests 4/4 (OPEN: selector panel positioning).
- `3J.5` (`ad51e92`): announcement `show_localization`, utility/footer context+placement (OPEN: selector panel positioning).
- `3J.6` (`3b70e36`): `10-phased-roadmap.md:94` lists ECM-012..014 in Phase 5 (owner-verified manual).
- `3J.7` (`6227b29`,`51af4c6`): `mega-child.liquid` (<=3 thumbs + View all) + hairline CSS (owner-verified manual).

## STATUS (Batch 3K, base `967ab40`; 222/222 node, theme-check 70/1 warn)
- `3K.1` (read-only): header sticky `z-index: 200` beat panel `100`; no ancestor overflow clip; footer/util/announce narrow widths overflow inline-start.
- `3K.2` (no change): `UnusedDocParam` `class` at `localization-form.liquid:9` is already used on line 48; no caller passes `class:`.
- `3K.3` (`b47c037`): `clampPanelOffset` + `choosePlacement` in `core--ui-logic.js`, `ui-logic-3k` 16/16.
- `3K.4` (`229c521`): JS clamp/flip/resize-RAF/pageshow + CSS `translate`/bounds/`data-active-placement` + docs (CODE_WRITTEN).
- `3K.5` (`2dc8643`): `:has(ironwood-localization details[open])` z-index `--z-overlay` (300) on 3 section wrappers, `css-stacking` 4/4 (CODE_WRITTEN).
- **OWNER CHECK (3K):**
  1. Panels fully visible at 320/360/414/768/1024, LTR+RTL, 1 and 2 selectors.
  2. Announcement panel opens above sticky header.
  3. Footer panel opens upward unclipped.
  4. Keyboard navigation and Back (bfcache `pageshow`) still work.

## STATUS (Batch 4A, base `e9592bb`; 252/252 node, theme-check 70/4 warn)
- `4A.0` (read-only): ADR-011 reviewed; Skeleton blob diff completed (`templates/password.liquid:3` has `{% block %}`); commerce tag grep completed.
- `4A.1` (`3e8f8e2`): `assets/core--commerce-logic.js` + `tests/node/commerce-logic.test.mjs` (30/30 node); no importmap edit needed.
- `4A.2` (`19c6d44`): `snippets/price.liquid` (`is_card` From-price, guarded compare-at, unit price, sr labels) + `locales/en.default.json`.
- `4A.3` (`8d1ecf9`): `snippets/product-card.liquid` + `assets/component--product-card.css` + `locales/en.default.json` (CODE_WRITTEN; no browser).
- `4A.4` (docs): `BATCH-4-PLAN.md`, `ARCHITECTURE-DECISIONS.md` (ADR-019), `IMPLEMENTATION-STATUS.md`, `VERIFICATION-LEDGER.md`.

## STATUS (Batch 4A-R, base `69a7f1c`; 256/256 node, theme-check 70/4 warn)
- `4A-R.1` (`337cd53`): `layout/password.liquid`, `templates/password.json` (`layout: password`), `sections/main-password.liquid`, `assets/section--password.css`, locales; deleted `templates/password.liquid`.
- `4A-R.2` (`3a0653f`): `templates/gift_card.liquid`, `assets/section--gift-card.css`, locales (`layout none`, `noindex`, QR, Apple Wallet, print).
- `4A-R.3` (`cc248db`): deleted unused `snippets/image.liquid` (0 callers).
- `4A-R.4` (`4a860f2`): `tests/node/template-contract.test.mjs` (4/4 node; `page.contact.json` present).
- `4A-R.5` (docs): `IMPLEMENTATION-STATUS.md`, `VERIFICATION-LEDGER.md`.
- **OWNER CHECK (4A-R):**
  1. Password page layout, contrast, logo/shop.name, message, hairline rule.
  2. Wrong-password error displays below field with `aria-describedby`.
  3. Gift card page (theme editor): balance, code, 160px QR, Apple Wallet, expiry, print.
  4. RTL layout (`dir="rtl"`) on password and gift card pages.
  5. 360px viewport: stacked password form row and unclipped gift card.

## STATUS (Batch 4B-1, base `20321c0`; cart logic + cart page; no visual level claimed)
- `4B1.1` (`74d11e8`): `lineQuantity`, `reconcileCartSnapshot`, `coalesceQtyOps` in `assets/core--commerce-logic.js` + `tests/node/cart-logic.test.mjs` (19/19 node).
- `4B1.2` (`c32ba88`): `assets/core--cart.js` (`createCart` using Liquid routes + `.js`, existing `core--request` queue, reconcile on uncertain failure, coalescing, `core--events`) + `tests/node/core-cart.test.mjs` (8/8 node).
- `4B1.3` (`c66454f`): `snippets/cart-line.liquid`, `snippets/cart-summary.liquid`, `sections/main-cart.liquid`, `assets/section--main-cart.css`, `assets/component--cart-items.js`, `layout/theme.liquid` (importmap), `config/settings_schema.json` (`cart_show_note`), locales (CODE_WRITTEN; no browser).
- `4B1.4` (docs): `BATCH-4-PLAN.md`, `WEB-COMPONENTS.md`, `component-contract.md`, `IMPLEMENTATION-STATUS.md`, `VERIFICATION-LEDGER.md`.
- **OWNER CHECK (4B-1):**
  1. Change quantity and remove line item (with JS and without JS).
  2. Order note persists across reload and checkout.
  3. Stock-limit adjustment / DENY 422 message appears inline with `role="alert"`.
  4. Checkout button navigates to checkout with current items and note.
  5. Accelerated checkout buttons render unstyled outside form and hide when cart empties.
  6. RTL layout (`dir="rtl"`) on cart page.
  7. 360px viewport: order-slip rows and summary stack cleanly with no horizontal overflow.

## STATUS (Batch L1, base `4506fb4`; Stage A/B/C CODE_WRITTEN; no visual level claimed)
- `L1-A1` (`c6de8c1`): `dev--harness.js` bare `@ironwood/*` imports + H6 inline-end edge check; `module-graph` `KNOWN_DEBT` = 0.
- `L1-A2` (`efe84a2`, `146ee9a`): `core--request.js` returns `status` and parsed `data` on failures and keeps FormData without `Content-Type`; `core--cart.js` reconciles with 1 GET on ANY failed mutation (`cart:updated` then `cart:error`, never re-POST); `component--cart-items.js` redraws via Section Rendering GET and shows error after redraw; `core-cart-integration.test.mjs` (8/8 node); updated `core-cart.test.mjs` and `core-request.test.mjs`.
- `L1-A3` (`29d6fc8`): `tests/node/css-tokens.test.mjs` (0 missing bare `var(--color-*)` refs).
- `L1-B1` (`a15bd94`): `sections/cart-drawer.liquid`, `assets/component--cart-drawer.js`, `assets/section--cart-drawer.css`, `layout/theme.liquid`, locales (reuses `cart-line`, `cart-summary`, `ironwood-cart-items`; inline-end, no express buttons).
- `L1-B2` (`8281362`): `assets/component--product-form.js` + minimal wrapper in `main-product.liquid` (drawer submit, disables + `aria-busy`, inline `role="alert"`, never intercepts dynamic checkout).
- `L1-B3` (`ad6f514`): `sections/header.liquid`, `snippets/mobile-nav-drawer.liquid`, `assets/section--header.css`, cart badge + plural aria-label sync, `<shopify-account>`.
- `L1-B4` (`161d031`): `sections/footer.liquid` `show_follow_on_shop` setting + `{{ shop | login_button: action: 'follow' }}`.
- `L1-B5` (`c10cf81`): documented `ironwood-cart-drawer` and `ironwood-product-form` contracts.
- `L1-C1` (`ec2eaba`): `galleryKeyIndex`, `mediaIndexForId`, `createSequence` in `core--commerce-logic.js` + `tests/node/pdp-logic.test.mjs` (14/14 node).
- `L1-C2` (`b40d563`): `main-product.liquid` blocks (vendor, title, price, tax_note, variant_picker, quantity_selector, buy_buttons, sku_weight, description, collapsible_row, custom_liquid, @app), `templates/product.json`, `section--main-product.css`, `price.liquid` `no_fallback`, locales.
- `L1-C3` (`867461e`): `snippets/variant-picker.liquid`, `assets/component--variant-picker.js` (option_values GET, abort + sequence, no variant JSON/loop, keeps buy-button container, updates `input[name="id"]`, `replaceState ?variant=`, focus restore).
- `L1-C4` (`15fbf28`): `snippets/product-gallery.liquid`, `assets/component--product-gallery.js` (all media types, model viewer UI only if model exists, scroll-snap, thumbnails, RTL keys, pause on switch, existing `<ironwood-dialog>` zoom).
- `L1-C5` (`5b22d83`): `snippets/gift-card-recipient.liquid` (original, disabled when unchecked, timezone offset, field errors).
- **OWNER CHECK (L1):**
  1. Cart drawer opens on add (never on `cart:updated` alone), slides from inline-end (LTR/RTL), closes via button/Escape/backdrop, returns focus.
  2. Header cart badge + plural label update on add/change/remove; `<shopify-account>` visible desktop and mobile; no overflow at 320px.
  3. Footer Follow on Shop button renders unstyled when enabled.
  4. Failed cart mutation (DENY 422 / offline) redraws server truth and shows message inline after redraw.
  5. PDP layout >=62rem (7fr media | 5fr sticky info) and stacked below; thumbnails inline-start >=62rem, row below; no overflow at 320px/360px.
  6. Variant picker swaps price/picker/SKU/weight/media, hides price + sets Unavailable on missing combo, keeps focus, updates `?variant=`, updates dynamic checkout/payment_terms.
  7. Gift card recipient form submits properties when checked, disables when unchecked, shows field errors.
  8. Media gallery: swipe, thumbnails, RTL arrow keys, zoom dialog, video/3D pause on switch, stacked without JS.

## Open TODOs
- `phase3` tagged (3K owner checks OPEN).
- Featured product section, pickup availability, product recommendations, quick add (`BATCH-4-PLAN.md`).
- Free-delivery bar: DROPPED by owner decision (4B-1). No discount-code input.
- `css-layout` debt: `section--footer.css:53` (1).
- Locale files for storefront strings in `ar`/`hi` (Phase 9).
- `P7-contact`: contact template + `{% form 'contact' %}` section, verify on preview URL.
- `KNOWN_DEBT`: `encoding`=0, `module-graph`=0, `schema-lint`=12, `css-logical`=9, `css-layout`=1.
- **NEXT:** Owner verifies 3K, 4A, 4A-R, 4B-1, and L1 checks; proceed to Batch 4D (pickup, recommendations, quick add).
