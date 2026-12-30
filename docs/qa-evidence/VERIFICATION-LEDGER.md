# Verification Ledger

**Staleness:** STALE iff `git diff --name-only <verified-at>..HEAD -- <files>` non-empty.
**Gate-9:** `4faf76e` PASS 22/22, 1 SKIP, owner-verified (`docs/qa-evidence/gate-attempt-9.md`).
**Detail archive:** `docs/archive/LEDGER-DETAIL.md` (includes 2a/2b/3D-3H/3J/3K/4A/4A-R/4B-1/L1).

## Harness Rows (PASS at gate-9; 1920 re-run owner-verified at 3I)
|Row|Proves|Files|At|Status|
|-|-|-|-|-|
|H0|7 upgrades|core--base-element, dialog, drawer, accordion, tabs, qty, toast, loading|4faf76e|PASS|
|H1|Focus return|component--dialog.js, core--base-element.js, core--utils.js|4faf76e|STALE (P5-E1)|
|H2|Nested lock|component--dialog.js, core--base-element.js|4faf76e|STALE (P5-E1)|
|H3|Remove lock|component--dialog.js, core--base-element.js|4faf76e|STALE (P5-E1)|
|H4|Non-dismiss|component--dialog.js, core--base-element.js|4faf76e|STALE (P5-E1)|
|H5|Backdrop|component--dialog.js, core--base-element.js|4faf76e|STALE (P5-E1)|
|H6|Drawer end|component--drawer.js, component--drawer.css, core--base-element.js|4faf76e|PASS (vw=1920; H6-360)|
|H7|Single-open|component--accordion.js, core--ui-logic.js, core--base-element.js|4faf76e|PASS|
|H8|Tab keys|component--tabs.js, core--ui-logic.js, core--base-element.js, dev--harness.js|4faf76e|PASS|
|H9|Qty clamp|component--quantity-selector.js, core--ui-logic.js, core--base-element.js|4faf76e|STALE (L1-F1.4)|
|H10|Toast rules|component--toast.js, core--ui-logic.js, core--base-element.js, dev--harness.js|4faf76e|PASS (12a)|
|H11|Busy owners|core--utils.js, core--base-element.js|4faf76e|PASS|
|H12|Request err|core--request.js, core--base-element.js|4faf76e|STALE (P5-A1)|
|H13|Storage|core--storage.js, core--base-element.js|4faf76e|PASS|
|H14|Privacy|core--privacy.js|4faf76e|SKIP (accepted)|
|H15|Rebind|component--dialog.js, core--base-element.js|4faf76e|STALE (P5-E1)|
|H16|Toast 1x|component--toast.js, core--events.js, core--base-element.js|4faf76e|PASS|
|H17|Delegated|component--dialog.js, core--base-element.js|4faf76e|STALE (P5-E1)|
|H18|Instr self|dev--instrument.js, dev--harness.js|4faf76e|PASS|
|H18e|Classifier|dev--instrument.js, dev--harness.js, dev--listener-logic.js|4faf76e|PASS|
|H18f|L1 pos ctl|dev--instrument.js, dev--harness.js, dev--listener-logic.js|4faf76e|PASS|
|H19|Block sel|accordion, tabs, core--base-element, dev--harness, dev-harness.liquid|4faf76e|PASS|
|L1|3x reload|core--base-element, dev--harness, dev--instrument, dev--listener-logic|4faf76e|PASS|

## compare() & D1
|Row|Proves|Files|At|Status|
|-|-|-|-|-|
|compare()|Key delta|dev--instrument.js, core--base-element.js, dev--harness.js|2132b9e -> 4faf76e|STALE (not gate)|
|D1|Editor probe|dev--instrument.js, accordion.js, tabs.js, dev-harness.liquid|f2f7852|PASS, NOT STALE (owner)|

## Phase 3 Summary & Owner-Verified (Manual)
|Row|Proves|Files|At|Status|
|-|-|-|-|-|
|3.1-3.3|Announce/Header/Mob nav|announcement-bar, header, mobile-nav-drawer, drawer.css|553761b/1e57ace|VISUALLY_VERIFIED|
|CC.1-2|Drawer/chev|component--drawer.css, component--mobile-nav.css|6bf1f6c/1e57ace|VISUALLY_VERIFIED|
|3.4|Mega menu|component--mega-menu.{js,css}, mega-menu.liquid, ui-logic, header|fc0a59c|CODE_WRITTEN / UNVERIFIED|
|3.5|Footer|footer.liquid, section--footer.css, localization-form, footer-group|6d9b859|VISUALLY_VERIFIED layout|
|3G.3|Utility bar|utility-bar.liquid, section--utility-bar.css, locales|6751096|CODE_WRITTEN / UNVERIFIED|
|3I-ov-*|Card/util/dup/harn/cons|3I manual checks|37e15ff|Owner-verified (manual)|
|P4-gc-ov|Gift card email + claim at checkout|gift-card-recipient, cart, checkout|ff0d3b7|Owner-verified (manual)|
|P4-in-ov|Availability correct for India|product availability, pickup/storefront|ff0d3b7|Owner-verified (manual)|

## Batch L1-F1 & L1-F2 (CODE_WRITTEN)
L1-F1: `.1` `c7a7162` | `.2` `941f123` | `.3` `8b92499` | `.4` `1494c1d`
L1-F2: `.1` `8b4ee32` | `.2` `557f1ed` | `.3` `2667f44` | `.4` `8ebc2a9`

