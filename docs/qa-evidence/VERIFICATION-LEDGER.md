# Verification Ledger

**Staleness:** STALE iff `git diff --name-only <verified-at>..HEAD -- <files>` non-empty.
**Gate-9:** `4faf76e` PASS 22/22, 1 SKIP, owner-verified (`docs/qa-evidence/gate-attempt-9.md`).
**Detail archive:** `docs/archive/LEDGER-DETAIL.md` (includes 2a/2b/3D-3H/3J/3K/4A/4A-R/4B-1/L1).

## Harness Rows (PASS at gate-9; 1920 re-run owner-verified at 3I)
|Row|Proves|Files|At|Status|
|-|-|-|-|-|
|H0|7 upgrades|core--base-element, dialog, drawer, accordion, tabs, quantity-selector, toast, loading-indicator|4faf76e|PASS|
|H1|Focus return|component--dialog.js, core--base-element.js, core--utils.js|4faf76e|PASS|
|H2|Nested lock|component--dialog.js, core--base-element.js|4faf76e|PASS|
|H3|Remove lock|component--dialog.js, core--base-element.js|4faf76e|PASS|
|H4|Non-dismiss|component--dialog.js, core--base-element.js|4faf76e|PASS|
|H5|Backdrop|component--dialog.js, core--base-element.js|4faf76e|PASS|
|H6|Drawer end|component--drawer.js, component--drawer.css, core--base-element.js|4faf76e|PASS (vw=1920; H6-360)|
|H7|Single-open|component--accordion.js, core--ui-logic.js, core--base-element.js|4faf76e|PASS|
|H8|Tab keys|component--tabs.js, core--ui-logic.js, core--base-element.js, dev--harness.js|4faf76e|PASS|
|H9|Qty clamp|component--quantity-selector.js, core--ui-logic.js, core--base-element.js|4faf76e|STALE (L1-F1.4)|
|H10|Toast rules|component--toast.js, core--ui-logic.js, core--base-element.js, dev--harness.js|4faf76e|PASS (12a)|
|H11|Busy owners|core--utils.js, core--base-element.js|4faf76e|PASS|
|H12|Request err|core--request.js, core--base-element.js|4faf76e|PASS|
|H13|Storage|core--storage.js, core--base-element.js|4faf76e|PASS|
|H14|Privacy|core--privacy.js|4faf76e|SKIP (accepted)|
|H15|Rebind|component--dialog.js, core--base-element.js|4faf76e|PASS|
|H16|Toast 1x|component--toast.js, core--events.js, core--base-element.js|4faf76e|PASS|
|H17|Delegated|component--dialog.js, core--base-element.js|4faf76e|PASS|
|H18|Instr self|dev--instrument.js, dev--harness.js|4faf76e|PASS|
|H18e|Classifier|dev--instrument.js, dev--harness.js, dev--listener-logic.js|4faf76e|PASS|
|H18f|L1 pos ctl|dev--instrument.js, dev--harness.js, dev--listener-logic.js|4faf76e|PASS|
|H19|Block sel|accordion, tabs, core--base-element, dev--harness, sections/dev-harness.liquid|4faf76e|PASS|
|L1|3x reload|core--base-element, dev--harness, dev--instrument, dev--listener-logic, dev-harness.liquid|4faf76e|PASS|

## compare() & D1
|Row|Proves|Files|At|Status|
|-|-|-|-|-|
|compare()|Key delta|dev--instrument.js, core--base-element.js, dev--harness.js|2132b9e -> 4faf76e|STALE (not gate)|
|D1|Editor probe|dev--instrument.js, accordion.js, tabs.js, dev-harness.liquid|f2f7852|PASS, NOT STALE (owner)|

