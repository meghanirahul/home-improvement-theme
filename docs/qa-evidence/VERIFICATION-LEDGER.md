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

## Batch 3H & Owner-Verified (Manual)
> 3D1/3E/3D2/3F rows archived in `docs/archive/LEDGER-DETAIL.md`.
> Note: Phase 2 harness rows (H0-H19, L1) are STALE after `74847d7` (import line switch to `@ironwood/*`); owner re-runs harness manually.

|Row|Proves|Files|At|Status|
|-|-|-|-|-|
|3H-ov-lay|Header layouts|sections/header.liquid, snippets/mega-menu.liquid, snippets/mega-card.liquid|3764f4b|Owner-verified (manual; columns/cards/sidebar in Theme Editor, synced theme)|
|3H-ov-pro|Promo 1+2|snippets/mega-promo.liquid, sections/header-group.json|3764f4b|Owner-verified (manual; Theme Editor, synced theme)|
|3H-ov-hov|Promo hover|assets/component--mega-menu.css|3764f4b|Owner-verified (manual; Theme Editor, synced theme)|
|3H.0|Rule lines|.agents/rules/00-bootstrap.md, .agents/rules/read-map.md|6eeb324|CODE_WRITTEN (always-on 6048 B <= 6437 B; read-map 1329 B)|
|3H.1a|Module graph|tests/node/module-graph.test.mjs|fdb2aaa|FUNCTIONALLY_VERIFIED (1/1 node; updated in `74847d7`: 18 files, 6 map, 24 edges, 0 findings)|
|3H.1b|Schema lint|tests/node/schema-lint.test.mjs|c64490b|FUNCTIONALLY_VERIFIED (1/1 node; 22 sections, KNOWN_DEBT=12, header=0)|
|3H.1c|CSS logical|tests/node/css-logical.test.mjs|a4eca3c|FUNCTIONALLY_VERIFIED (1/1 node; 16 files, KNOWN_DEBT=9 after 3H.2a, shell=0)|
|3H.2a|RTL shell CSS|assets/component--mega-menu.css, assets/section--header.css, assets/section--footer.css, tests/node/css-logical.test.mjs|f900852|CODE_WRITTEN (css-logical shell=0, KNOWN_DEBT=9; no visual claim)|
|3H.2b|RTL arrow keys|assets/core--ui-logic.js, assets/component--mega-menu.js, tests/node/ui-logic-3h.test.mjs|8575178|CODE_WRITTEN / tests FUNCTIONALLY_VERIFIED (9/9 node; contract-attrs 3/3)|
|3H.2c|Cards + depth|snippets/mega-menu.liquid, assets/component--mega-menu.css|318bb06|CODE_WRITTEN (max 5 L3 links under card group; no visual claim)|
|3H.2d|Panel rules|assets/component--mega-menu.css, snippets/mega-menu.liquid|2acd4cc|CODE_WRITTEN (container query 75.5rem, 100dvh scroll cap, auto-fit 12rem; no visual claim)|
|3H.3|Merchant UX|docs/MERCHANT-UX.md, sections/header.liquid, locales/en.default.schema.json|302dfad|CODE_WRITTEN (schema-lint header=0; theme-check 67 files, 0 offenses; visible_if accepted)|
|3H.4|Font preload|layout/theme.liquid|b4e9675|CODE_WRITTEN (preloads configured heading weight, drops unused n4)|
|3H.5|Dead rule|assets/section--footer.css|14e86f2|CODE_WRITTEN (removed overridden typography; base.css:81 wins)|
|3H.6|Import map|layout/theme.liquid, assets/theme.js, assets/core--{editor,utils}.js, assets/component--*.js, tests/node/module-graph.test.mjs|74847d7|CODE_WRITTEN (185/185 node; theme-check 67 files, 0 offenses; P2 harness STALE)|

## Automated Guardrails
- `module-graph.test.mjs`: 18 JS files, 6 importmap entries, 24 edges, 0 findings.
- `schema-lint.test.mjs`: 22 sections, header=0, KNOWN_DEBT=12 (`custom-liquid`:2, `dev-harness`:10).
- `css-logical.test.mjs`: 16 CSS files, shell=0, KNOWN_DEBT=9 (`base`:1, `component--drawer`:8).

## Phase 10 Checklist & Deferred TODOs
- theme-check after 3H.6: 67 files, 0 offenses (re-run P12).
- `TODO H6-360`: HARNESS-BUG (`assets/dev--harness.js:383,422` vs `assets/component--drawer.css:56,84-85`).
- `TODO 4.x`: `cart_type` inert (`config/settings_schema.json:483-490`). Defect `12a` (`H10`).
- `TODO 3H-rtl`: owner manual RTL combination checklist; re-run P2 harness after `74847d7`.
- `M-ReducedMotion`, `M-Zoom`, `M-WpmGrowth`; `/favicon.ico` 404 & CSP (ENV).
