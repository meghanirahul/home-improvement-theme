# IMPLEMENTATION STATUS

**Current Phase:** 4 - IN_PROGRESS (phase3 tagged; 3K/4A/4A-R/4B-1/L1/L1-F1/L1-F2 owner checks OPEN; CODE_WRITTEN)
**Last Updated:** 2026-12-29
**Last Commit:** Batch L1-F2 (base `3392f12`; F2.1-F2.4 + docs)

> Batch history (Phases 0-2, 3J, 3K, 4A, 4A-R, 4B-1, L1): `docs/archive/STATUS-HISTORY.md`.

## Status Ladder
`NOT_STARTED -> IN_PROGRESS -> CODE_WRITTEN -> INTEGRATED -> VISUALLY_VERIFIED -> FUNCTIONALLY_VERIFIED -> REGRESSION_VERIFIED (= DONE)` | `BLOCKED` | `UNVERIFIED(reason)`

## Phase Table
| Phase | Name | Status | Notes |
|---|---|---|---|
| 0 | Project Audit & Research | CODE_WRITTEN | ADR-011 |
| 1 | Core Architecture & Config | DONE | Tagged `phase1`; 0 offenses |
| 2 | JS Engine & Components | FUNCTIONALLY_VERIFIED | Harness 1920: 22 pass, 1 skip |
| 3 | Global Shell & Navigation | IN_PROGRESS | `phase3` tagged; 3K checks OPEN |
| 4 | Commerce Foundations | IN_PROGRESS | 4A, 4A-R, 4B-1, L1, L1-F1, L1-F2 = CODE_WRITTEN |
| 5-12 | Collections through Submit | NOT_STARTED | Plan: `docs/BATCH-4-PLAN.md` |

## STATUS (Batch L1-F1, base `7edfc68`; CODE_WRITTEN; no browser)
- `L1-F1.1` (`c7a7162`): `buyState` in `core--commerce-logic.js`; variant-picker pending/error/restore + `data-label-error`; product-form blocks pending/empty-id before drawer check and guards `finally`; `variant_error` locale.
- `L1-F1.2` (`941f123`): `addOutcome` in `core--commerce-logic.js`; `core--cart.js` drops `res.error` fallback and `lastCart` baseline for `executeAdd`; product-form handles `unknown` with `data-label-unconfirmed`; `add_unconfirmed` locale.
- `L1-F1.3` (`8b92499`): variant-picker uses `form.getAttribute('id')`, clamps qty with `clampCartQty`, dispatches `change`; test bans `form.id` in `component--*.js`.
- `L1-F1.4` (`1494c1d`): `quantityEvents` in `core--ui-logic.js`; quantity-selector skips synthetic `input`/`change` on native changes while keeping `QUANTITY_CHANGED`.
- H9 marked `STALE` in `VERIFICATION-LEDGER.md` (`component--quantity-selector.js`, `core--ui-logic.js` edited).

## STATUS (Batch L1-F2, base `3392f12`; CODE_WRITTEN; no browser)
- `L1-F2.1` (`8b4ee32`): `activeSlideIndex` in `core--commerce-logic.js`; gallery uses viewport `scrollBy`, init `'auto'` jump, `IntersectionObserver` (0.6 threshold, disconnected on unmount); no `scrollIntoView`.
- `L1-F2.2` (`557f1ed`): `module-graph.test.mjs` bans relative import/export-from/dynamic import in `core--*`/`component--*`/`theme.js`; `@ironwood/component--drawer` added to importmap and used by `component--cart-drawer.js`.
- `L1-F2.3` (`2667f44`): gift-card recipient renders visible/enabled with `if_present` control and hidden/disabled toggle + disabled offset; JS reveals toggle, disables control, enables offset, syncs fields; `main-product` omits `payment_button` when active.
- `L1-F2.4` (`8ebc2a9`): `core-request.test.mjs` tiny-timeout test holds ref'd `setInterval` cleared in `finally` (10/10 runs, cancelled=0).

## Open TODOs
- Owner checks OPEN: 3K, 4A, 4A-R, 4B-1, L1, L1-F1, L1-F2 (see `docs/qa-evidence/VERIFICATION-LEDGER.md`).
- H9 re-run (STALE after L1-F1.4).
- Phase 4D: featured product, pickup availability, recommendations, quick add (`BATCH-4-PLAN.md`).
- Free-delivery bar: DROPPED (4B-1). No discount-code input.
- Locales `ar`/`hi` (Phase 9); `P7-contact` (Phase 7).
- `KNOWN_DEBT`: `encoding`=0, `module-graph`=0, `schema-lint`=12, `css-logical`=9, `css-layout`=1.
- **NEXT:** Owner verifies 3K/4A/4A-R/4B-1/L1/L1-F1/L1-F2 + H9; proceed to Batch 4D.
