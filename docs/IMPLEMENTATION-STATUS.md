# IMPLEMENTATION STATUS

**Current Phase:** 3 - IN_PROGRESS (Phase 2 FUNCTIONALLY_VERIFIED STALE after `74847d7`)
**Last Updated:** 2026-12-27
**Last Commit:** Batch 3G (base `a285093`; `01a6afd`, `7076b5b`, `1c8ad18`, `6751096` + 3G.4 docs + 3G.6 plan)

> Batch history (Phases 0-2): `docs/archive/STATUS-HISTORY.md`.

## Status Ladder

`NOT_STARTED -> IN_PROGRESS -> CODE_WRITTEN -> INTEGRATED -> VISUALLY_VERIFIED -> FUNCTIONALLY_VERIFIED -> REGRESSION_VERIFIED (= DONE)` | `BLOCKED` | `UNVERIFIED(reason)`

## Phase Table

| Phase | Name | Status | Notes |
|---|---|---|---|
| 0 | Project Audit & Technical Research | CODE_WRITTEN | Batch A, B, 0 (ADR-011) |
| 1 | Core Architecture & Global Config | DONE | Tagged `phase1`; 0 offenses |
| 2 | JS Engine & Reusable Components | FUNCTIONALLY_VERIFIED (STALE) | Gate-9 PASS `4faf76e`; re-run harness after `74847d7` |
| 3 | Global Shell & Navigation | IN_PROGRESS | 3H layouts/promos owner-verified; 3G utility bar CODE_WRITTEN/UNVERIFIED |
| 4-12 | Commerce through Submission | NOT_STARTED | Phase 4 planned in `docs/BATCH-4-PLAN.md` |

## STATUS (Batch 3G, base `a285093`)
- `3G.1a` (`01a6afd`): fixed stray `0x97` byte -> ASCII `-` in `assets/component--quantity-selector.js:103`.
- `3G.1b` (`7076b5b`): added `tests/node/encoding.test.mjs` (fatal UTF-8, U+FFFD, C1; 105 files, 0 debt).
- `3G.2a` (`1c8ad18`): extended `module-graph.test.mjs` (all assets incl. `dev--*`, `asset_url`; KNOWN_DEBT=2).
- `3G.2b`: read-only promo grid math; `@container (75.5rem)` caps 16rem (main 40.5rem >= 36rem at 1440/1280).
- `3G.3` (`6751096`): added `sections/utility-bar.liquid` + `assets/section--utility-bar.css` + locale keys (UNVERIFIED).
- `3G.4`: DESIGN-BRIEF (sticky one-height), SPEC-GAP-3, SEED-MANIFEST superseded, ledger/status updated.
- `3G.6`: created `docs/BATCH-4-PLAN.md` (Phase 4 plan + HD-001..HD-027 catalogue facts). No browser/visual claims.

## Open TODOs
- `Owner manual`: preview/local mega menu after importmap, harness 1920 expect 22/1, RTL combinations, console clean on home/collection/product.
- `3G.2b`: 2x16rem holds >=36rem (40.5rem); 2x20rem fallback would fail (32.5rem), inactive at >=75.5rem.
- `KNOWN_DEBT`: `module-graph`=2 (`dev--harness.js:38,39`), `encoding`=0, `schema-lint`=12 (`custom-liquid`:2, `dev-harness`:10), `css-logical`=9 (`base`:1, `component--drawer`:8).
- `Dup IDs`: `snippets/localization-form.liquid` uses hardcoded IDs if both utility-bar and footer render selectors.
- `P7-contact`: contact template + `{% form 'contact' %}` section, verify on preview URL.
- `4.x`: `cart_type` inert (`config/settings_schema.json:483-490`); `12a` (`H10`).
- `H6-360`: HARNESS-BUG (`assets/dev--harness.js:383,422` vs `assets/component--drawer.css:56,84-85`).
- `Roadmap`: `docs/specs/10-phased-roadmap.md:16,70,72` pending owner approval to move ECM-012..014 -> Phase 5.
- `Phase 10/12`: `M-ReducedMotion`, `M-Zoom`, `M-WpmGrowth`; bot-synced `header-group.json` + `settings_data.json` reset (`REMOVE-BEFORE-RELEASE.md`).
- **NEXT:** Owner verifies 3G utility bar + importmap + RTL + harness, approves roadmap line edit, then start Batch 4A.
