# Verification Ledger Detail (Archived from VERIFICATION-LEDGER.md)

Moved during Batch TD.4 to keep `docs/qa-evidence/VERIFICATION-LEDGER.md` compact. Do not read unless asked.

---

## Phase 2 Fix Commit Lists

- **Gate-3 baseline hash:** 2132b9e
- **Gate-4 fail hash:** 7dc21a8
- **Gate-5 fail hash:** 58a5862 (tab real-editor path missing; schema-bug fixed in 2i.4)
- **Gate-6 run 2:** owner-run evidence on dirty tree (verified-hash n/a, store demo-zzhohmdk; see `docs/archive/phase2/gate-attempt-6-run2.md`)
- **Gate-7 hash:** f2f7852 (clean pushed tree, store demo-zzhohmdk, dev theme 192323944647; see `docs/archive/phase2/gate-attempt-7.md`)
- **Gate-8 hash:** a5d6fa8 (clean pushed tree, Run A demo-zzhohmdk vw=1745 + Run B theme-dev-frptbhox vw=1920; see `docs/archive/phase2/gate-attempt-8.md`)
- **Gate-9 hash:** 4faf76e (store theme-dev-frptbhox, vw=1920; PASS 22/22, 1 SKIP; see `docs/qa-evidence/gate-attempt-9.md`)
- **Batch-2H fixes:** 2c39404 (10.2 drawer CSS), fd55549 (11.2 harness blocks), 3b30784 (11.1 probe), 0c16db7 (10.3+11.3+12)
- **Batch-2I fixes:** cb83087 (2i.2 firstSelectedIndex), 96a5321 (2i.3 tabs init-apply), 0805f79 (2i.4 harness tab blocks), bccd235 (2i.5 contract-attrs vacuous guard)
- **Batch-2K fixes:** bf3b638 (2k.0 spec), 1a14aaa (2k.1 run2 evidence), a0b350c (2k.1b Option B spec), ef1eb96 (2k.2 listener logic + tests), a0e2cea (2k.3 instrument stack groups), 2f3d807 (2k.4 L1 classification), 3ee2519 (2k.5 H18e), f2f7852 (2k.6 docs)
- **Batch-2L fixes:** 46c80ba (2l.0 spec), b36da47 (2l.1 gate-attempt-7.md), ab80ba1 (2l.2 registrar-based classifyStack + 8 tests), 12901bd (2l.3 L1 detail)
- **Batch-2M fixes:** 21aa70b (2m.0 spec), b7166e7 (2m.1 gate-attempt-8.md), 29e5c5e (2m.2 diffByOrigin + 8 tests), bc8fca3 (2m.3 L1 diffByOrigin + vacuity guard), ab8a520 (2m.4 H18f positive control)

## Detailed Gate-9 Outputs

- `H6`: LTR left=1479 vw=1920 >=959; RTL right=441 <=961 (`docs/qa-evidence/gate-attempt-9.md`)
- `H10`: detail prints `type:?`, defect 12a deferred (`docs/qa-evidence/gate-attempt-9.md`)
- `H18e`: `addedOk:true(origin:theme) removedOk:true unmatchedOk:true`
- `H18f`: `d1.theme.net:2 d2.theme.net:0 unmatched:0->0`
- `H19`: `accOpened:true accLoad:true sibClosed:true desel:true tabActivated:true h19c:true`
- `L1`: `theme-origin:+0 (live 28->27) | unknown:+0 (live 1->1) | foreign-via-theme:+0 | foreign-other:+0`
- `D1`: full probe text 10:09:57-10:10:05 in `docs/archive/phase2/gate-attempt-7.md`

## D2 Alignment Probe & Fix (`553761b`, 2026-12-20, `http://127.0.0.1:9292/`)

