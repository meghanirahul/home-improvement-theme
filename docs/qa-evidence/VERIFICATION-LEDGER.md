# Verification Ledger

**Staleness:** STALE iff `git diff --name-only <verified-at>..HEAD -- <files>` non-empty.
**Gate-9:** `4faf76e` PASS 22/22, 1 SKIP, owner-verified (`docs/qa-evidence/gate-attempt-9.md`).
**Detail archive:** `docs/archive/LEDGER-DETAIL.md`.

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
|H9|Qty clamp|component--quantity-selector.js, core--ui-logic.js, core--base-element.js|4faf76e|PASS|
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

> Archived rows (2a/2b/3D/3E/3F/3H/3G): `docs/archive/LEDGER-DETAIL.md`.

## Phase 3 & Owner-Verified (Manual)
|Row|Proves|Files|At|Status|
|-|-|-|-|-|
|3.1|Announce|sections/announcement-bar.liquid, section--announcement-bar.css|553761b|VISUALLY_VERIFIED (agent)|
|3.2|Header/D1-3|sections/header.liquid, section--header.css|553761b|VISUALLY_VERIFIED (agent)|
|3.3|Mob nav|mobile-nav-drawer, component--mobile-nav.css, drawer.css, header|1e57ace|VISUALLY_VERIFIED (LTR 360)|
|CC.1-2|Drawer/chev|component--drawer.css, component--mobile-nav.css|6bf1f6c/1e57ace|VISUALLY_VERIFIED|
|3.4|Mega menu|component--mega-menu.{js,css}, mega-menu.liquid, ui-logic, header|fc0a59c|CODE_WRITTEN / UNVERIFIED|
|3.5|Footer|footer.liquid, section--footer.css, localization-form, footer-group|6d9b859|VISUALLY_VERIFIED layout|
|3G.3|Utility bar|utility-bar.liquid, section--utility-bar.css, locales|6751096|CODE_WRITTEN / UNVERIFIED|
|3I-ov-card|Card sizing|mega-menu.css, mega-card.liquid|3cd8e20|Owner-verified (manual; single card)|
|3I-ov-util|Utility bar|utility-bar.liquid, section--utility-bar.css|ecb47c8|Owner-verified (manual)|
|3I-ov-dup|Dup ID check|FooterCountry fixed; shopify-section dups -> 3J.2|ecb47c8|Owner-verified (manual)|
|3I-ov-harn|Harness 1920|dev-harness.liquid, dev--harness.js|37e15ff|Owner-verified (22 PASS, 1 SKIP)|
|3I-ov-cons|Console|home, coll, prod|37e15ff|Owner-verified (clean)|

## Batch 3J (base `5345865`; 202/202 node, theme-check 70/1 warn)
|Row|Proves|Files|At|Status|
|-|-|-|-|-|
|3J.1|HTML dir|layout/theme.liquid, snippets/text-direction.liquid|0f65f1e|owner-verified (manual)|
|3J.1-t|RTL list test|tests/node/rtl-direction.test.mjs|0f65f1e|owner-verified (manual); 1/1 node|
|3J.2|Reserved IDs|12 sections (shopify-section- -> section.id-root)|f74c5f7|owner-verified (manual)|
|3J.2-t|Reserved test|tests/node/liquid-ids.test.mjs|f74c5f7|owner-verified (manual); 2/2 node|
|3J.3|nextOptionIdx|assets/core--ui-logic.js|79a3220|owner-verified (manual)|
|3J.3-t|Option tests|tests/node/ui-logic-3j.test.mjs|79a3220|owner-verified (manual); 10/10 node|
|3J.4a|Loc markup/CSS|localization-form.liquid, component--localization-form.css, footer/util CSS|1ad49fa|OPEN (selector panel positioning pending 3K check)|
|3J.4b|Loc JS/docs|component--localization-form.js, WEB-COMPONENTS.md, component-contract.md|08f5bde|OPEN (selector panel positioning pending 3K check)|
|3J.4c|Loc tests|tests/node/localization-markup.test.mjs, liquid-ids.test.mjs|1776826|owner-verified (manual); 4/4 node|
|3J.5|Announce sel|announcement-bar, section--announcement-bar.css, utility-bar, footer, schema|ad51e92|OPEN (selector panel positioning pending 3K check)|
|3J.6|Roadmap P5|docs/specs/10-phased-roadmap.md:94 (ECM-012..014)|3b70e36|owner-verified (manual)|
|3J.7a|Child markup|snippets/mega-child.liquid, snippets/mega-menu.liquid|6227b29|owner-verified (manual)|
|3J.7b|Child CSS|assets/component--mega-menu.css|51af4c6|owner-verified (manual)|

