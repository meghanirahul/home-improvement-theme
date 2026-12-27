# Verification Ledger

**Staleness:** STALE iff `git diff --name-only <verified-at>..HEAD -- <files>` non-empty.
**Gate-9:** `4faf76e` PASS 22/22, 1 SKIP, owner-verified (`docs/qa-evidence/gate-attempt-9.md`).
**Detail archive:** `docs/archive/LEDGER-DETAIL.md`.

## Harness Rows (all PASS below are NOT STALE, owner-verified at gate-9)
|Row|Proves|Files|At|Status|
|-|-|-|-|-|
|H0|7 upgrades|assets/core--base-element.js, assets/component--dialog.js, assets/component--drawer.js, assets/component--accordion.js, assets/component--tabs.js, assets/component--quantity-selector.js, assets/component--toast.js, assets/component--loading-indicator.js|4faf76e|PASS|
|H1|Focus return|assets/component--dialog.js, assets/core--base-element.js, assets/core--utils.js|4faf76e|PASS|
|H2|Nested lock|assets/component--dialog.js, assets/core--base-element.js|4faf76e|PASS|
|H3|Remove lock|assets/component--dialog.js, assets/core--base-element.js|4faf76e|PASS|
|H4|Non-dismiss|assets/component--dialog.js, assets/core--base-element.js|4faf76e|PASS|
|H5|Backdrop|assets/component--dialog.js, assets/core--base-element.js|4faf76e|PASS|
|H6|Drawer end|assets/component--drawer.js, assets/component--drawer.css, assets/core--base-element.js|4faf76e|PASS (vw=1920; H6-360)|
|H7|Single-open|assets/component--accordion.js, assets/core--ui-logic.js, assets/core--base-element.js|4faf76e|PASS|
|H8|Tab keys|assets/component--tabs.js, assets/core--ui-logic.js, assets/core--base-element.js, assets/dev--harness.js|4faf76e|PASS|
|H9|Qty clamp|assets/component--quantity-selector.js, assets/core--ui-logic.js, assets/core--base-element.js|4faf76e|PASS|
|H10|Toast rules|assets/component--toast.js, assets/core--ui-logic.js, assets/core--base-element.js, assets/dev--harness.js|4faf76e|PASS (12a)|
|H11|Busy owners|assets/core--utils.js, assets/core--base-element.js|4faf76e|PASS|
|H12|Request err|assets/core--request.js, assets/core--base-element.js|4faf76e|PASS|
|H13|Storage|assets/core--storage.js, assets/core--base-element.js|4faf76e|PASS|
|H14|Privacy|assets/core--privacy.js|4faf76e|SKIP (accepted)|
|H15|Rebind|assets/component--dialog.js, assets/core--base-element.js|4faf76e|PASS|
|H16|Toast 1x|assets/component--toast.js, assets/core--events.js, assets/core--base-element.js|4faf76e|PASS|
|H17|Delegated|assets/component--dialog.js, assets/core--base-element.js|4faf76e|PASS|
|H18|Instr self|assets/dev--instrument.js, assets/dev--harness.js|4faf76e|PASS|
|H18e|Classifier|assets/dev--instrument.js, assets/dev--harness.js, assets/dev--listener-logic.js|4faf76e|PASS|
|H18f|L1 pos ctl|assets/dev--instrument.js, assets/dev--harness.js, assets/dev--listener-logic.js|4faf76e|PASS|
|H19|Block sel|assets/component--accordion.js, assets/component--tabs.js, assets/core--base-element.js, assets/dev--harness.js, sections/dev-harness.liquid|4faf76e|PASS|
|L1|3x reload|assets/core--base-element.js, assets/dev--harness.js, assets/dev--instrument.js, assets/dev--listener-logic.js, sections/dev-harness.liquid|4faf76e|PASS|

## compare() & D1
|Row|Proves|Files|At|Status|
|-|-|-|-|-|
|compare()|Key delta|assets/dev--instrument.js, assets/core--base-element.js, assets/dev--harness.js|2132b9e -> 4faf76e|STALE (not gate)|
|D1|Editor probe|assets/dev--instrument.js, assets/component--accordion.js, assets/component--tabs.js, sections/dev-harness.liquid|f2f7852|PASS, NOT STALE (owner, `docs/archive/phase2/gate-attempt-7.md`)|

> Manual rows archived in `docs/archive/LEDGER-DETAIL.md` (`M-NoJS` NOT STALE; `M-ReducedMotion`, `M-Zoom`, `M-WpmGrowth` P10).

> Batch 2a/2b (8 rows, NOT STALE) and restored refs (`bf94f62`, 5 rows) archived in `docs/archive/LEDGER-DETAIL.md` (`bf94f62`: 71 old = 50 current + 21 archived).

