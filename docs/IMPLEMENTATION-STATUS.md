# IMPLEMENTATION STATUS

**Current Phase:** BATCH-FOUNDATION in progress (after GALLERY, MOBILE, LAUNCH, SECTIONS)
**Last Updated:** 2027-01-02
**Last Commit:** `59ceee0` (base); active batch `docs/BATCH-FOUNDATION.md` (F01-F02 done)

> Details: `docs/PROJECT-HANDOFF.md`, `docs/qa-evidence/VERIFICATION-LEDGER.md`, `docs/qa-evidence/OPTION-MATRIX.md`, `docs/qa-evidence/COMPLIANCE.md`.

## Status Ladder
`NOT_STARTED -> IN_PROGRESS -> CODE_WRITTEN -> INTEGRATED -> VISUALLY_VERIFIED -> FUNCTIONALLY_VERIFIED -> REGRESSION_VERIFIED (= DONE)` | `BLOCKED` | `UNVERIFIED(reason)`

## Phase Table
| Phase | Name | Status | Notes |
|---|---|---|---|
| 0 | Project Audit & Research | CODE_WRITTEN | R20 vs `e612f21` logged |
| 1 | Core Architecture & Config | DONE | Tagged `phase1`; 0 offenses |
| 2 | JS Engine & Components | FUNCTIONALLY_VERIFIED | Harness 1920: 22 pass, 1 skip |
| 3 | Global Shell & Navigation | IN_PROGRESS | `phase3` tagged; H01-H02 added |
| 4 | Commerce Foundations | CODE_WRITTEN | R08-R10, R18 verified |
| 5 | Product Discovery | CODE_WRITTEN | B03-B09 facets/QV/search fixes |
| 6 | Industry-Specific | CODE_WRITTEN | I01-I04 + Project Guide P01-P03 |
| 7 | Page Templates | CODE_WRITTEN | R01-R07, H03-H11, N01-N08 |
| 8-10 | Motion, A11y, Perf, i18n | CODE_WRITTEN | M01-M02, A01-A03, P01-P03, L01-L03 |

## Completed Batches (after BATCH-NEXT `c76ce5d`)
- **BATCH-GALLERY (`7d198f5`..`85521c4`, all ticked):** B01-B03 bug fixes (card badge z-index, gallery scroll-snap, sidebar padding); G01-G07 Embla 8.6.0 + PhotoSwipe 5.4.4 MIT vendor, gallery layouts/zoom/lazy load, compact QV; V01-V02 picker styles + card swatches; D01-D05 buy/toolbar/banner/spacing/media CSS; Z01-Z02 screenshots, cross-browser, zip.
- **BATCH-MOBILE (`9c84586`..`daece90`, all ticked):** M00 `.gitattributes -text` for vendor assets; M01-M20 mobile audit BEFORE/AFTER, tokens/type/touch/safe-area, 56px header, bottom sheets, search sheet, cards/collection/gallery/PDP/sticky ATC/cart/footer/banner, phone slideshow, 320px/RTL/200% proof, mobile CLS=0.
- **BATCH-LAUNCH (`66534f2`..`8af9010`, all ticked):** L01-L05 phone account restored, no title clamp, footer resize sync, protocol-relative model-viewer CSS, visible QV selector; C01-C04 compliance (`PASS=25, FAIL=0, OWNER=4`), HTML validate, wording/contrast/fonts; P01-P03 Lighthouse/security/JS failure-mode; R01-R05 single Ironwood zip, `docs/site/`, `DEMO-STORE.md`, `LISTING-DRAFT.md`, `UNIQUENESS.md`.
- **BATCH-SECTIONS (`c03640b`..`59ceee0`, Q02 BLOCKED):** S01-S02 option matrix (`PASS=592, FAIL=0, NA=54`); T01-T04 spacing/color/width/heading contract; I01-I03 `responsive-image` upgrade; M01 matrix clean; P01-P03 Project Guide + `article.project-guide` + Project Cards; N01-N08 Before/After, Quick Order List, Product Tabs, Promo Tiles, Image Gallery, Scrolling Text, Icon Features, Map, PDP popup/ask blocks, Back to top; Q01 contact sheets; Q02 BLOCKED (dev proxy mobile 51/55; desktop 94/91; A11y 100); Q03 docs/listing/uniqueness.

## Open Issues & Next
- **INTENT (BATCH-FOUNDATION):** F01-F04 rules/handoff/status/requirements, L01 on-demand Lighthouse script, E01-E03 theme editor, C01-C02 seven color schemes, G01 gaps, V01 contact sheets.
- **Baseline note:** `npm run test:node` reports 519/520 on Windows working tree (CRLF checkout on `assets/vendor--embla-carousel.js`; HEAD blob matches SHA-256).
- **Owner items:** replace placeholder `theme_documentation_url`/`theme_support_url` in `config/settings_schema.json`; `hi.json`/`ar.json` native review; `coverage_calculator` review call; real-store Lighthouse on theme `182271410369`; real-device pickup/gift-card/checkout QA.
- **NEXT:** F04 (`docs/qa-evidence/REQUIREMENTS-STATUS.md`), then L01, E01-E03, C01-C02, G01, V01.
