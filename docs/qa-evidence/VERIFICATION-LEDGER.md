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

## OPEN Owner Checks (Prior: 3K, 4A, 4A-R, 4B-1, L1, L1-F1/F2, P4-FINAL, P5-BIG, P6-BIG)
|Row|Check|Status|
|-|-|-|
|3K-ov-*|Panels 320-1024 LTR+RTL, announce above header, footer upward, kbd/Back|OPEN|
|4A/4A-R/4B1-ov-*|Card/pw/gift/cart qty/note/422/checkout/express/RTL/360px|OPEN|
|L1-B/C-ov-*|Drawer, badge, account, follow, err redraw; PDP layout/variant/gift/media|OPEN|
|L1-F1/F2-ov-*|Pending variant, lost add, qty clamp, 1 POST; gallery IO, importmap, gift no-JS|OPEN|
|P4-A1..D1-ov|Variant restore, payment btn hide, schema default, pickup, recs, quick add, sticky ATC, product-block, featured-product, contact|OPEN|
|P5-A1..E1-ov|Cart JSON, escaped titles, IO recs, selling plans, facets no-JS/AJAX/pagination, search, quick view|OPEN|
|P6-A1..C4-ov|Cards, collection chrome, predictive search, specs, downloads, recently viewed, banner, featured coll, coll list, iwt/rich text|OPEN|

## BATCH MEGA Stages (base `c76ce5d`)
|Stage|Items|Node|E2E|Theme Check|Status|
|-|-|-|-|-|-|
|Stage 0|T01-T02|425/425|baseline 27 checks|0 offenses|CODE_WRITTEN|
|Stage 1|B01-B09|434/434|b01-b09 pass|0 offenses|CODE_WRITTEN|
|Stage 2|R01-R20|452/452|r15(2) pass|0 offenses|CODE_WRITTEN|
|Stage 3|H01-H11|463/463|static+schema+logical+graph|0 offenses|CODE_WRITTEN|
|Stage 4|I01-I04|469/469|static+logic+schema+graph|0 offenses|CODE_WRITTEN|
|Stage 5|M01-M02|471/471|static+logical|0 offenses|CODE_WRITTEN|
|Stage 6|A01-A03|471/471|a01(14),a02(6),a03(20)|0 offenses|CODE_WRITTEN|
|Stage 7|P01-P03|473/473|p03(5) CLS<=0.003|0 offenses|CODE_WRITTEN|
|Stage 8|L01-L03|475/475|l03-rtl(8) simulated|0 offenses|CODE_WRITTEN|
|Stage 9|D01-D03|475/475|debt cleared (dev schema=10)|0 offenses|CODE_WRITTEN|
|Stage 10|E01-E06|475/475|e01-e06 (46) pass|0 offenses|CODE_WRITTEN|

## BATCH-GALLERY (`7d198f5`..`85521c4`)
|Stage|Items|Evidence|Status|
|-|-|-|-|
|Stage 0|B01-B03|Badge z-index, gallery scroll-snap, facets sidebar padding (`24ac81d`)|FUNCTIONALLY_VERIFIED|
|Stage 1|G01-G07|Embla 8.6.0 + PhotoSwipe 5.4.4 MIT vendor, layouts, zoom, compact QV, edge suite|FUNCTIONALLY_VERIFIED|
|Stage 2|V01-V02|Variant picker styles (buttons/pills/dropdown/swatch/tile) + card swatches|FUNCTIONALLY_VERIFIED|
|Stage 3|D01-D05|Buy row gap, toolbar sort/noscript, banner overlay, spacing, `component--media.css`|VISUALLY_VERIFIED|
|Stage 4|Z01-Z02|390/1440 shots, cross-browser, zip packaged, 0 offenses|FUNCTIONALLY_VERIFIED|