## OPEN Owner Checks (3K, 4A, 4A-R, 4B-1, L1, L1-F1, L1-F2, P4-FINAL)
|Row|Check|Status|
|-|-|-|
|3K-ov-*|Panels 320-1024 LTR+RTL, announce above header, footer upward, kbd/Back|OPEN|
|4A-ov-*|Card alt fallback, sale sr labels, single badge, From-price, RTL|OPEN|
|4A-R-ov-*|Password layout/error, gift card QR/Wallet/print, RTL, 360px|OPEN|
|4B1-ov-*|Cart qty/remove, note persist, 422 alert, checkout, express, RTL, 360px|OPEN|
|L1-B-ov-*|Drawer open/slide/close/focus; header badge/`<shopify-account>`; follow btn; err redraw|OPEN|
|L1-C-ov-*|PDP layout/thumbs; variant swap/URL/focus; gift recipient; gallery swipe/zoom/pause|OPEN|
|L1-F1-ov-*|Pending variant block; lost add msg; qty clamp; single POST on typed qty|OPEN|
|L1-F2-ov-*|Gallery scrollBy/IO; cart drawer importmap; gift card no-JS + hide dynamic checkout|OPEN|
|P4-A1-ov|Missing variant-state restore; multi-section gallery filter; update-url=false|OPEN|
|P4-A2-ov|Payment button hides on sold-out/unavailable/pending; disabled styling|OPEN|
|P4-A3-ov|Schema default neutral; owner reviews guarded header-group.json:17|OPEN|
|P4-B1-ov|Pickup summary + dialog (1 vs >1), variant refetch, empty/error hide|OPEN|
|P4-B2-ov|Recs fetch once near viewport; complementary works; no injected scripts|OPEN|
|P4-B3-ov|Quick add 1-var; Choose options multi/gift; none sold out|OPEN|
|P4-B4-ov|Sticky ATC scroll/mirror/inert/overlay hide|OPEN|
|P4-C1-ov|main-product identical via product-block; @app renders|OPEN|
|P4-C2-ov|Two featured-product copies independent; h2 link, lazy, no URL change, placeholder|OPEN|
|P4-D1-ov|Contact form labels/autocomplete, status focus, error summary + aria-invalid|OPEN|

## OPEN Owner Checks (Batch P5-BIG; base `ff0d3b7`; CODE_WRITTEN)
|Row|Commit|Check|Status|
|-|-|-|-|
|P5-A1-ov|`c041101`|Cart add/change with text/javascript JSON succeeds; 422 shows server msg; FormData sends Accept only|OPEN|
|P5-A2-ov|`443ca91`|Product title with & or quotes renders once in aria-labels/data-labels (no &amp;amp;)|OPEN|
|P5-A3-ov|`6509667`|Recommendations/complementary trigger IO on scroll, no empty box/border while loading, hide if empty|OPEN|
|P5-B1-ov|`d1dd508`|Selling plans show on main + featured product; one-time omits plan unless required; price updates on plan/variant|OPEN|
|P5-C1-ov|`0e880f4`|Collection facets (list/bool/price/swatch/sort/chips/count) work without JS; desktop sidebar + mobile drawer|OPEN|
|P5-C2-ov|`c5240b8`|AJAX facets update grid/chips/count, pushState/popstate, aria-live, focus/open groups, aria-busy, quick add works|OPEN|
|P5-C3-ov|`7cd5fd2`|Pagination keeps filters/sort with clean hrefs; filtered-empty shows clear all; empty collection message|OPEN|
|P5-D1-ov|`cd4cf53`|Search facets work; product/page/article results; term kept; empty-query and no-result states|OPEN|
|P5-D2-ov|`d552046`|Header search dialog opens, real GET form, combobox arrows/Enter/Escape, count announced, disable setting works|OPEN|
|P5-E1-ov|`ff08aad`|Choose options stays PDP link no-JS; JS opens dialog, no URL change, after add closes/opens cart drawer/returns focus|OPEN|

## P4-FINAL Commits (base `514127c`; CODE_WRITTEN)
A1 `8c07e24` | A2 `728c828` | A3 `916d630` | B1 `c052a6c` | B2 `570adc5` | B3 `2a680ad` | B4 `7f033a7` | C1 `d42c4ad` | C2 `3e7dfdf` | D1 `a7c14a2`

## Automated Guardrails (Batch P5-BIG)
- `encoding`: KNOWN_DEBT=0.
- `module-graph`: KNOWN_DEBT=0.
- `schema-lint`: KNOWN_DEBT=12 (`custom-liquid`:2, `dev-harness`:10).
- `css-logical`: KNOWN_DEBT=9 (`base`:1, `drawer`:8).
- `css-layout`: KNOWN_DEBT=1 (`section--footer.css`:1).
- `css-tokens`: 0 missing.

## Deferred TODOs
- `phase3` tagged; STALE harness rows: `H1-H5, H15, H17` (P5-E1), `H9` (L1-F1.4), `H12` (P5-A1).
- `section--footer.css:48`: `css-layout` debt (`auto-fit` minmax).
- `dev--harness.js:38-39`: relative imports -> `@ironwood/*` at next harness edit.
- Locale files `ar`/`hi` (Phase 9). `P7-contact`: DONE CODE_WRITTEN in P4-FINAL D1.
- `cart_type`: inert (`config/settings_schema.json:531-539`). `H6-360`: HARNESS-BUG.
- `Transparent header`: deferred to Phase 7. `Phase 10/12`: `M-ReducedMotion`, `M-Zoom`, `M-WpmGrowth`.
