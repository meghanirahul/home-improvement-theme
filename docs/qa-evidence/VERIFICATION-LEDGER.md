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

> Manual/2a/2b/3D/3E/3F/3H.0-3H.6/3G.1-3G.2 rows archived in `docs/archive/LEDGER-DETAIL.md`.

## Phase 3 Rows
|Row|Proves|Files|At|Status|
|-|-|-|-|-|
|3.1|Announce|sections/announcement-bar.liquid, assets/section--announcement-bar.css|553761b|VISUALLY_VERIFIED (agent)|
|3.2|Header/D1-3|sections/header.liquid, assets/section--header.css|553761b|VISUALLY_VERIFIED (agent)|
|3.3|Mob nav|mobile-nav-drawer.liquid, component--mobile-nav.css, component--drawer.css, header|1e57ace|VISUALLY_VERIFIED (LTR 360; RTL manual)|
|CC.1|Drawer bg/flex|assets/component--drawer.css|6bf1f6c|VISUALLY_VERIFIED (archived detail)|
|CC.2|1x chevron|assets/component--mobile-nav.css|1e57ace|VISUALLY_VERIFIED (archived detail)|
|3.4|Mega menu|component--mega-menu.{js,css}, mega-menu.liquid, core--ui-logic.js, header.liquid|fc0a59c|CODE_WRITTEN / UNVERIFIED|
|3.5|Footer|footer.liquid, section--footer.css, localization-form.liquid, footer-group.json|6d9b859|VISUALLY_VERIFIED layout; defaults INT|
|3G.3|Utility bar|sections/utility-bar.liquid, assets/section--utility-bar.css, locales|6751096|CODE_WRITTEN / UNVERIFIED|

## Batch 3I & Owner-Verified (Manual)
|Row|Proves|Files|At|Status|
|-|-|-|-|-|
|3H-ov-lay|Header layouts|sections/header.liquid, snippets/mega-menu.liquid, snippets/mega-card.liquid|3764f4b|Owner-verified (manual; Theme Editor)|
|3H-ov-pro|Promo 1+2|snippets/mega-promo.liquid, sections/header-group.json|3764f4b|Owner-verified (manual; Theme Editor)|
|3H-ov-hov|Promo hover|assets/component--mega-menu.css|3764f4b|Owner-verified (manual; Theme Editor)|
|3I-ov-menu|Incognito preview|mega menu + importmap (`74847d7`)|37e15ff|Owner-verified (manual; works after importmap fix)|
|3I-ov-harn|Harness 1920|sections/dev-harness.liquid, assets/dev--harness.js|37e15ff|Owner-verified (manual; ALL 22 CHECKS PASS (1 SKIP))|
|3I-ov-cons|Console clean|home, collection, product pages|37e15ff|Owner-verified (manual; console clean)|
|3I.1|Card+promo cap|assets/component--mega-menu.css, snippets/mega-card.liquid, snippets/mega-promo.liquid|3cd8e20|CODE_WRITTEN / UNVERIFIED|
|3I.2|Layout guard|tests/node/css-layout.test.mjs|64a5059|FUNCTIONALLY_VERIFIED (1/1 node; 17 CSS, mega-menu=0, KNOWN_DEBT=1)|
|3I.3|ID prefix|snippets/localization-form.liquid, sections/utility-bar.liquid|ecb47c8|CODE_WRITTEN / UNVERIFIED|
|3I.3-t|ID prefix test|tests/node/liquid-ids.test.mjs|ecb47c8|FUNCTIONALLY_VERIFIED (1/1 node; derived=4, Utility)|
|3I.4|Roadmap lines|docs/specs/10-phased-roadmap.md (lines 16, 70, 72)|e26b1a4|CODE_WRITTEN (ECM-012..014 -> Phase 5)|

## Automated Guardrails (Batch 3I, 188/188 node, theme-check 68 files / 0 offenses)
- `encoding.test.mjs`: 105 files, KNOWN_DEBT=0, 0 findings.
- `module-graph.test.mjs`: 18 prod (21 total incl. `dev--*`), 6 importmap (`asset_url`), 24 edges, KNOWN_DEBT=2 (`dev--harness.js:38,39`).
- `schema-lint.test.mjs`: 23 sections, header=0, utility-bar=0, KNOWN_DEBT=12 (`custom-liquid`:2, `dev-harness`:10).
- `css-logical.test.mjs`: 17 CSS files, shell=0, utility-bar=0, KNOWN_DEBT=9 (`base`:1, `component--drawer`:8).
- `css-layout.test.mjs`: 17 CSS files, mega-menu=0, KNOWN_DEBT=1 (`section--footer.css`:1).
- `liquid-ids.test.mjs`: 1/1 pass (derived=4, utility `id_prefix='Utility'`).

## Deferred TODOs
- `dev--harness.js:38-39`: relative imports; switch to `@ironwood/*` at next harness edit.
- `P7-contact`: contact template + `{% form 'contact' %}` section, verify on preview URL.
- `cart_type`: inert (`config/settings_schema.json:531-539`); wire in Phase 4 (`4B`).
- `H6-360`: HARNESS-BUG (`assets/dev--harness.js:383,422` vs `assets/component--drawer.css:56,84-85`).
- `Transparent header`: deferred to Phase 7.
- `Predictive search`: ECM-012..014 moved to Phase 5 (roadmap line 94 pending owner approval).
- `Phase 10/12`: `M-ReducedMotion`, `M-Zoom`, `M-WpmGrowth`; `/favicon.ico` 404 & CSP (ENV).
