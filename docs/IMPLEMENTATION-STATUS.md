# IMPLEMENTATION STATUS

**Current Phase:** 3 - IN_PROGRESS (Phase 2 FUNCTIONALLY_VERIFIED)
**Last Updated:** 2026-12-25
**Last Commit:** Batch 3D2 (base `4dbb672`; `a56c2e4`, `1d7a87a`, `fcd8a3b`, `a44c196`, `4b953c4`, `38e97bc`, `051d484`, `64cc043`, `9295f28`)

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

## STATUS (Batch 3D2, base `4dbb672`)
- `3D2.0` (`a56c2e4`, `1d7a87a`): guard override rule (5786 B); palette test strips comment + resolves `current` (154/154).
- `3D2.2a`-`c` (`fcd8a3b`, `a44c196`, `4b953c4`): footer input transparent/structure-text/1px line (verified live 1440); `a:hover` copper underline; 10 dead hex fallbacks -> tokens.
- `3D2.3` (`38e97bc`): `nextMegaPanel` + 19 tests (`ui-logic-3d.test.mjs`; 173/173 node PASS).
- `3D2.4`-`3D2.6` (`051d484`, `64cc043`, `9295f28`): columns/cards/sidebar + promo 2 + arrow badge CSS/JS + contracts (`contract-attrs` 3/3; theme-check 3 warnings, 0 new).
- `3D2.7`: BLOCKED (`127.0.0.1:9292` redirected to `/password`); baseline `g-3d2-promo-before-1440.png` saved; `3D2.4`-`3D2.6` = UNVERIFIED until re-auth.
- `3E` A Foundry VISUALLY_VERIFIED (agent); B/C owner manual; 3.3/3.4/3.5 owner-verified.

## Open TODOs
- `3D2.7`: re-run visual/keyboard verification once `127.0.0.1:9292` auth is restored (temp defaults in `sections/header.liquid`).
- `3F`: typography (fonts confirmed: `barlow_condensed_n4` + bold weight setting, `ibm_plex_sans_n4`; tune scale/line-height/tabular figures/labels).
- `3G`: utility bar + condensed/sticky header + predictive search (RDM-013, PRD-008, ECM-012..014).
- `P7-contact`: contact template + `{% form 'contact' %}` section, verify on preview URL.
- `4.x`: `cart_type` inert until Phase 4 (`config/settings_schema.json:483-490`); undefined legacy fallback tokens (`component--{dialog,media,quantity-selector,toast}.css`).
- `Phase 10/12`: theme-check non-deterministic (4/0/4/3); `M-ReducedMotion`, `M-Zoom`, `M-WpmGrowth`; `config/settings_data.json` reset (`REMOVE-BEFORE-RELEASE.md`).
- `H6-360`: HARNESS-BUG (`assets/dev--harness.js:383,422` vs `assets/component--drawer.css:56,84-85`).
- `Owner manual`: layouts with real images, RTL sidebar, RTL promo arrow, no-promo case; header 320 RTL; presets B/C.
- **NEXT:** Re-run `3D2.7` after dev-server auth or start `3F` typography tuning.
