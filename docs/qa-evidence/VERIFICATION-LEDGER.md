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

## Manual Rows (gate-attempt-3.md)
|Row|Proves|Files|At|Status|
|-|-|-|-|-|
|M-FocusTrap|Focus trap|assets/component--dialog.js, assets/core--utils.js|2132b9e|STALE (H1-H5)|
|M-Esc|Esc close|assets/component--dialog.js|2132b9e|STALE (H4)|
|M-FocusReturn|Focus ret|assets/component--dialog.js|2132b9e|STALE (H1)|
|M-DrawerRTL|Drawer RTL|assets/component--drawer.js, assets/component--drawer.css|2132b9e (PASS)|STALE|
|M-TabArrow|Tab arrow|assets/component--tabs.js, assets/core--ui-logic.js|2132b9e (FAIL)|STALE (H8)|
|M-VertTabs|Vert tabs|assets/component--tabs.js, assets/core--ui-logic.js|2132b9e (PASS)|STALE (H8)|
|M-DisabledSkip|Skip dis|assets/component--tabs.js, assets/core--ui-logic.js|2132b9e (PASS)|STALE (H8)|
|M-ReducedMotion|Reduced mo|assets/component--dialog.css, assets/component--drawer.css, assets/component--toast.css, assets/tokens.css|2132b9e (PASS)|STALE (P10)|
|M-Zoom|320/200%|assets/base.css, assets/component--dialog.css, assets/component--drawer.css|2132b9e (PASS)|STALE (P10)|
|M-NoJS|No-JS|Liquid/CSS only|2132b9e (PASS)|NOT STALE|
|M-BlockSelect|Block sel|assets/component--accordion.js, assets/component--tabs.js|2132b9e (FAIL)|STALE (H19)|
|M-WpmGrowth|wpm check|Storefront wpm|Phase 10|Deferred (info)|

## Batch 2a / 2b (all NOT STALE)
|Row|Proves|Files|At|Status|
|-|-|-|-|-|
|2a|Bootstrap|assets/theme.js, snippets/theme-i18n.liquid, layout/theme.liquid|2132b9e (PASS)|NOT STALE|
|2b-1|Abort|assets/core--request.js|2132b9e (PASS)|NOT STALE|
|2b-2|Eviction|assets/core--cache.js|2132b9e (PASS)|NOT STALE|
|2b-3|TTL|assets/core--cache.js|2132b9e (PASS)|NOT STALE|
|2b-4|Versioned|assets/core--storage.js|2132b9e (PASS)|NOT STALE|
|2b-5|Bad JSON|assets/core--storage.js|2132b9e (PASS)|NOT STALE|
|2b-6|Fallback|assets/core--storage.js|2132b9e (PASS)|NOT STALE|
|2b-7|Privacy|assets/core--privacy.js|2132b9e (PASS)|NOT STALE|

## Phase 3 Rows
|Row|Proves|Files|At|Status|
|-|-|-|-|-|
|3.1|Announce|sections/announcement-bar.liquid, assets/section--announcement-bar.css|553761b|VISUALLY_VERIFIED (agent)|
|3.2|Header/D1-3|sections/header.liquid, assets/section--header.css|553761b|VISUALLY_VERIFIED (agent)|
|3.3|Mob nav|snippets/mobile-nav-drawer.liquid, assets/component--mobile-nav.css, assets/component--drawer.css, sections/header.liquid, assets/section--header.css|5402d19|VISUALLY_VERIFIED (3C-carry, H6-360)|
|3.4|Mega menu|assets/component--mega-menu.js, assets/component--mega-menu.css, snippets/mega-menu.liquid, assets/core--ui-logic.js, tests/node/ui-logic-3a.test.mjs, sections/header.liquid|fc0a59c|CODE_WRITTEN / UNVERIFIED|
|3.5|Footer|sections/footer.liquid, assets/section--footer.css, snippets/localization-form.liquid, sections/footer-group.json|6d9b859|VISUALLY_VERIFIED layout; defaults/newsletter INTEGRATED|

## Phase 10 Checklist & Deferred TODOs
- 3B final: 4 UnusedDocParam; 3C final: 0 offenses with `snippets/responsive-image.liquid` unchanged => flaky/ENV; re-run at Phase 12.
- `TODO H6-360`: harness H6 FAILs at vw=360 (LTR left=0 vw=360 | RTL right=360 vw=360; gate 9 ran at 1920); classify before any edit (suspect INSTRUMENT/HARNESS assertion; the component clamps max-inline-size 360px); harness-only edits wait for the next unavoidable `assets/dev--harness.js` edit.
- `TODO 3C-carry`: drawer dialog gets opaque background from `critical.css` plus UA `display:block`; mobile-nav chevron doubles via `component--accordion.css` `summary::after`.
- `TODO 4.x`: `cart_type` unread (`config/settings_schema.json:483-490`, default `"drawer"`). Defect `12a` (`H10` prints `type:?`).
- `M-ReducedMotion`, `M-Zoom`, `M-WpmGrowth`; `/favicon.ico` 404 & `frame-ancestors` CSP (ENV).
