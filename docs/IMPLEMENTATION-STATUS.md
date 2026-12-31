# IMPLEMENTATION STATUS

**Current Phase:** BATCH-NEXT complete (C01-C07, O01-O05, V01-V02, P01-P06)
**Last Updated:** 2026-12-31
**Last Commit:** `release/P05` (base `c76ce5d`)

> Batch history: `docs/qa-evidence/MEGA-REPORT.md`, `docs/qa-evidence/O05-OVERLAP-REPORT.md`, `docs/qa-evidence/V02-VISUAL-REVIEW.md`.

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
| 6 | Industry-Specific | CODE_WRITTEN | I01-I04 kit/room/calc/volume |
| 7 | Page Templates | CODE_WRITTEN | R01-R07, H03-H11 added |
| 8-10 | Motion, A11y, Perf, i18n | CODE_WRITTEN | M01-M02, A01-A03, P01-P03, L01-L03 |

## BATCH MEGA Summary (`docs/qa-evidence/MEGA-REPORT.md`)
- Stage 0 (`T01-T02`): `playwright-core` + `axe-core` E2E harness; baseline sweep recorded.
- Stage 1 (`B01-B09`): dialog opacity fix, UTF-8 BOM stripped + guarded, closed-by-default facets + chevron + count, >8 Show more/less, sticky scrollable sidebar, fixed mobile drawer footer, `filter_layout` (sidebar/horizontal/drawer), sticky mobile toolbar, search 2nd-Escape close + QA.
- Stage 2 (`R01-R20`): article comments, blog tags/pagination/`excerpt_or_content`, list-collections sort/pagination/empty, 404 search, gift card copy, quick-view all media + pause, focal points, `twitter:image`, Article JSON-LD, `featured-product` `custom_liquid`, R19 schema copy rules, R20 Skeleton report.
- Stage 3 (`H01-H11`): transparent home header, breadcrumbs + JSON-LD, slideshow, multicolumn, collage, deferred video, testimonials (no stars), logo-list, collapsible FAQ + JSON-LD, featured-blog, newsletter.
- Stage 4 (`I01-I04`): project-kit, shop-the-room, coverage calculator block (note: app-like risk), volume pricing table.
- Stage 5-8: scroll reveal (`M01`), motion tokens (`M02`), axe-core 14/14 (`A01`), keyboard (`A02`), heading fix `h1->h2` (`A03`), loop CSS removed (`P01`), CLS <= 0.003 (`P03`), `hi.json`/`ar.json` (machine-written, needs native review), RTL sweep (`L03`, simulated).
- Stage 9-10: `KNOWN_DEBT` cleared (`encoding`=0, `module-graph`=0, `css-logical`=0, `css-layout`=0, `schema-lint`=10 dev-only); edge suites `E01-E06` 46/46 pass.
- Verification: node `475/475` pass; `shopify theme check` `111` files, `0` offenses; E2E `150/150` pass.

## Open Owner Checks
- Owner-verified (manual, recorded in `docs/qa-evidence/VERIFICATION-LEDGER.md`): home page content, Hindi and Arabic wording, subscriptions with Shopify Subscriptions app.
- Before Theme Store submission: replace placeholder `theme_documentation_url` and `theme_support_url` in `config/settings_schema.json` (listed in `CHANGELOG.md`); verify pickup dialog, gift card currency/QR, checkout/payment flows, and `coverage_calculator` review judgement on live store.
- **NEXT:** Owner reviews `docs/qa-evidence/V02-VISUAL-REVIEW.md`, `docs/qa-evidence/O05-OVERLAP-REPORT.md`, and `dist/ironwood.zip` (never push without owner instruction).