- **Expected alignment:** `docs/BATCH-3A-SPEC.md:65` and `assets/section--header.css:72-79`.
- **Root causes:** (1) `.header__menu-toggle { display: none; }` overridden by later `.header__icon { display: inline-flex; }` (same `(0,1,0)` specificity), shifting `primaryNav.centerX` `+7.78px` LTR / `-7.78px` RTL; (2) flex asymmetric track centering (`logo=99.56px` vs `actionsGroup=140px`, `-20.22px` drift).
- **Pre/Post (px):** 1440 LTR/RTL `primaryNav` CX `727.78`/`712.22` -> `720` (0.00px drift, `501.237px 173.525px 501.237px`); 1920 LTR/RTL `960.28`/`944.72` -> `960` (0.00px drift, `501.234px 173.531px 501.234px`). Post-fix `scrollWidth === clientWidth` (`1440/1440`, `1920/1920`), `menuToggle: none`.
- **E2 `overflow-x` (`0b91989`):** NOT the cause (computed `overflow-x: visible` at 1440 & 1920). **Scrollbar:** `0px` at 1440, `15px` at 1920 pre-fix (`clientWidth: 1905`, `scrollWidth: 1906`), `0px` post-fix.

| Config | Pre `clientWidth` / `scrollWidth` | Pre `menuToggle` | Pre `container` (L / R / W / CX) | Pre `logo` (L / R / W) | Pre `primaryNav` (L / R / W / CX) | Pre `first` / `last` nav item | Pre `actions` (L / R / W) | Post `menuToggle` | Post `container` CX | Post `primaryNav` (L / R / W / CX) | Post `grid-template-columns` |
| 1440x900 LTR | 1440 / 1440 | `flex`, 44 | 80 / 1360 / 1280 / 720 | 176 / 275.56 / 99.56 | 287.56 / 1168 / 880.44 / **727.78** | 641.02..678.59 / 765.97..814.55 | 1180 / 1320 / 140 | `none`, 0 | 720 | 633.24 / 806.76 / 173.53 / **720** (0.00px) | `501.237px 173.525px 501.237px` |
| 1440x900 RTL | 1440 / 1440 | `flex`, 44 | 80 / 1360 / 1280 / 720 | 1164.44 / 1264 / 99.56 | 272 / 1152.44 / 880.44 / **712.22** | 761.41..798.98 / 625.45..674.03 | 120 / 260 / 140 | `none`, 0 | 720 | 633.24 / 806.76 / 173.53 / **720** (0.00px) | `501.237px 173.525px 501.237px` |
| 1920x1080 LTR | 1905 / 1906 | `flex`, 44 | 312.5 / 1592.5 / 1280 / 952.5 | 408.5 / 508.06 / 99.56 | 520.06 / 1400.5 / 880.44 / **960.28** | 873.52..911.09 / 998.47..1047.05 | 1412.5 / 1552.5 / 140 | `none`, 0 | 960 | 873.23 / 1046.77 / 173.53 / **960** (0.00px) | `501.234px 173.531px 501.234px` |
| 1920x1080 RTL | 1905 / 1906 | `flex`, 44 | 312.5 / 1592.5 / 1280 / 952.5 | 1396.94 / 1496.5 / 99.56 | 504.5 / 1384.94 / 880.44 / **944.72** | 993.91..1031.48 / 857.95..906.53 | 352.5 / 492.5 / 140 | `none`, 0 | 960 | 873.23 / 1046.77 / 173.53 / **960** (0.00px) | `501.234px 173.531px 501.234px` |

## D0 Read-Only Findings (2026-12-20)

- CLI version: `shopify version` = `5.2.8`.
- 4 `UnusedDocParam` warnings in `snippets/responsive-image.liquid` (`widths` L12, `fit` L15, `class` L16, `alt` L17; 62 files inspected). CLI `4.9.4` reported 0 offenses (65 files).
- `section--*` prefix documented in `.agents/rules/css-tokens.md:20`, `docs/ARCHITECTURE-DECISIONS.md:36`, `docs/BATCH-3A-SPEC.md:45,65,119`, `docs/JAVASCRIPT-ARCHITECTURE.md:28`, `docs/WEB-COMPONENTS.md:135`.

