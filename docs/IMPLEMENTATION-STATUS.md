# IMPLEMENTATION STATUS

**Current Phase:** Phase 4 CODE_WRITTEN, owner verification open (phase3 tagged; 3K/4A/4A-R/4B-1/L1/L1-F1/L1-F2/P4-FINAL owner checks OPEN)
**Last Updated:** 2026-12-29
**Last Commit:** Batch P4-FINAL (base `514127c`; A1-D1 + docs)

> Batch history (Phases 0-2, 3J-3K, 4A/4A-R/4B-1, L1, L1-F1, L1-F2): `docs/archive/STATUS-HISTORY.md`.

## Status Ladder
`NOT_STARTED -> IN_PROGRESS -> CODE_WRITTEN -> INTEGRATED -> VISUALLY_VERIFIED -> FUNCTIONALLY_VERIFIED -> REGRESSION_VERIFIED (= DONE)` | `BLOCKED` | `UNVERIFIED(reason)`

## Phase Table
| Phase | Name | Status | Notes |
|---|---|---|---|
| 0 | Project Audit & Research | CODE_WRITTEN | ADR-011 |
| 1 | Core Architecture & Config | DONE | Tagged `phase1`; 0 offenses |
| 2 | JS Engine & Components | FUNCTIONALLY_VERIFIED | Harness 1920: 22 pass, 1 skip |
| 3 | Global Shell & Navigation | IN_PROGRESS | `phase3` tagged; 3K checks OPEN |
| 4 | Commerce Foundations | CODE_WRITTEN | Phase 4 CODE_WRITTEN, owner verification open |
| 5-12 | Collections through Submit | NOT_STARTED | Contact form pulled forward in P4-FINAL |

## STATUS (Batch P4-FINAL, base `514127c`; CODE_WRITTEN; no browser)
- `A1` (`8c07e24`): `shouldUpdateUrl`, `isMatchingSection`; variant-picker restores on missing `[data-variant-state]`, emits `sectionId`, honors `data-update-url="false"`; gallery filters by `sectionId`.
- `A2` (`728c828`): server `data-unavailable`/`data-sold-out`; hide `.shopify-payment-button` on sold-out/unavailable/pending; style `[disabled]` payment button.
- `A3` (`916d630`): `en.default.schema.json:258` -> `"Welcome to our store"`. (`sections/header-group.json:17` unchanged per guard.)
- `B1` (`c052a6c`): `buildPickupUrl`, `pickupButtonLabel`; `pickup-availability` section + block (in `product.json` after `buy_buttons`) + `component--pickup-availability.js`.
- `B2` (`570adc5`): `shouldFetchRecommendations`; `product-recommendations` section (in `product.json` after `main`), `complementary-products` section + block, `component--product-recommendations.js`.
- `B3` (`2a680ad`): `quickAddMode`; quick add / `"Choose options"` on `product-card` in `main-collection`, `main-search`, `product-recommendations` (`show_quick_add` default `true`).
- `B4` (`7f033a7`): `shouldShowStickyAtc`; `sticky_atc` block (off by default, not in `product.json`) + `component--sticky-atc.js` (`inert`, `requestSubmit`, `scroll-padding-bottom`, reduced motion).
- `C1` (`d42c4ad`): extracted `snippets/product-block.liquid` (`@app` stays in section); owner authorized path-only updates in `l1f1.test.mjs`, `l1f2.test.mjs`, and `p4-*.test.mjs`.
- `C2` (`3e7dfdf`): `featured-product` section (`h2` link, lazy gallery no `fetchpriority`, `data-update-url="false"`, placeholder SVG no fake price, unique section IDs, disabled in header/footer groups).
- `D1` (`a7c14a2`): `contact-form` section (`form 'contact'`, required email/body, labels, autocomplete, `role=status` focus, linked error summary + `aria-invalid`); wired in `page.contact.json`.

## Open TODOs
- Owner checks OPEN: 3K, 4A, 4A-R, 4B-1, L1, L1-F1, L1-F2, P4-FINAL A1-D1 (`docs/qa-evidence/VERIFICATION-LEDGER.md`).
- Guarded manual edit for owner: `sections/header-group.json:17` still holds `"Free shipping on orders over $75"`.
- H9 re-run (STALE after L1-F1.4). Free-delivery bar: DROPPED. Locales `ar`/`hi` (Phase 9).
- `KNOWN_DEBT`: `encoding`=0, `module-graph`=0, `schema-lint`=12, `css-logical`=9, `css-layout`=1.
- **NEXT:** Owner verifies P4-FINAL (A1-D1) + prior open checks + H9.
