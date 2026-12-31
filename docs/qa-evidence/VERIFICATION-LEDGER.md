# Verification Ledger

**Staleness:** STALE iff `git diff --name-only <verified-at>..HEAD -- <files>` non-empty.
**Gate-9:** `4faf76e` PASS 22/22, 1 SKIP (`docs/qa-evidence/gate-attempt-9.md`). Archive: `docs/archive/LEDGER-DETAIL.md`.

## Harness Rows (PASS at gate-9; 1920 re-run owner-verified at 3I)
|Row|Proves|At|Status|
|-|-|-|-|
|H0|7 upgrades|4faf76e|PASS|
|H1-H5,H15,H17|Dialog focus/lock/backdrop/rebind/delegated|4faf76e|STALE (P5-E1)|
|H6|Drawer end|4faf76e|PASS (vw=1920; H6-360)|
|H7,H8,H10,H11,H13,H16,H18-19,L1|Accordion/tabs/toast/busy/storage/instr/reload|4faf76e|PASS|
|H9|Qty clamp|4faf76e|STALE (L1-F1.4)|
|H12|Request err|4faf76e|STALE (P5-A1)|
|H14|Privacy|4faf76e|SKIP (accepted)|
|compare()|Key delta|2132b9e->4faf76e|STALE (not gate)|
|D1|Editor probe|f2f7852|PASS, NOT STALE (owner)|

## Phase 3 Summary & Owner-Verified (Manual)
|Row|Proves|At|Status|
|-|-|-|-|
|3.1-3.3,CC.1-2|Announce/Header/Mob nav/Drawer/Chev|553761b/1e57ace|VISUALLY_VERIFIED|
|3.4,3G.3|Mega menu / Utility bar|fc0a59c/6751096|CODE_WRITTEN / UNVERIFIED|
|3.5|Footer|6d9b859|VISUALLY_VERIFIED layout|
|3I-ov-*|Card/util/dup/harn/cons|37e15ff|Owner-verified (manual)|
|P4-gc-ov|Gift card email + claim at checkout|ff0d3b7|Owner-verified (manual)|
|P4-in-ov|Availability correct for India|ff0d3b7|Owner-verified (manual)|
|BN-home-ov|Home page content|c76ce5d|Owner-verified (manual, BATCH-NEXT Section 0)|
|BN-i18n-ov|Hindi and Arabic wording|c76ce5d|Owner-verified (manual, BATCH-NEXT Section 0)|
|BN-sub-ov|Subscriptions with Shopify Subscriptions app|c76ce5d|Owner-verified (manual, BATCH-NEXT Section 0)|

## OPEN Owner Checks (Prior: 3K, 4A, 4A-R, 4B-1, L1, L1-F1/F2, P4-FINAL)
|Row|Check|Status|
|-|-|-|
|3K-ov-*|Panels 320-1024 LTR+RTL, announce above header, footer upward, kbd/Back|OPEN|
|4A/4A-R/4B1-ov-*|Card/pw/gift/cart qty/note/422/checkout/express/RTL/360px|OPEN|
|L1-B/C-ov-*|Drawer, badge, account, follow, err redraw; PDP layout/variant/gift/media|OPEN|
|L1-F1/F2-ov-*|Pending variant, lost add, qty clamp, 1 POST; gallery IO, importmap, gift no-JS|OPEN|
|P4-A1..D1-ov|Variant restore, payment btn hide, schema default, pickup, recs, quick add, sticky ATC, product-block, featured-product, contact|OPEN|

## OPEN Owner Checks (Batch P5-BIG; base `ff0d3b7`; CODE_WRITTEN)
|Row|Commit|Check|Status|
|-|-|-|-|
|P5-A1-ov|`c041101`|Cart text/javascript JSON ok; 422 msg; FormData sends Accept only|OPEN|
|P5-A2-ov|`443ca91`|Title with & or quotes renders once in aria/data labels|OPEN|
|P5-A3-ov|`6509667`|Recs/complementary trigger IO, no empty box/border, hide if empty|OPEN|
|P5-B1-ov|`d1dd508`|Selling plans main + featured; one-time omits plan unless required|OPEN|
|P5-C1-ov|`0e880f4`|Collection facets work no-JS; desktop sidebar + mobile drawer|OPEN|
|P5-C2-ov|`c5240b8`|AJAX facets swap/pushState/popstate/live/focus/open/busy/quick-add|OPEN|
|P5-C3-ov|`7cd5fd2`|Pagination keeps filters/sort clean hrefs; filtered-empty/empty states|OPEN|
|P5-D1-ov|`cd4cf53`|Search facets, product/page/article results, term kept, empty/no-result|OPEN|
|P5-D2-ov|`d552046`|Header search dialog, GET form, combobox keys, live count, disable|OPEN|
|P5-E1-ov|`ff08aad`|Choose options PDP no-JS; JS dialog, no URL change, close->cart focus|OPEN|