## Phase 3 Summary (owner-verified / open)
|Row|Proves|Files|At|Status|
|-|-|-|-|-|
|3.1|Announce|announcement-bar.liquid, section--announcement-bar.css|553761b|VISUALLY_VERIFIED (agent)|
|3.2|Header/D1-3|header.liquid, section--header.css|553761b|VISUALLY_VERIFIED (agent)|
|3.3|Mob nav|mobile-nav-drawer, component--mobile-nav.css, drawer.css, header|1e57ace|VISUALLY_VERIFIED (LTR 360)|
|CC.1-2|Drawer/chev|component--drawer.css, component--mobile-nav.css|6bf1f6c/1e57ace|VISUALLY_VERIFIED|
|3.4|Mega menu|component--mega-menu.{js,css}, mega-menu.liquid, ui-logic, header|fc0a59c|CODE_WRITTEN / UNVERIFIED|
|3.5|Footer|footer.liquid, section--footer.css, localization-form, footer-group|6d9b859|VISUALLY_VERIFIED layout|
|3G.3|Utility bar|utility-bar.liquid, section--utility-bar.css, locales|6751096|CODE_WRITTEN / UNVERIFIED|
|3I-ov-*|Card/util/dup/harn/cons|3I manual checks|37e15ff|Owner-verified (manual)|

## Batch L1-F1 (base `7edfc68`; cart integrity fixes; CODE_WRITTEN)
|Row|Proves|Files|At|Status|
|-|-|-|-|-|
|L1-F1.1|Variant pending/fail + buyState|core--commerce-logic.js, component--variant-picker.js, component--product-form.js, main-product.liquid, en.default.json, tests|c7a7162|CODE_WRITTEN|
|L1-F1.2|Lost add + raw errors + addOutcome|core--commerce-logic.js, core--cart.js, component--product-form.js, main-product.liquid, en.default.json, tests|941f123|CODE_WRITTEN|
|L1-F1.3|Qty rules + no form.id|component--variant-picker.js, tests/node/l1f1.test.mjs|8b92499|CODE_WRITTEN|
|L1-F1.4|Native qty dedupe + quantityEvents|core--ui-logic.js, component--quantity-selector.js, tests/node/l1f1.test.mjs|1494c1d|CODE_WRITTEN|

## Batch L1-F2 (base `3392f12`; gallery, importmap, gift card, flaky test; CODE_WRITTEN)
|Row|Proves|Files|At|Status|
|-|-|-|-|-|
|L1-F2.1|Gallery viewport scrollBy + IO + activeSlideIndex|core--commerce-logic.js, component--product-gallery.js, tests/node/l1f2.test.mjs|8b4ee32|CODE_WRITTEN|
|L1-F2.2|Ban relative imports + map component--drawer|module-graph.test.mjs, layout/theme.liquid, component--cart-drawer.js|557f1ed|CODE_WRITTEN|
|L1-F2.3|Gift card recipient no-JS + hide payment_button|gift-card-recipient.liquid, component--product-form.js, section--main-product.css, main-product.liquid, l1f2.test.mjs|2667f44|CODE_WRITTEN|
|L1-F2.4|Timeout test keep-alive interval|tests/node/core-request.test.mjs|8ebc2a9|CODE_WRITTEN (10/10 runs)|