## BATCH-3A Self-Audit Table (3.1-3.5)

| Item | Acceptance Criterion | Evidence (`file:line`) |
|---|---|---|
| 3.1 | `role="region"` + localized `aria-label`, empty `text` renders nothing | `sections/announcement-bar.liquid:6,11-12` |
| 3.1 | Tokens, logical props, `:focus-visible`, reduced motion | `assets/section--announcement-bar.css:8-10,16,24,37,45-48` |
| 3.2 | `<header>` + `<nav aria-label>`, `aria-current="page"`, live `cart.item_count`, eager LCP logo | `sections/header.liquid:25,53-54,71,78,100,122-125` |
| 3.2 | D1 AA contrast text `inherit` (15.60:1) + copper underline (3.40:1 >=3:1) | `assets/section--header.css:99,106-108` |
| 3.2 | D3 full-bleed mobile row divider | `assets/section--header.css:202-222` |
| 3.2 | D2 desktop nav alignment probe/fix | DONE (`553761b`, 0.00px drift at 1440/1920 LTR+RTL) |
| 3.3 | Uses `ironwood-drawer` (`data-side="start"`) + `ironwood-accordion`, empty menu renders nothing | `snippets/mobile-nav-drawer.liquid:7,14-15,32` |
| 3.3 | Trigger button (`data-dialog-open`, `aria-controls`, `aria-haspopup`) | `sections/header.liquid:32-40` |
| 3.3 | Progressive enhancement (no-JS row visible until drawer upgrades) | `assets/section--header.css:187-200` |
| 3.4 | Disclosure `<button aria-expanded aria-controls>` + sibling `<a href>` fallback | `sections/header.liquid:74-96` |
| 3.4 | Escape focus return, outside click, focusout, editor events, `nextMenuState` | `assets/component--mega-menu.js:20,46-79,98-106`, `assets/core--ui-logic.js:268-276` |
| 3.4 | 3-level links + optional promo block via `responsive-image`, no hover-only, reduced motion | `snippets/mega-menu.liquid:29-76`, `assets/component--mega-menu.css:172-179` |
| 3.5 | Blocks (`link_list`, `text`, `newsletter` via native `{% form 'customer' %}`), empty renders nothing | `sections/footer.liquid:26-112` |
| 3.5 | Social links from global settings, `shop.enabled_payment_types` | `sections/footer.liquid:10-16,117-136,144-149` |
| 3.5 | Native `{% form 'localization' %}` gated on `available_countries`/`languages.size > 1` | `snippets/localization-form.liquid:9-18,23-77` |
| 3.5 | Tokens, logical props, reduced motion, no `!important` | `assets/section--footer.css:8-11,17,199,235-242` |

## 3C.2/3C.3 Live Browser Notes (2026-12-22)

- F0 PASS (`theme dev`, no password page; console: `frame-ancestors` CSP + `/favicon.ico` 404).
- 3C.2 `#mobile-nav-drawer dialog` (`get_css_styles`, 360x800): LTR+RTL `padding/border-width/margin:0px`, `max-inline-size:360px`, `max-block-size:800px`; Esc returns focus to `button "Menu"`. Caveats: opaque bg from `critical.css:57` + UA `display:block`; harness RTL double chevron (`component--accordion.css:40` `summary::after` + `.mobile-nav__chevron`); harness at 360px = `21 PASS / 1 FAIL (H6) / 1 SKIP (H14)`.
- 3C.3 Cart icon: `link "Cart (0 items)"` -> `/cart` at 360 & 1440 (1440 hit transient CLI `502`).

## Manual Rows (gate-attempt-3.md, archived from VERIFICATION-LEDGER.md in 3D2.8)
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