## BATCH-MOBILE (`9c84586`..`daece90`)
|Stage|Items|Evidence|Status|
|-|-|-|-|
|Stage 0|M00-M01|`.gitattributes` vendor `-text`; `mobile-audit-before.json` + shots|FUNCTIONALLY_VERIFIED|
|Stage 1|M02-M05|Phone tokens, touch/forms, `viewport-fit=cover` safe area, 56px header|FUNCTIONALLY_VERIFIED|
|Stage 2|M06-M08|Menu drawer, shared bottom sheets + drag handle, full-height search sheet|FUNCTIONALLY_VERIFIED|
|Stage 3|M09-M15|Cards 2-col, collection, edge gallery, PDP accordions, sticky ATC, cart, footer|FUNCTIONALLY_VERIFIED|
|Stage 4|M16-M18|Banner 70svh/phone image, phone slideshow CSS snap, section sweep|FUNCTIONALLY_VERIFIED|
|Stage 5|M19-M20|`mobile-audit-after.json`, `mobile-proof.json` (320px/RTL/200%), mobile CLS=0|VISUALLY_VERIFIED|

## BATCH-LAUNCH (`66534f2`..`8af9010`)
|Stage|Items|Evidence|Status|
|-|-|-|-|
|Stage 0|L01-L05|Phone account restored, no title clamp, footer resize sync, model-viewer CSS, QV|FUNCTIONALLY_VERIFIED|
|Stage 1|C01-C04|`COMPLIANCE.md` (PASS=25, FAIL=0, OWNER=4), HTML validate, wording, contrast/fonts|FUNCTIONALLY_VERIFIED|
|Stage 2|P01-P03|Dev-proxy Lighthouse, `SECURITY.md`, JS failure-mode E2E suite|FUNCTIONALLY_VERIFIED|
|Stage 3|R01-R05|Single Ironwood zip, `docs/site/`, `DEMO-STORE.md`, `LISTING-DRAFT.md`, `UNIQUENESS.md`|CODE_WRITTEN|

## BATCH-SECTIONS (`c03640b`..`59ceee0`)
|Stage|Items|Evidence|Status|
|-|-|-|-|
|Stage 0|S01-S02|b01 PhotoSwipe selector, noise filter, matrix generator (`page.qa-*.json`)|FUNCTIONALLY_VERIFIED|
|Stage 1|T01-T04,I01-I03,M01|Shared spacing/color/width/heading contract, `responsive-image`, matrix pass|FUNCTIONALLY_VERIFIED|
|Stage 2|P01-P03|Project guide section, `article.project-guide`, project cards + mega menu card|CODE_WRITTEN|
|Stage 3|N01-N08|Before/after, quick order, product tabs, promo tiles, gallery, marquee, icons, map, PDP blocks, back-to-top|CODE_WRITTEN|
|Stage 4|Q01|`OPTION-MATRIX.md` PASS=592, FAIL=0, NA=54; contact sheets 390/1440|VISUALLY_VERIFIED|
|Stage 4|Q02|`LIGHTHOUSE.md`: HTML -133.4 KB, CSS -56.5/-77.3 KB; desktop 94/91; mobile 51/55|BLOCKED (dev proxy)|
|Stage 4|Q03|Merchant docs, `docs/site/`, `LISTING-DRAFT.md`, `UNIQUENESS.md`, zip verified|CODE_WRITTEN|

## Automated Guardrails & Open Debt
- `encoding`: 0; `module-graph`: 0; `css-logical`: 0; `css-layout`: 0; `css-tokens`: 0.
- `schema-lint`: 10 dev-only (`dev-harness`).
- Baseline `npm run test:node` (2027-01-02): 519/520 (1 CRLF checkout mismatch on `vendor--embla-carousel.js`; HEAD blobs match SHA-256).
- Open owner items: placeholder `theme_documentation_url`/`theme_support_url`, real-store Lighthouse on theme `182271410369`, `hi.json`/`ar.json` native review, `coverage_calculator` review risk, real device QA.
- Deferred prior debt: STALE harness rows (`H1-H5,H15,H17`, `H9`, `H12`), `H6-360` harness bug, `cart_type` inert option.