## OPEN Owner Checks (Batch P6-BIG; base `41ac1e6`; CODE_WRITTEN)
|Row|Commit|Check|Status|
|-|-|-|-|
|P6-A1-ov|`93bbf25`|Product cards settings: ratio, hover image (fine pointer), vendor, sale %, unit price, swatches max 4 +N|OPEN|
|P6-A2-ov|`e0c8bca`|Collection image/desc toggles, subcollection menu, max 2 promo tiles page 1 unfiltered|OPEN|
|P6-A3-ov|`f8ca377`|Predictive search escaped highlight, popular on empty, 5 recent privacy-gated + Clear, cache hit|OPEN|
|P6-B1-ov|`7aa43d4`|Product specs table with dynamic sources, empty rows/section hidden (editor hint)|OPEN|
|P6-B2-ov|`44a39ef`|Product downloads label/url/note, hidden when empty (editor hint)|OPEN|
|P6-B3-ov|`32d52fe`|Recently viewed max 8 privacy-gated, excludes current, drops failures, Clear button|OPEN|
|P6-C1-ov|`79cc013`|Image banner heading/text/2 btns/SVG; eager+high only index 1, else lazy|OPEN|
|P6-C2-ov|`4c06f0d`|Featured collection picker/limit/cols, shared card quick add/view, view all, placeholder|OPEN|
|P6-C3-ov|`0decb90`|Collection list blocks, responsive grid, placeholder|OPEN|
|P6-C4-ov|`11f5689`|Image with text (start/end) + rich text blocks; index.json order C1-C4|OPEN|

## BATCH MEGA Stages
|Stage|Items|Node|E2E|Theme Check|Status|
|-|-|-|-|-|-|
|Stage 0|T01-T02|425/425|baseline 27 checks (0 overflow/Liquid/dup; BOM->B02)|0 offenses|CODE_WRITTEN|
|Stage 1|B01-B09|434/434|b01(6),b02(2),b03(5),b05(3),b06(5),b08(4),b09(24) pass|0 offenses|CODE_WRITTEN|
|Stage 2|R01-R20|452/452|r15(2) pass|0 offenses|CODE_WRITTEN|
|Stage 3|H01-H11|463/463|static+schema+logical+module-graph pass|0 offenses|CODE_WRITTEN|
|Stage 4|I01-I04|469/469|static+logic+schema+logical+module-graph pass|0 offenses|CODE_WRITTEN|
|Stage 5|M01-M02|471/471|static+logical pass|0 offenses|CODE_WRITTEN|
|Stage 6|A01-A03|471/471|a01(14),a02(6),a03(20) pass|0 offenses|CODE_WRITTEN|
|Stage 7|P01-P03|473/473|p03(5) pass (CLS <= 0.003)|0 offenses|CODE_WRITTEN|
|Stage 8|L01-L03|475/475|l03-rtl(8) pass (simulated dir=rtl)|0 offenses|CODE_WRITTEN|
|Stage 9|D01-D03|475/475|debt: logical=0 layout=0 graph=0 schema=10(dev)|0 offenses|CODE_WRITTEN|
|Stage 10|E01-E06|475/475|e01(5),e02(3),e03(7),e04(4),e05(3),e06(24) pass|0 offenses|CODE_WRITTEN|

## Automated Guardrails (Batch P6-BIG)
- `encoding`: KNOWN_DEBT=0.
- `module-graph`: KNOWN_DEBT=2 (`dev--harness.js:36,37` -- guarded).
- `schema-lint`: KNOWN_DEBT=12 (`custom-liquid`:2, `dev-harness`:10).
- `css-logical`: KNOWN_DEBT=9 (`base`:1, `drawer`:8).
- `css-layout`: KNOWN_DEBT=1 (`section--footer.css`:1).
- `css-tokens`: 0 missing.

## Deferred TODOs
- `phase3` tagged; STALE harness rows: `H1-H5,H15,H17` (P5-E1), `H9` (L1-F1.4), `H12` (P5-A1).
- Pre-existing `config/settings_schema.json:448-464` `cards` group vs P6-A1 `product_cards` group.
- `section--footer.css:48` `css-layout` debt; `dev--harness.js:36-37` relative imports.
- Locale files `ar`/`hi` (Phase 9). `cart_type`: inert (`config/settings_schema.json:531-539`).
- `H6-360`: HARNESS-BUG. `Transparent header`: Phase 7. `Phase 10/12`: `M-ReducedMotion`, `M-Zoom`, `M-WpmGrowth`.