## Overflow from VERIFICATION-LEDGER.md (Batch 3F.7, 2026-12-26)

### Batch 2a / 2b (all NOT STALE)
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

### Restored Refs (`bf94f62`)
|Row|Proves|Files|At|Status|
|-|-|-|-|-|
|3.2-D1|AA header link|assets/section--header.css|5315ed5|Ref (in 3.2 `553761b`)|
|3.2-D3|Mobile divider|assets/section--header.css|0b91989|Ref (in 3.2 `553761b`)|
|3.5-sec|Footer base|sections/footer.liquid, assets/section--footer.css|b574a43|Ref (in 3.5 `6d9b859`)|
|H14-ref|Consent test|tests/node/core-privacy.test.mjs|4faf76e|Ref (H14 SKIP)|
|4.x-ref|`cart_type`|config/settings_schema.json:483-490, config/settings_data.json|bf94f62|Ref (inert P4)|

## Archived Phase 3 Rows (3D1 / 3E / 3D2 / 3F)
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
|3D2.2a|Footer input|assets/section--footer.css|fcd8a3b|FUNCTIONALLY_VERIFIED (live 1440)|
|3D2.2b|a:hover|assets/base.css|a44c196|INTEGRATED|
|3D2.2c|Token sweep|assets/component--dialog.css, assets/component--drawer.css, assets/component--loading-indicator.css, assets/component--quantity-selector.css|4b953c4|INTEGRATED (10 dead hex fallbacks removed)|
|3D2.3|nextMegaPanel|assets/core--ui-logic.js, tests/node/ui-logic-3d.test.mjs|38e97bc|FUNCTIONALLY_VERIFIED (19 new tests; 173/173 node)|
|3D2.4|Mega Liquid|sections/header.liquid, snippets/mega-menu.liquid, snippets/mega-card.liquid, snippets/mega-promo.liquid, locales/en.default.schema.json, locales/en.default.json|051d484|VISUALLY_VERIFIED (cards/sidebar agent)|
|3D2.5|Mega CSS|assets/component--mega-menu.css|64cc043|VISUALLY_VERIFIED (cards/sidebar 1024/1280/1440 agent)|
|3D2.6|Mega JS+doc|assets/component--mega-menu.js, docs/WEB-COMPONENTS.md, .agents/rules/component-contract.md|9295f28|VISUALLY_VERIFIED (hover + keys agent; contract-attrs 3/3)|
|3F.2|Font loading|snippets/css-variables.liquid|f5c88bf|FUNCTIONALLY_VERIFIED (`barlowcondensed_n7`, `ibmplexsans_n4`/`n7`)|
|3F.3|Font presets|config/settings_schema.json, config/settings_data.json|a5eb564|FUNCTIONALLY_VERIFIED (defaults + 3 presets; 173/173 node)|
|3F.4|Type rules|assets/tokens.css, assets/base.css|0a1773d|VISUALLY_VERIFIED (agent `g-3f-{1440,360}-*.png`)|
|3F.4b|Mega labels|sections/header.liquid, locales/en.default.schema.json|f62c57b|INTEGRATED (0 theme-check offenses)|
|3F.5|Img params|snippets/mega-card.liquid|5ee4b8a|FUNCTIONALLY_VERIFIED (67 files, 0 offenses)|
|3F.6c|P2 harness|sections/dev-harness.liquid, assets/component--{dialog,drawer,loading-indicator,quantity-selector}.css|HEAD|PASS (22/22, 1 SKIP at 1920x1080)|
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