## Batch 3K (base `967ab40`; 222/222 node, theme-check 70/1 warn)
|Row|Proves|Files|At|Status|
|-|-|-|-|-|
|3K.1|Stacking audit|read-only (header 200 vs panel 100; no overflow clip)|967ab40|CODE_WRITTEN (read-only complete)|
|3K.2|UnusedDocParam|snippets/localization-form.liquid:9,48 (`class` already used; no caller passes it)|967ab40|CODE_WRITTEN (no change)|
|3K.3|Pure logic|assets/core--ui-logic.js, tests/node/ui-logic-3k.test.mjs|b47c037|CODE_WRITTEN (16/16 node)|
|3K.4|Clamp/flip/Back|component--localization-form.{js,css}, WEB-COMPONENTS.md, component-contract.md|229c521|CODE_WRITTEN / UNVERIFIED|
|3K.5|Stacking CSS|section--{announcement-bar,utility-bar,footer}.css, tests/node/css-stacking.test.mjs|2dc8643|CODE_WRITTEN (4/4 node) / UNVERIFIED|

## OWNER CHECK (Batch 3K)
|Row|Check|Status|
|-|-|-|
|3K-ov-vis|Panels fully visible at 320/360/414/768/1024, LTR+RTL, 1 and 2 selectors|OPEN|
|3K-ov-ann|Announcement panel opens above sticky header|OPEN|
|3K-ov-ftr|Footer panel opens upward unclipped|OPEN|
|3K-ov-kbd|Keyboard navigation and Back (bfcache pageshow re-enable) still work|OPEN|

## Batch 4A (base `e9592bb`; 252/252 node, theme-check 70/4 warn)
|Row|Proves|Files|At|Status|
|-|-|-|-|-|
|4A.0|Skeleton + tag audit|read-only (ADR-011, blob diff vs v2/v1.0.0, commerce grep)|e9592bb|CODE_WRITTEN|
|4A.1|Commerce pure logic|assets/core--commerce-logic.js, tests/node/commerce-logic.test.mjs|3e8f8e2|CODE_WRITTEN (30/30 node)|
|4A.2|Price snippet|snippets/price.liquid, locales/en.default.json|19c6d44|CODE_WRITTEN|
|4A.3|Product card + badges|snippets/product-card.liquid, assets/component--product-card.css, locales/en.default.json|8d1ecf9|CODE_WRITTEN|
|4A.4|Plan, ADR-019, status|docs/BATCH-4-PLAN.md, docs/ARCHITECTURE-DECISIONS.md, docs/IMPLEMENTATION-STATUS.md, docs/qa-evidence/VERIFICATION-LEDGER.md|pending|CODE_WRITTEN|

## OWNER CHECK (Batch 4A)
|Row|Check|Status|
|-|-|-|
|4A-ov-alt|Product card image alt falls back to product title when empty|OPEN|
|4A-ov-sale|Sale price and compare-at show visually hidden labels when compare-at > price|OPEN|
|4A-ov-badge|Single card badge renders (Sold out wins over Sale)|OPEN|
|4A-ov-from|Varying-price multi-variant card shows "From {price_min}" with no compare-at|OPEN|
|4A-ov-rtl|Product card and price layout in RTL (`dir="rtl"`)|OPEN|