## Phase 3 Rows
|Row|Proves|Files|At|Status|
|-|-|-|-|-|
|3.1|Announce|sections/announcement-bar.liquid, assets/section--announcement-bar.css|553761b|VISUALLY_VERIFIED (agent)|
|3.2|Header/D1-3|sections/header.liquid, assets/section--header.css|553761b|VISUALLY_VERIFIED (agent)|
|3.3|Mob nav|snippets/mobile-nav-drawer.liquid, assets/component--mobile-nav.css, assets/component--drawer.css, sections/header.liquid, assets/section--header.css|1e57ace|VISUALLY_VERIFIED (LTR 360; RTL owner manual; H6-360)|
|CC.1|Drawer bg/flex|assets/component--drawer.css|6bf1f6c|VISUALLY_VERIFIED (agent screenshots; owner confirmation pending; `g-cc-drawer-360-ltr.png`; open bg `rgba(0,0,0,0)`, `display:flex`, pad/border `0px`; closed dialog not in a11y tree)|
|CC.2|1x chevron|assets/component--mobile-nav.css|1e57ace|VISUALLY_VERIFIED (agent screenshots; owner confirmation pending; `g-cc-drawer-360-ltr.png`; `.mobile-nav__summary::after` `content: none`)|
|3.4|Mega menu|assets/component--mega-menu.js, assets/component--mega-menu.css, snippets/mega-menu.liquid, assets/core--ui-logic.js, tests/node/ui-logic-3a.test.mjs, sections/header.liquid|fc0a59c|CODE_WRITTEN / UNVERIFIED|
|3.5|Footer|sections/footer.liquid, assets/section--footer.css, snippets/localization-form.liquid, sections/footer-group.json|6d9b859|VISUALLY_VERIFIED layout; defaults/newsletter INTEGRATED|

## Batch 3H/3G & Owner-Verified (Manual)
> 3D1/3E/3D2/3F and 3H.0-3H.5 rows archived in `docs/archive/LEDGER-DETAIL.md`.
> Note: Phase 2 harness rows (H0-H19, L1) are STALE after `74847d7` (import line switch to `@ironwood/*`); owner re-runs harness manually.

|Row|Proves|Files|At|Status|
|-|-|-|-|-|
|3H-ov-lay|Header layouts|sections/header.liquid, snippets/mega-menu.liquid, snippets/mega-card.liquid|3764f4b|Owner-verified (manual; columns/cards/sidebar in Theme Editor)|
|3H-ov-pro|Promo 1+2|snippets/mega-promo.liquid, sections/header-group.json|3764f4b|Owner-verified (manual; Theme Editor)|
|3H-ov-hov|Promo hover|assets/component--mega-menu.css|3764f4b|Owner-verified (manual; Theme Editor)|
|3H.6|Import map|layout/theme.liquid, assets/theme.js, assets/core--*.js, assets/component--*.js, tests/node/module-graph.test.mjs|74847d7|CODE_WRITTEN (185/185 node; theme-check 67 files, 0 offenses; P2 harness STALE)|
|3G.1a|UTF-8 byte fix|assets/component--quantity-selector.js|01a6afd|CODE_WRITTEN (replaced 0x97 with ASCII `-` in comment L103; fatal UTF-8 OK)|
|3G.1b|Encoding test|tests/node/encoding.test.mjs|7076b5b|FUNCTIONALLY_VERIFIED (1/1 node; 103 files, 0 debt, 0 findings)|
|3G.2a|Module identity|tests/node/module-graph.test.mjs|1c8ad18|FUNCTIONALLY_VERIFIED (1/1 node; 18 prod/21 total, 24 edges, KNOWN_DEBT=2 `dev--harness.js:38-39`)|
|3G.3|Utility bar|sections/utility-bar.liquid, assets/section--utility-bar.css, locales/en.default*.json|6751096|CODE_WRITTEN / UNVERIFIED (schema-lint 0 new, css-logical 0 new, encoding 0 findings)|

## Automated Guardrails
- `encoding.test.mjs`: 105 files, KNOWN_DEBT=0, 0 findings.
- `module-graph.test.mjs`: 18 prod (21 total incl. `dev--*`), 6 importmap (`asset_url`), 24 edges, KNOWN_DEBT=2 (`dev--harness.js:38,39`).
- `schema-lint.test.mjs`: 23 sections, header=0, utility-bar=0, KNOWN_DEBT=12 (`custom-liquid`:2, `dev-harness`:10).
- `css-logical.test.mjs`: 17 CSS files, shell=0, utility-bar=0, KNOWN_DEBT=9 (`base`:1, `component--drawer`:8).

## Phase 10 Checklist & Deferred TODOs
- `Owner manual`: preview/local mega menu after importmap, harness 1920 expect 22/1, RTL combinations, console clean on home/collection/product, add utility-bar in Theme Editor (note: dup localization IDs if both utility-bar and footer render selectors).
- `3G.2b`: at 1200px inner width with 2 promos, `@container (min-width: 75.5rem)` caps promos at `16rem` (main `40.5rem >= 36rem`, holds at 1440/1280); `20rem` fallback would be `32.5rem` (fails; not active at >=75.5rem).
- `P7-contact`: contact template + `{% form 'contact' %}` section, verify on preview URL.
- `4.x`: `cart_type` inert (`config/settings_schema.json:483-490`); `12a` (`H10`).
- `H6-360`: HARNESS-BUG (`assets/dev--harness.js:383,422` vs `assets/component--drawer.css:56,84-85`).
- `Phase 10/12`: `M-ReducedMotion`, `M-Zoom`, `M-WpmGrowth`; `/favicon.ico` 404 & CSP (ENV); roadmap lines `10-phased-roadmap.md:16,70,72` pending owner edit approval.
