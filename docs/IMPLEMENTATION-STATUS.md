# IMPLEMENTATION STATUS

**Current Phase:** Phase 6 + first homepage sections CODE_WRITTEN, owner verification open (phase3 tagged)
**Last Updated:** 2026-12-30
**Last Commit:** Batch P6-BIG (base `41ac1e6`; A1-C4 + docs)

> Batch history (Phases 0-2, 3J-5, L1, P4-FINAL, P5-BIG): `docs/archive/STATUS-HISTORY.md`.

## Status Ladder
`NOT_STARTED -> IN_PROGRESS -> CODE_WRITTEN -> INTEGRATED -> VISUALLY_VERIFIED -> FUNCTIONALLY_VERIFIED -> REGRESSION_VERIFIED (= DONE)` | `BLOCKED` | `UNVERIFIED(reason)`

## Phase Table
| Phase | Name | Status | Notes |
|---|---|---|---|
| 0 | Project Audit & Research | CODE_WRITTEN | ADR-011 |
| 1 | Core Architecture & Config | DONE | Tagged `phase1`; 0 offenses |
| 2 | JS Engine & Components | FUNCTIONALLY_VERIFIED | Harness 1920: 22 pass, 1 skip |
| 3 | Global Shell & Navigation | IN_PROGRESS | `phase3` tagged; 3K checks OPEN |
| 4 | Commerce Foundations | CODE_WRITTEN | Selling plans added in P5-BIG |
| 5 | Product Discovery | CODE_WRITTEN | P5-BIG + P6-BIG A1-A3 |
| 6 | Industry-Specific | CODE_WRITTEN | P6-BIG B1-B3; owner checks OPEN |
| 7 | Page Templates | IN_PROGRESS | P6-BIG C1-C4 homepage pulled forward |
| 8-12 | Motion through Submit | NOT_STARTED | |

## STATUS (Batch P6-BIG, base `41ac1e6`; CODE_WRITTEN; no browser)
- `A1` (`93bbf25`): new `Product cards` settings group (`product_card_*` IDs); ratio, lazy fine-pointer hover image, vendor (off), sale %, swatches max 4 + `+N`; 0 Theme Check warnings.
- `A2` (`e0c8bca`): collection banner image/description toggles, subcollection `link_list`, max 2 `promo_tile` blocks on page 1 unfiltered.
- `A3` (`f8ca377`): predictive search safe `<mark>` highlight, popular searches, privacy-gated recent searches (max 5 + Clear), short-TTL `core--cache`; importmap adds cache/privacy/storage.
- `B1` (`7aa43d4`): `product-specifications` table with dynamic-source rows; hidden when empty (editor hint); added to `product.json`.
- `B2` (`44a39ef`): `product-downloads` links (`label`, `url`, `note`); hidden when empty (editor hint); added to `product.json`.
- `B3` (`32d52fe`): `recently-viewed` + `recently-viewed-card` (`core--storage` + `core--privacy`, max 8, excludes current, drops failures, Clear button); added to `product.json`.
- `C1` (`79cc013`): `image-banner` (2 buttons, SVG placeholder, eager + `fetchpriority="high"` only when `section.index == 1`).
- `C2` (`4c06f0d`): `featured-collection` reusing `product-card` + quick add/view + view all + placeholder.
- `C3` (`0decb90`): `collection-list` with collection blocks, responsive grid, placeholder.
- `C4` (`11f5689`): `image-with-text` (`image_side` start/end) + `rich-text`; C1-C4 wired into `index.json`.

## Owner-Verified (Manual)
- Gift card email + claim at checkout: verified by owner.
- Availability display correct for India: verified by owner.

## Open TODOs
- Owner checks OPEN: 3K, 4A, 4A-R, 4B-1, L1, L1-F1/F2, P4-FINAL, P5-BIG, P6-BIG (`docs/qa-evidence/VERIFICATION-LEDGER.md`).
- Pre-existing `config/settings_schema.json:448-464` `cards` group duplicates concept of new `product_cards` group (kept per guard).
- Guarded manual edit: `sections/header-group.json:17`; `assets/component--dialog.js` pre-existing stripped BOM (uncommitted).
- STALE harness rows: `H1-H5, H15, H17` (P5-E1), `H9` (L1-F1.4), `H12` (P5-A1). `dev--harness.js:36-37` in `module-graph` `KNOWN_DEBT`.
- `KNOWN_DEBT`: `encoding`=0, `module-graph`=2, `schema-lint`=12, `css-logical`=9, `css-layout`=1.
- **NEXT:** Owner verifies P6-BIG (A1-C4) + P5-BIG + prior open checks + STALE harness rows.
