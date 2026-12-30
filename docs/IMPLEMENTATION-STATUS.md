# IMPLEMENTATION STATUS

**Current Phase:** Phase 5 CODE_WRITTEN, owner verification open (phase3 tagged; P4-FINAL + P5-BIG owner checks OPEN)
**Last Updated:** 2026-12-30
**Last Commit:** Batch P5-BIG (base `ff0d3b7`; A1-E1 + docs)

> Batch history (Phases 0-2, 3J-3K, 4A/4A-R/4B-1, L1, L1-F1, L1-F2, P4-FINAL): `docs/archive/STATUS-HISTORY.md`.

## Status Ladder
`NOT_STARTED -> IN_PROGRESS -> CODE_WRITTEN -> INTEGRATED -> VISUALLY_VERIFIED -> FUNCTIONALLY_VERIFIED -> REGRESSION_VERIFIED (= DONE)` | `BLOCKED` | `UNVERIFIED(reason)`

## Phase Table
| Phase | Name | Status | Notes |
|---|---|---|---|
| 0 | Project Audit & Research | CODE_WRITTEN | ADR-011 |
| 1 | Core Architecture & Config | DONE | Tagged `phase1`; 0 offenses |
| 2 | JS Engine & Components | FUNCTIONALLY_VERIFIED | Harness 1920: 22 pass, 1 skip |
| 3 | Global Shell & Navigation | IN_PROGRESS | `phase3` tagged; 3K checks OPEN |
| 4 | Commerce Foundations | CODE_WRITTEN | Selling plans added in P5-BIG B1 |
| 5 | Product Discovery | CODE_WRITTEN | P5-BIG A1-E1; owner checks OPEN |
| 6-12 | Industry through Submit | NOT_STARTED | Contact form pulled forward in P4-FINAL |

## STATUS (Batch P5-BIG, base `ff0d3b7`; CODE_WRITTEN; no browser)
- `A1` (`c041101`): `core--request.js` parses JSON regardless of Content-Type; sends `Accept: application/json` on FormData POSTs without `Content-Type`.
- `A2` (`443ca91`): switched 27 `| t ... | escape` lines across 6 files to `| escape_once`; static test `p5-a2.test.mjs`.
- `A3` (`6509667`): recommendations/complementary no longer render `hidden` on SSR; `data-loaded="true"` gates padding/border/heading; hides on empty/error.
- `B1` (`d1dd508`): `resolveSellingPlanState`, `sellingPlanDisplayPrice`, `snippets/selling-plans.liquid`, `component--selling-plans.{js,css}`; wired in `product-block`, `main-product`, `featured-product`, `variant-picker`.
- `C1` (`0e880f4`): `snippets/facets.liquid` (list, boolean, price_range, swatch, sort_by, chips, count, GET submit) + `section--facets.css` + desktop sidebar & mobile `ironwood-drawer` in `main-collection`.
- `C2` (`c5240b8`): `buildFacetUrls`, `buildFacetFetchUrl`, `component--facets.js` (section rendering, `pushState`/`popstate`, `aria-live`, focus/open groups, `aria-busy`, abort, fallback).
- `C3` (`7cd5fd2`): localized `snippets/pagination.liquid` preserving URLs; strip `section_id` from injected links; filtered-empty (clear all) vs empty collection states.
- `D1` (`cd4cf53`): `main-search.liquid` reuses facets + pagination; product/page/article results; term kept; empty-query and no-result states.
- `D2` (`d552046`): `buildPredictiveSearchUrl`, `sections/predictive-search.liquid`, `component--predictive-search.{js,css}`; header dialog + GET form + ARIA combobox + default-on setting.
- `E1` (`ff08aad`): `buildQuickViewUrl`, `sections/quick-view.liquid`, `component--quick-view.{js,css}`; reuses `product-block`, `data-update-url="false"`, `closeForCart()` focus handoff (`dialog.js` `restoreFocus` option), PDP fallback.

## Owner-Verified (Manual)
- Gift card email + claim at checkout: verified by owner.
- Availability display correct for India: verified by owner.

## Open TODOs
- Owner checks OPEN: 3K, 4A, 4A-R, 4B-1, L1, L1-F1, L1-F2, P4-FINAL A1-D1, P5-BIG A1-E1 (`docs/qa-evidence/VERIFICATION-LEDGER.md`).
- Guarded manual edit for owner: `sections/header-group.json:17` still holds `"Free shipping on orders over $75"`.
- STALE harness rows: `H1` (P5-E1), `H9` (L1-F1.4), `H12` (P5-A1). Free-delivery bar: DROPPED. Locales `ar`/`hi` (Phase 9).
- `KNOWN_DEBT`: `encoding`=0, `module-graph`=0, `schema-lint`=12, `css-logical`=9, `css-layout`=1.
- **NEXT:** Owner verifies P5-BIG (A1-E1) + P4-FINAL + prior open checks + STALE harness rows H1/H9/H12.
