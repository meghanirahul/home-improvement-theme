# IMPLEMENTATION STATUS

**Current Phase:** 4 - IN_PROGRESS (phase3 tagged; 3K/4A/4A-R/4B-1/L1/L1-F1 owner checks OPEN; CODE_WRITTEN)
**Last Updated:** 2026-12-29
**Last Commit:** Batch L1-F1 (base `7edfc68`; F1.1-F1.4 + docs)

> Batch history (Phases 0-2, 3J, 3K, 4A, 4A-R, 4B-1): `docs/archive/STATUS-HISTORY.md`.

## Status Ladder
`NOT_STARTED -> IN_PROGRESS -> CODE_WRITTEN -> INTEGRATED -> VISUALLY_VERIFIED -> FUNCTIONALLY_VERIFIED -> REGRESSION_VERIFIED (= DONE)` | `BLOCKED` | `UNVERIFIED(reason)`

## Phase Table
| Phase | Name | Status | Notes |
|---|---|---|---|
| 0 | Project Audit & Research | CODE_WRITTEN | ADR-011 |
| 1 | Core Architecture & Config | DONE | Tagged `phase1`; 0 offenses |
| 2 | JS Engine & Components | FUNCTIONALLY_VERIFIED | Harness 1920: 22 pass, 1 skip |
| 3 | Global Shell & Navigation | IN_PROGRESS | `phase3` tagged; 3K checks OPEN |
| 4 | Commerce Foundations | IN_PROGRESS | 4A, 4A-R, 4B-1, L1, L1-F1 = CODE_WRITTEN |
| 5-12 | Collections through Submit | NOT_STARTED | Plan: `docs/BATCH-4-PLAN.md` |

## STATUS (Batch L1, base `4506fb4`; CODE_WRITTEN)
- `L1-A1` (`c6de8c1`): `dev--harness.js` bare `@ironwood/*` imports + H6 edge; `module-graph` debt 0.
- `L1-A2` (`efe84a2`,`146ee9a`): `core--request.js` status/data + FormData; `core--cart.js` 1 GET reconcile; `cart-items` redraw.
- `L1-A3` (`29d6fc8`): `tests/node/css-tokens.test.mjs` (0 missing bare `--color-*`).
- `L1-B1..B5` (`a15bd94`,`8281362`,`ad6f514`,`161d031`,`c10cf81`): cart drawer, product form, header badge/`<shopify-account>`, footer Follow on Shop, docs.
- `L1-C1..C5` (`ec2eaba`,`b40d563`,`867461e`,`15fbf28`,`5b22d83`): PDP logic, `main-product` blocks, variant picker, product gallery, gift-card recipient.

## STATUS (Batch L1-F1, base `7edfc68`; CODE_WRITTEN; no browser)
- `L1-F1.1` (`c7a7162`): `buyState` in `core--commerce-logic.js`; variant-picker pending/error/restore + `data-label-error`; product-form blocks pending/empty-id before drawer check and guards `finally`; `variant_error` locale.
- `L1-F1.2` (`941f123`): `addOutcome` in `core--commerce-logic.js`; `core--cart.js` drops `res.error` fallback and `lastCart` baseline for `executeAdd`; product-form handles `unknown` with `data-label-unconfirmed`; `add_unconfirmed` locale.
- `L1-F1.3` (`8b92499`): variant-picker uses `form.getAttribute('id')`, clamps qty with `clampCartQty`, dispatches `change`; test bans `form.id` in `component--*.js`.
- `L1-F1.4` (`1494c1d`): `quantityEvents` in `core--ui-logic.js`; quantity-selector skips synthetic `input`/`change` on native changes while keeping `QUANTITY_CHANGED`.
- H9 marked `STALE` in `VERIFICATION-LEDGER.md` (`component--quantity-selector.js`, `core--ui-logic.js` edited).

## Open TODOs
- Owner checks OPEN: 3K, 4A, 4A-R, 4B-1, L1 (see `docs/qa-evidence/VERIFICATION-LEDGER.md`).
- H9 re-run (STALE after L1-F1.4).
- Phase 4D: featured product, pickup availability, recommendations, quick add (`BATCH-4-PLAN.md`).
- Free-delivery bar: DROPPED (4B-1). No discount-code input.
- Locales `ar`/`hi` (Phase 9); `P7-contact` (Phase 7).
- `KNOWN_DEBT`: `encoding`=0, `module-graph`=0, `schema-lint`=12, `css-logical`=9, `css-layout`=1.
- **NEXT:** Owner verifies 3K/4A/4A-R/4B-1/L1/L1-F1 + H9; proceed to Batch 4D.
