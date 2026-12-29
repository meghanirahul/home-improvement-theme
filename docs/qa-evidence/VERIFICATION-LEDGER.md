# Verification Ledger

**Staleness:** STALE iff `git diff --name-only <verified-at>..HEAD -- <files>` non-empty.
**Gate-9:** `4faf76e` PASS 22/22, 1 SKIP, owner-verified (`docs/qa-evidence/gate-attempt-9.md`).
**Detail archive:** `docs/archive/LEDGER-DETAIL.md` (includes 2a/2b/3D-3H/3J/3K/4A/4A-R/4B-1).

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

## Batch L1 (base `4506fb4`; A1-A3, B1-B5, C1-C5; CODE_WRITTEN)
|Row|Proves|Files|At|Status|
|-|-|-|-|-|
|L1-A1|Harness imports + H6 edge|dev--harness.js, module-graph.test.mjs|c6de8c1|CODE_WRITTEN|
|L1-A2|Request status/data + cart reconcile|core--{request,cart}.js, component--cart-items.js, tests|efe84a2, 146ee9a|CODE_WRITTEN|
|L1-A3|CSS color tokens test|tests/node/css-tokens.test.mjs|29d6fc8|CODE_WRITTEN (0 missing)|
|L1-B1|Cart drawer|sections/cart-drawer.liquid, component--cart-drawer.js, section--cart-drawer.css, layout/theme.liquid, locales|a15bd94|CODE_WRITTEN|
|L1-B2|Product form wrapper|component--product-form.js, main-product.liquid|8281362|CODE_WRITTEN|
|L1-B3|Header cart + account|header.liquid, mobile-nav-drawer.liquid, section--header.css, cart-{drawer,items}.js|ad6f514|CODE_WRITTEN|
|L1-B4|Footer Follow on Shop|sections/footer.liquid|161d031|CODE_WRITTEN|
|L1-B5|Stage B docs|WEB-COMPONENTS.md, component-contract.md|c10cf81|CODE_WRITTEN|
|L1-C1|Pure PDP logic|core--commerce-logic.js, pdp-logic.test.mjs|ec2eaba|CODE_WRITTEN (14/14 node)|
|L1-C2|Main product blocks + CSS|main-product.liquid, product.json, price.liquid, section--main-product.css, locales|b40d563|CODE_WRITTEN|
|L1-C3|Variant picker|snippets/variant-picker.liquid, component--variant-picker.js|867461e|CODE_WRITTEN|
|L1-C4|Product gallery + zoom|snippets/product-gallery.liquid, component--product-gallery.js|15fbf28|CODE_WRITTEN|
|L1-C5|Gift card recipient|snippets/gift-card-recipient.liquid|5b22d83|CODE_WRITTEN|

## Batch L1-F1 (base `7edfc68`; cart integrity fixes; CODE_WRITTEN)
|Row|Proves|Files|At|Status|
|-|-|-|-|-|
|L1-F1.1|Variant pending/fail + buyState|core--commerce-logic.js, component--variant-picker.js, component--product-form.js, main-product.liquid, en.default.json, tests|c7a7162|CODE_WRITTEN|
|L1-F1.2|Lost add + raw errors + addOutcome|core--commerce-logic.js, core--cart.js, component--product-form.js, main-product.liquid, en.default.json, tests|941f123|CODE_WRITTEN|
|L1-F1.3|Qty rules + no form.id|component--variant-picker.js, tests/node/l1f1.test.mjs|8b92499|CODE_WRITTEN|
|L1-F1.4|Native qty dedupe + quantityEvents|core--ui-logic.js, component--quantity-selector.js, tests/node/l1f1.test.mjs|1494c1d|CODE_WRITTEN|

## OPEN Owner Checks (3K, 4A, 4A-R, 4B-1, L1, L1-F1)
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

## Automated Guardrails (Batch L1-F1)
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
- Locale files `ar`/`hi` (Phase 9); `P7-contact` (Phase 7).
- `cart_type`: inert (`config/settings_schema.json:531-539`); wire in Phase 4 (`4B`).
- `H6-360`: HARNESS-BUG (`dev--harness.js:383,422` vs `component--drawer.css:56,84-85`).
- `Transparent header`: deferred to Phase 7. `Phase 10/12`: `M-ReducedMotion`, `M-Zoom`, `M-WpmGrowth`.
