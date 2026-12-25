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
|3.3|Mob nav|snippets/mobile-nav-drawer.liquid, assets/component--mobile-nav.css, assets/component--drawer.css, sections/header.liquid, assets/section--header.css|1e57ace|VISUALLY_VERIFIED (LTR 360; RTL owner manual; H6-360)|
|CC.1|Drawer bg/flex|assets/component--drawer.css|6bf1f6c|VISUALLY_VERIFIED (agent screenshots; owner confirmation pending; `g-cc-drawer-360-ltr.png`; open bg `rgba(0,0,0,0)`, `display:flex`, pad/border `0px`; closed dialog not in a11y tree)|
|CC.2|1x chevron|assets/component--mobile-nav.css|1e57ace|VISUALLY_VERIFIED (agent screenshots; owner confirmation pending; `g-cc-drawer-360-ltr.png`; `.mobile-nav__summary::after` `content: none`)|
|3.4|Mega menu|assets/component--mega-menu.js, assets/component--mega-menu.css, snippets/mega-menu.liquid, assets/core--ui-logic.js, tests/node/ui-logic-3a.test.mjs, sections/header.liquid|fc0a59c|CODE_WRITTEN / UNVERIFIED|
|3.5|Footer|sections/footer.liquid, assets/section--footer.css, snippets/localization-form.liquid, sections/footer-group.json|6d9b859|VISUALLY_VERIFIED layout; defaults/newsletter INTEGRATED|

## Restored Refs (`bf94f62`)
|Row|Proves|Files|At|Status|
|-|-|-|-|-|
|3.2-D1|AA header link|assets/section--header.css|5315ed5|Ref (in 3.2 `553761b`)|
|3.2-D3|Mobile divider|assets/section--header.css|0b91989|Ref (in 3.2 `553761b`)|
|3.5-sec|Footer base|sections/footer.liquid, assets/section--footer.css|b574a43|Ref (in 3.5 `6d9b859`)|
|H14-ref|Consent test|tests/node/core-privacy.test.mjs|4faf76e|Ref (H14 SKIP)|
|4.x-ref|`cart_type`|config/settings_schema.json:483-490, config/settings_data.json|bf94f62|Ref (inert P4)|

> `bf94f62`: 71 old = 50 current + 21 `docs/archive/LEDGER-DETAIL.md` (16 3A + 5 D2).

## Batch 3D1 / 3E & Owner-Verified
|Row|Proves|Files|At|Status|
|-|-|-|-|-|
|D1.2|Header 320|assets/section--header.css|d177568|VISUALLY_VERIFIED (agent; RTL owner)|
|D1.3|Harness 1920|assets/dev--harness.js|9732e11|PASS 22/1 SKIP (agent)|
|D1.4|Brief/map|docs/DESIGN-BRIEF.md, .agents/rules/read-map.md|dff1327|DONE|
|3.3-ov|Drawer 360|snippets/mobile-nav-drawer.liquid, assets/component--drawer.css|1e57ace|Owner (LTR+RTL)|
|3.4-ov|Mega/nav|assets/component--mega-menu.js, assets/component--mega-menu.css|fc0a59c|Owner (1440, 1024/1280)|
|3.5-ov|Newsletter|sections/footer.liquid|6d9b859|Owner (preview URL)|
|3E.1|Presets+test|config/settings_schema.json, config/settings_data.json, locales/en.default.schema.json, tests/node/palette-contrast.test.mjs|df82596|FUNCTIONALLY_VERIFIED (10/10; B/C owner)|
|3E.2|CSS vars|snippets/css-variables.liquid, assets/tokens.css|90a7688|INTEGRATED|
|3E.3|Announce|assets/section--announcement-bar.css|42c4bdf|VISUALLY_VERIFIED (agent; `g-3e-A-{1440,360}-top.png`)|
|3E.4|Header|assets/section--header.css|10c8a3d|VISUALLY_VERIFIED (agent; `g-3e-A-{1440,360}-top.png`)|
|3E.5|Footer|assets/section--footer.css|d33a9cd|VISUALLY_VERIFIED (agent; `g-3e-A-{1440,360}-footer.png`; input bg `base.css:93`)|
|3D2.0a|Guard rule|.agents/rules/00-bootstrap.md|a56c2e4|DONE (5786 B <= 6437 B)|
|3D2.0b|Palette test|tests/node/palette-contrast.test.mjs|1d7a87a|FUNCTIONALLY_VERIFIED (154/154 node)|
|3D2.2a|Footer input|assets/section--footer.css|fcd8a3b|FUNCTIONALLY_VERIFIED (live 1440: transparent, rgb(244,241,235), 1px rgb(142,148,143))|
|3D2.2b|a:hover|assets/base.css|a44c196|INTEGRATED (header/footer/component hover rules unaffected)|
|3D2.2c|Token sweep|assets/component--dialog.css, assets/component--drawer.css, assets/component--loading-indicator.css, assets/component--quantity-selector.css|4b953c4|INTEGRATED (10 dead hex fallbacks removed; undefined tokens TODO)|
|3D2.3|nextMegaPanel|assets/core--ui-logic.js, tests/node/ui-logic-3d.test.mjs|38e97bc|FUNCTIONALLY_VERIFIED (19 new tests; 173/173 node)|
|3D2.4|Mega Liquid|sections/header.liquid, snippets/mega-menu.liquid, snippets/mega-card.liquid, snippets/mega-promo.liquid, locales/en.default.schema.json, locales/en.default.json|051d484|UNVERIFIED (3D2.7 blocked: /password redirect)|
|3D2.5|Mega CSS|assets/component--mega-menu.css|64cc043|UNVERIFIED (3D2.7 blocked: /password redirect)|
|3D2.6|Mega JS+doc|assets/component--mega-menu.js, docs/WEB-COMPONENTS.md, .agents/rules/component-contract.md|9295f28|UNVERIFIED (contract-attrs 3/3 PASS; 3D2.7 blocked: /password redirect)|

## Phase 10 Checklist & Deferred TODOs
- theme-check non-deterministic (3B:4, 3C:0, 3E.1:4 UnusedDocParam); re-run P12.
- `TODO H6-360`: HARNESS-BUG (`assets/dev--harness.js:383,422` vs `assets/component--drawer.css:56,84-85`).
- `TODO 3C-carry`: DONE (CC.1 `6bf1f6c`, CC.2 `1e57ace`).
- `TODO 4.x`: `cart_type` inert (`config/settings_schema.json:483-490`). Defect `12a` (`H10`).
- `M-ReducedMotion`, `M-Zoom`, `M-WpmGrowth`; `/favicon.ico` 404 & CSP (ENV).