## OPEN Owner Checks (3K, 4A, 4A-R, 4B-1, L1, L1-F1, L1-F2)
|Row|Check|Status|
|-|-|-|
|3K-ov-*|Panels 320-1024 LTR+RTL, announcement above header, footer upward, kbd/Back|OPEN|
|4A-ov-*|Card alt fallback, sale sr labels, single badge, From-price, RTL|OPEN|
|4A-R-ov-*|Password layout/error, gift card QR/Wallet/print, RTL, 360px|OPEN|
|4B1-ov-*|Cart qty/remove, note persist, 422 alert, checkout, express buttons, RTL, 360px|OPEN|
|L1-B-ov-drawer|Drawer opens on add only, slides inline-end, closes Escape/backdrop/btn, focus return|OPEN|
|L1-B-ov-header|Header badge + plural sync; `<shopify-account>` desktop + mobile; no 320px overflow|OPEN|
|L1-B-ov-follow|Follow on Shop button unstyled in footer when enabled|OPEN|
|L1-B-ov-err|Failed cart mutation redraws server truth and shows error after redraw|OPEN|
|L1-C-ov-layout|PDP >=62rem (7fr/5fr sticky info) stacked below; thumbs inline-start/row|OPEN|
|L1-C-ov-variant|Picker swaps price/picker/SKU/weight/media, unavailable combo, focus, `?variant=`, checkout/terms|OPEN|
|L1-C-ov-gift|Gift card recipient disabled unchecked, submitted checked, field errors|OPEN|
|L1-C-ov-media|Gallery swipe, thumbs, RTL arrow keys, zoom dialog, pause media, no-JS stack|OPEN|
|L1-F1-ov-1|Pending variant disables submit, blocks add, restores radios/id on error|OPEN|
|L1-F1-ov-2|Lost add response shows unconfirmed msg and leaves drawer closed|OPEN|
|L1-F1-ov-3|Variant change clamps quantity input to new min/max/step|OPEN|
|L1-F1-ov-4|Typed quantity sends 1 POST (not 2) on cart page/drawer|OPEN|
|L1-F2-ov-1|Gallery thumb/variant switch does not jump page; init jumps to active slide; swipe syncs thumb & pauses media|OPEN|
|L1-F2-ov-2|Cart drawer opens normally via @ironwood/component--drawer importmap entry|OPEN|
|L1-F2-ov-3|Gift card recipient works without JS (fields visible, if_present), toggles with JS, hides dynamic checkout|OPEN|
|P4-A1-ov|Missing variant-state restores radios/error; multi-section gallery ignores other sectionId; update-url=false skips replaceState|OPEN|
|P4-A2-ov|Payment button hides on sold-out/unavailable/pending; disabled payment button looks disabled|OPEN|
|P4-A3-ov|Schema default announcement is neutral; owner reviews guarded header-group.json:17|OPEN|
|P4-B1-ov|Pickup summary + dialog (1 vs >1 label), address/phone, refetches on variant change, hides on empty/error|OPEN|
|P4-B2-ov|Recommendations fetch once near viewport; complementary block works; no injected scripts|OPEN|
|P4-B3-ov|Quick add on 1-variant available cards (collection/search/recs); Choose options multi/gift; none sold out|OPEN|
|P4-B4-ov|Sticky ATC (when added) shows scrolled past, mirrors text/price/disabled, inert hidden, hides on drawer/dialog|OPEN|
|P4-C1-ov|main-product renders identically via product-block snippet; @app blocks still render|OPEN|
|P4-C2-ov|Two featured-product copies act independently; h2 link, lazy img, no URL change, placeholder no fake price|OPEN|
|P4-D1-ov|Contact form labels/autocomplete, success status focus, linked error summary + aria-invalid|OPEN|

## P4-FINAL Commits (base `514127c`; CODE_WRITTEN)
A1 `8c07e24` | A2 `728c828` | A3 `916d630` | B1 `c052a6c` | B2 `570adc5` | B3 `2a680ad` | B4 `7f033a7` | C1 `d42c4ad` | C2 `3e7dfdf` | D1 `a7c14a2`

## Automated Guardrails (Batch P4-FINAL)
- `encoding`: KNOWN_DEBT=0.
- `module-graph`: KNOWN_DEBT=0.
- `schema-lint`: KNOWN_DEBT=12 (`custom-liquid`:2, `dev-harness`:10).
- `css-logical`: KNOWN_DEBT=9 (`base`:1, `drawer`:8).
- `css-layout`: KNOWN_DEBT=1 (`section--footer.css`:1).
- `css-tokens`: 0 missing.

## Deferred TODOs
- `phase3` tagged; H9 re-run (STALE after L1-F1.4).
- `section--footer.css:48`: `css-layout` debt (`auto-fit` minmax).
- `dev--harness.js:38-39`: relative imports -> `@ironwood/*` at next harness edit.
- Locale files `ar`/`hi` (Phase 9). `P7-contact`: DONE CODE_WRITTEN in P4-FINAL D1.
- `cart_type`: inert (`config/settings_schema.json:531-539`); wire in Phase 4 (`4B`).
- `H6-360`: HARNESS-BUG (`dev--harness.js:383,422` vs `component--drawer.css:56,84-85`).
- `Transparent header`: deferred to Phase 7. `Phase 10/12`: `M-ReducedMotion`, `M-Zoom`, `M-WpmGrowth`.
