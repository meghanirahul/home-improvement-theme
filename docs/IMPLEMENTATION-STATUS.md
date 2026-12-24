# IMPLEMENTATION STATUS

**Current Phase:** 3 - IN_PROGRESS (Phase 2 FUNCTIONALLY_VERIFIED)
**Last Updated:** 2026-12-24
**Last Commit:** Batch 3E (base `9732e11`; 3E.1 `df82596`, 3E.2 `90a7688`, 3E.3 `42c4bdf`, 3E.4 `10c8a3d`, 3E.5 `d33a9cd`)

> Batch history (Phases 0-2): `docs/archive/STATUS-HISTORY.md`.

## Status Ladder

`NOT_STARTED -> IN_PROGRESS -> CODE_WRITTEN -> INTEGRATED -> VISUALLY_VERIFIED -> FUNCTIONALLY_VERIFIED -> REGRESSION_VERIFIED (= DONE)` | `BLOCKED` | `UNVERIFIED(reason)`

## Phase Table

| Phase | Name | Status | Notes |
|---|---|---|---|
| 0 | Project Audit & Technical Research | CODE_WRITTEN | Batch A, B, 0 (ADR-011) |
| 1 | Core Architecture & Global Config | DONE | Tagged `phase1`; 0 offenses |
| 2 | JS Engine & Reusable Components | FUNCTIONALLY_VERIFIED | Gate-9 PASS `4faf76e`; D1.3 harness 22/22 PASS (1 SKIP H14) at 1920 |
| 3 | Global Shell & Navigation | IN_PROGRESS | 3E A Foundry VISUALLY_VERIFIED (agent); B/C owner manual; 3.3/3.4/3.5 owner-verified |
| 4-12 | Commerce through Submission | NOT_STARTED | Customer stubs are PLACEHOLDER (Phase 7) |

## STATUS (Batch 3E, base `9732e11`)
- `3E.1` (`df82596`): Foundry/Workshop/Slate presets + 8 new colour settings + `tests/node/palette-contrast.test.mjs` (10/10 PASS; FUNCTIONALLY_VERIFIED). B/C = UNVERIFIED (owner manual).
- `3E.2` (`90a7688`): `snippets/css-variables.liquid` emits all roles; `assets/tokens.css` uses zero-specificity `:where(:root)` Foundry fallbacks (0 old literals in `base.css`/`critical.css`).
- `3E.3`-`3E.5` (`42c4bdf`, `10c8a3d`, `d33a9cd`): announcement bar, header (cart badge copper/ink), footer (tape-measure divider); A VISUALLY_VERIFIED (agent screenshots; owner pending).
- `3E.6`: computed styles match Foundry A on all 4 targets; 6 payment icons legible; Tab focus rings visible (`g-3e-A-{1440,360}-{top,footer}.png`, `g-3e-A-1440-focus-{link,input}.png`).
- Caveat: newsletter input renders `#E9E4DA` (not transparent) because `assets/base.css:93` (`input[type="email"]`) beats `.footer__newsletter-input` (`assets/section--footer.css:113`); `assets/base.css:72` `a:hover` still uses `--color-accent`.
- Ledger restored from `bf94f62`: 71 old = 50 current + 21 archive (16 BATCH-3A + 5 D2 probe rows); 0 missing hashes/paths.
- Owner-verified (manual): 3.3 drawer (360 LTR+RTL), 3.4 mega (1440) + nav (1024/1280), 3.5 newsletter (preview URL).

## Open TODOs
- `3D2`: mega layouts (cards grid; list-left with child cards right on hover; per-item override) built in the new language.
- `3F`: typography (owner chooses heading/body fonts in the editor and reports the handles); also `.footer .footer__newsletter-input` specificity and `base.css:72` `a:hover`.
- `3G`: utility bar + condensed/sticky header + predictive search (SPEC-GAP RDM-013, PRD-008, ECM-012..014).
- `P7-contact`: contact template + `{% form 'contact' %}` section, verify on the preview URL.
- `4.x`: `cart_type` visible but inert until Phase 4 (`config/settings_schema.json:483-490`).
- `Phase 10/12`: theme-check non-deterministic (4/0/0/4); `M-ReducedMotion`, `M-Zoom`, `M-WpmGrowth`.
- `H6-360`: stays (HARNESS-BUG at `assets/dev--harness.js:383,422` vs `assets/component--drawer.css:56,84-85`).
- `Owner manual`: header at 320 incl. RTL; presets B (Workshop) and C (Slate).
- **NEXT:** 3F typography handles or 3D2 mega layouts (owner direction).