## Archived from VERIFICATION-LEDGER.md at Batch 3I (base 37e15ff)
- `3H.6` (`74847d7`): Import map (`layout/theme.liquid`, `assets/theme.js`, `assets/core--*.js`, `assets/component--*.js`, `tests/node/module-graph.test.mjs`) - CODE_WRITTEN (185/185 node; theme-check 67 files, 0 offenses; P2 harness later owner-verified at 1920 = ALL 22 CHECKS PASS (1 SKIP)).
- `3G.1a` (`01a6afd`): UTF-8 byte fix (`assets/component--quantity-selector.js:103`) - CODE_WRITTEN (replaced 0x97 with ASCII `-`).
- `3G.1b` (`7076b5b`): Encoding test (`tests/node/encoding.test.mjs`) - FUNCTIONALLY_VERIFIED (1/1 node; 105 files, 0 debt, 0 findings).
- `3G.2a` (`1c8ad18`): Module identity (`tests/node/module-graph.test.mjs`) - FUNCTIONALLY_VERIFIED (1/1 node; 18 prod/21 total, 24 edges, KNOWN_DEBT=2 `dev--harness.js:38-39`).
- `CC.1` (`6bf1f6c`): Drawer bg/flex (`assets/component--drawer.css`) - VISUALLY_VERIFIED (agent screenshots; owner confirmation pending; `g-cc-drawer-360-ltr.png`; open bg `rgba(0,0,0,0)`, `display:flex`, pad/border `0px`; closed dialog not in a11y tree).
- `CC.2` (`1e57ace`): 1x chevron (`assets/component--mobile-nav.css`) - VISUALLY_VERIFIED (agent screenshots; owner confirmation pending; `g-cc-drawer-360-ltr.png`; `.mobile-nav__summary::after` `content: none`).

## Archived from VERIFICATION-LEDGER.md (Batch L1-F1)

### Batch 3J (base `5345865`; 202/202 node, theme-check 70/1 warn)
|Row|Proves|Files|At|Status|
|-|-|-|-|-|
|3J.1|HTML dir|layout/theme.liquid, snippets/text-direction.liquid|0f65f1e|owner-verified (manual)|
|3J.1-t|RTL list test|tests/node/rtl-direction.test.mjs|0f65f1e|owner-verified (manual); 1/1 node|
|3J.2|Reserved IDs|12 sections (shopify-section- -> section.id-root)|f74c5f7|owner-verified (manual)|
|3J.2-t|Reserved test|tests/node/liquid-ids.test.mjs|f74c5f7|owner-verified (manual); 2/2 node|
|3J.3|nextOptionIdx|assets/core--ui-logic.js|79a3220|owner-verified (manual)|
|3J.3-t|Option tests|tests/node/ui-logic-3j.test.mjs|79a3220|owner-verified (manual); 10/10 node|
|3J.4a|Loc markup/CSS|localization-form.liquid, component--localization-form.css, footer/util CSS|1ad49fa|OPEN (pending 3K check)|
|3J.4b|Loc JS/docs|component--localization-form.js, WEB-COMPONENTS.md, component-contract.md|08f5bde|OPEN (pending 3K check)|
|3J.4c|Loc tests|tests/node/localization-markup.test.mjs, liquid-ids.test.mjs|1776826|owner-verified (manual); 4/4 node|
|3J.5|Announce sel|announcement-bar, section--announcement-bar.css, utility-bar, footer, schema|ad51e92|OPEN (pending 3K check)|
|3J.6|Roadmap P5|docs/specs/10-phased-roadmap.md:94 (ECM-012..014)|3b70e36|owner-verified (manual)|
|3J.7a|Child markup|snippets/mega-child.liquid, snippets/mega-menu.liquid|6227b29|owner-verified (manual)|
|3J.7b|Child CSS|assets/component--mega-menu.css|51af4c6|owner-verified (manual)|