## Batch 4A-R (base `69a7f1c`; 256/256 node, theme-check 70/4 warn)
|Row|Proves|Files|At|Status|
|-|-|-|-|-|
|4A-R.1|Password OS 2.0|layout/password.liquid, templates/password.json, sections/main-password.liquid, assets/section--password.css, locales (deleted templates/password.liquid)|337cd53|CODE_WRITTEN|
|4A-R.2|Gift card page|templates/gift_card.liquid, assets/section--gift-card.css, locales|3a0653f|CODE_WRITTEN|
|4A-R.3|Remove image.liquid|deleted snippets/image.liquid (0 callers)|cc248db|CODE_WRITTEN|
|4A-R.4|Template contract|tests/node/template-contract.test.mjs|4a860f2|CODE_WRITTEN (4/4 node)|
|4A-R.5|Status and ledger|docs/IMPLEMENTATION-STATUS.md, docs/qa-evidence/VERIFICATION-LEDGER.md|pending|CODE_WRITTEN|

## OWNER CHECK (Batch 4A-R)
|Row|Check|Status|
|-|-|-|
|4A-R-ov-pw|Password page (structure field, start column, logo/name, message, rule, copper CTA)|OPEN|
|4A-R-ov-err|Wrong-password error shown under field via `aria-describedby`|OPEN|
|4A-R-ov-gc|Gift card page in theme editor (balance, code, 160px QR, Apple Wallet, expiry, print)|OPEN|
|4A-R-ov-rtl|RTL layout on password and gift card pages|OPEN|
|4A-R-ov-360|360px layout (password form stacked below 30rem, gift card fits cleanly)|OPEN|

## Batch 4B-1 (base `20321c0`; cart logic + cart page; no visual level claimed)
|Row|Proves|Files|At|Status|
|-|-|-|-|-|
|4B1.1|Pure cart logic|assets/core--commerce-logic.js, tests/node/cart-logic.test.mjs|74d11e8|CODE_WRITTEN (19/19 node)|
|4B1.2|Cart API client|assets/core--cart.js, tests/node/core-cart.test.mjs|c32ba88|CODE_WRITTEN (8/8 node)|
|4B1.3|Order-slip cart page|sections/main-cart.liquid, snippets/cart-{line,summary}.liquid, assets/component--cart-items.js, assets/section--main-cart.css, layout/theme.liquid, config/settings_schema.json, locales|c66454f|CODE_WRITTEN|
|4B1.4|Docs and contracts|docs/BATCH-4-PLAN.md, docs/WEB-COMPONENTS.md, .agents/rules/component-contract.md, docs/IMPLEMENTATION-STATUS.md, docs/qa-evidence/VERIFICATION-LEDGER.md|pending|CODE_WRITTEN|

## OWNER CHECK (Batch 4B-1)
|Row|Check|Status|
|-|-|-|
|4B1-ov-qty|Change quantity and remove item (JS and no-JS)|OPEN|
|4B1-ov-note|Order note persists across reload and checkout|OPEN|
|4B1-ov-stock|Stock-limit adjustment and DENY 422 message inline via `role="alert"`|OPEN|
|4B1-ov-chk|Checkout proceeds with updated lines and note|OPEN|
|4B1-ov-acc|Accelerated checkout buttons unstyled outside form and hidden when empty|OPEN|
|4B1-ov-rtl|RTL layout (`dir="rtl"`) on cart page|OPEN|
|4B1-ov-360|360px viewport layout without horizontal overflow|OPEN|