### Batch 3K (base `967ab40`; 222/222 node, theme-check 70/1 warn)
|Row|Proves|Files|At|Status|
|-|-|-|-|-|
|3K.1|Stacking audit|read-only (header 200 vs panel 100; no overflow clip)|967ab40|CODE_WRITTEN (read-only complete)|
|3K.2|UnusedDocParam|snippets/localization-form.liquid:9,48|967ab40|CODE_WRITTEN (no change)|
|3K.3|Pure logic|assets/core--ui-logic.js, tests/node/ui-logic-3k.test.mjs|b47c037|CODE_WRITTEN (16/16 node)|
|3K.4|Clamp/flip/Back|component--localization-form.{js,css}, WEB-COMPONENTS.md, component-contract.md|229c521|CODE_WRITTEN / UNVERIFIED|
|3K.5|Stacking CSS|section--{announcement-bar,utility-bar,footer}.css, tests/node/css-stacking.test.mjs|2dc8643|CODE_WRITTEN (4/4 node) / UNVERIFIED|

### Batch 4A (base `e9592bb`; 252/252 node, theme-check 70/4 warn)
|Row|Proves|Files|At|Status|
|-|-|-|-|-|
|4A.0|Skeleton + tag audit|read-only|e9592bb|CODE_WRITTEN|
|4A.1|Commerce pure logic|assets/core--commerce-logic.js, tests/node/commerce-logic.test.mjs|3e8f8e2|CODE_WRITTEN (30/30 node)|
|4A.2|Price snippet|snippets/price.liquid, locales/en.default.json|19c6d44|CODE_WRITTEN|
|4A.3|Product card + badges|snippets/product-card.liquid, assets/component--product-card.css, locales/en.default.json|8d1ecf9|CODE_WRITTEN|
|4A.4|Plan, ADR-019, status|docs/BATCH-4-PLAN.md, ARCHITECTURE-DECISIONS.md, IMPLEMENTATION-STATUS.md, VERIFICATION-LEDGER.md|pending|CODE_WRITTEN|

### Batch 4A-R (base `69a7f1c`; 256/256 node, theme-check 70/4 warn)
|Row|Proves|Files|At|Status|
|-|-|-|-|-|
|4A-R.1|Password OS 2.0|layout/password.liquid, templates/password.json, sections/main-password.liquid, assets/section--password.css, locales|337cd53|CODE_WRITTEN|
|4A-R.2|Gift card page|templates/gift_card.liquid, assets/section--gift-card.css, locales|3a0653f|CODE_WRITTEN|
|4A-R.3|Remove image.liquid|deleted snippets/image.liquid|cc248db|CODE_WRITTEN|
|4A-R.4|Template contract|tests/node/template-contract.test.mjs|4a860f2|CODE_WRITTEN (4/4 node)|
|4A-R.5|Status and ledger|docs/IMPLEMENTATION-STATUS.md, docs/qa-evidence/VERIFICATION-LEDGER.md|pending|CODE_WRITTEN|

### Batch 4B-1 (base `20321c0`; cart logic + cart page)
|Row|Proves|Files|At|Status|
|-|-|-|-|-|
|4B1.1|Pure cart logic|assets/core--commerce-logic.js, tests/node/cart-logic.test.mjs|74d11e8|CODE_WRITTEN (19/19 node)|
|4B1.2|Cart API client|assets/core--cart.js, tests/node/core-cart.test.mjs|c32ba88|CODE_WRITTEN (8/8 node)|
|4B1.3|Order-slip cart page|sections/main-cart.liquid, snippets/cart-{line,summary}.liquid, assets/component--cart-items.js, assets/section--main-cart.css, layout/theme.liquid, config/settings_schema.json, locales|c66454f|CODE_WRITTEN|
|4B1.4|Docs and contracts|docs/BATCH-4-PLAN.md, WEB-COMPONENTS.md, component-contract.md, IMPLEMENTATION-STATUS.md, VERIFICATION-LEDGER.md|pending|CODE_WRITTEN|

## Archived from VERIFICATION-LEDGER.md (Batch L1-F2)

### Batch L1 (base `4506fb4`; A1-A3, B1-B5, C1-C5; CODE_WRITTEN)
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