## Batch L1 (base `4506fb4`; A1-A3, B1-B5, C1-C5; no visual level claimed)
|Row|Proves|Files|At|Status|
|-|-|-|-|-|
|L1-A1|Harness imports + H6 edge|assets/dev--harness.js, tests/node/module-graph.test.mjs|c6de8c1|CODE_WRITTEN (module-graph debt 0)|
|L1-A2|Request status/data + cart reconcile|assets/core--{request,cart}.js, assets/component--cart-items.js, tests/node/core-cart{,-integration}.test.mjs, tests/node/core-request.test.mjs|efe84a2, 146ee9a|CODE_WRITTEN|
|L1-A3|CSS color tokens test|tests/node/css-tokens.test.mjs|29d6fc8|CODE_WRITTEN (0 missing)|
|L1-B1|Cart drawer section/JS/CSS|sections/cart-drawer.liquid, assets/component--cart-drawer.js, assets/section--cart-drawer.css, layout/theme.liquid, locales|a15bd94|CODE_WRITTEN|
|L1-B2|Product form wrapper|assets/component--product-form.js, sections/main-product.liquid|8281362|CODE_WRITTEN|
|L1-B3|Header cart + account|sections/header.liquid, snippets/mobile-nav-drawer.liquid, assets/section--header.css, assets/component--cart-{drawer,items}.js|ad6f514|CODE_WRITTEN|
|L1-B4|Footer Follow on Shop|sections/footer.liquid|161d031|CODE_WRITTEN|
|L1-B5|Stage B docs|docs/WEB-COMPONENTS.md, .agents/rules/component-contract.md|c10cf81|CODE_WRITTEN|
|L1-C1|Pure PDP logic|assets/core--commerce-logic.js, tests/node/pdp-logic.test.mjs|ec2eaba|CODE_WRITTEN (14/14 node)|
|L1-C2|Main product blocks + CSS|sections/main-product.liquid, templates/product.json, snippets/price.liquid, assets/section--main-product.css, locales|b40d563|CODE_WRITTEN|
|L1-C3|Variant picker|snippets/variant-picker.liquid, assets/component--variant-picker.js|867461e|CODE_WRITTEN|
|L1-C4|Product gallery + zoom|snippets/product-gallery.liquid, assets/component--product-gallery.js|15fbf28|CODE_WRITTEN|
|L1-C5|Gift card recipient|snippets/gift-card-recipient.liquid|5b22d83|CODE_WRITTEN|

## OWNER CHECK (Batch L1 - B & C)
|Row|Check|Status|
|-|-|-|
|L1-B-ov-drawer|Drawer opens on add only, slides inline-end (LTR/RTL), closes Escape/backdrop/button, returns focus|OPEN|
|L1-B-ov-header|Header badge + plural label sync; `<shopify-account>` visible desktop + mobile; no 320px overflow|OPEN|
|L1-B-ov-follow|Follow on Shop button renders unstyled in footer when enabled|OPEN|
|L1-B-ov-err|Failed cart mutation (DENY 422 / offline) redraws server truth and shows error after redraw|OPEN|
|L1-C-ov-layout|PDP >=62rem (7fr/5fr sticky info) and stacked below; thumbs inline-start >=62rem, row below|OPEN|
|L1-C-ov-variant|Picker swaps price/picker/SKU/weight/media, handles unavailable combo, keeps focus, updates `?variant=` and checkout/terms|OPEN|
|L1-C-ov-gift|Gift card recipient fields disabled when unchecked, submitted when checked, errors at field|OPEN|
|L1-C-ov-media|Gallery swipe, thumbnails, RTL arrow keys, zoom dialog, pause media on switch, stacked no-JS|OPEN|

## Automated Guardrails (Batch L1)
- `encoding`: KNOWN_DEBT=0.
- `module-graph`: KNOWN_DEBT=0.
- `schema-lint`: KNOWN_DEBT=12 (`custom-liquid`:2, `dev-harness`:10).
- `css-logical`: KNOWN_DEBT=9 (`base`:1, `drawer`:8).
- `css-layout`: KNOWN_DEBT=1 (`section--footer.css`:1).
- `css-tokens`: 0 missing.

## Deferred TODOs
- `phase3` tagged (3J owner-verified except selector panel positioning; 3K owner checks OPEN).
- `section--footer.css:48`: `css-layout` debt (`auto-fit` minmax).
- `dev--harness.js:38-39`: relative imports -> `@ironwood/*` at next harness edit.
- Locale files for storefront strings in `ar`/`hi` (Phase 9).
- `P7-contact`: contact template + `{% form 'contact' %}` section, verify on preview URL.
- `cart_type`: inert (`config/settings_schema.json:531-539`); wire in Phase 4 (`4B`).
- `H6-360`: HARNESS-BUG (`dev--harness.js:383,422` vs `component--drawer.css:56,84-85`).
- `Transparent header`: deferred to Phase 7. `Phase 10/12`: `M-ReducedMotion`, `M-Zoom`, `M-WpmGrowth`.
