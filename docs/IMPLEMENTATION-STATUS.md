# IMPLEMENTATION STATUS

**Current Phase:** 3 - IN_PROGRESS (Phase 2 FUNCTIONALLY_VERIFIED)
**Last Updated:** 2026-12-24
**Last Commit:** Batch 3D1 (base `9957610`; D1.4 `dff1327`; D1.2 `d177568`)

> Batch history (Phases 0-2): `docs/archive/STATUS-HISTORY.md`.

## Status Ladder

`NOT_STARTED -> IN_PROGRESS -> CODE_WRITTEN -> INTEGRATED -> VISUALLY_VERIFIED -> FUNCTIONALLY_VERIFIED -> REGRESSION_VERIFIED (= DONE)` | `BLOCKED` | `UNVERIFIED(reason)`

## Phase Table

| Phase | Name | Status | Notes |
|---|---|---|---|
| 0 | Project Audit & Technical Research | CODE_WRITTEN | Batch A, B, 0 (ADR-011) |
| 1 | Core Architecture & Global Config | DONE | Tagged `phase1`; 0 offenses |
| 2 | JS Engine & Reusable Components | FUNCTIONALLY_VERIFIED | Gate-9 PASS `4faf76e`; D1.3 harness 22/22 PASS (1 SKIP H14) at 1920x1080 |
| 3 | Global Shell & Navigation | IN_PROGRESS | 3.1/3.2 VISUALLY_VERIFIED (D1.2 320px fix `d177568`); 3.3/3.5 owner-verified (manual); 3.4 CODE_WRITTEN/UNVERIFIED |
| 4-12 | Commerce through Submission | NOT_STARTED | Customer stubs are PLACEHOLDER (Phase 7) |

## STATUS (Batch 3D1, base `9957610`)
- F0: PASS (`http://127.0.0.1:9292` HTTP 200; `evaluate_script` denied, visual checks used).
- D1.1 Forms: Newsletter (3.5) = ENV (403 on dev proxy), owner-verified (manual) on `https://theme-dev-frptbhox.myshopify.com/?preview_theme_id=182270558401`. Contact page (`templates/page.contact.json`) renders `main-page` + `custom-liquid` (no `{% form 'contact' %}` section yet).
- D1.2 Header 320 (`d177568`): FIXED overlap (`theme dev` vs search); visually verified 320/360/375/414/768/1024/1280/1440; RTL 320 owner manual. Numeric `scrollWidth`/`clientWidth` unavailable (`evaluate_script` denied).
- D1.3 Harness (1920x1080): `PHASE 2 HARNESS: ALL 22 CHECKS PASS (1 SKIP)` (H14 SKIP, H6 PASS).
- D1.4 Design brief (`dff1327`): `docs/DESIGN-BRIEF.md` (1817 B ASCII) + `.agents/rules/read-map.md` (1267 B ASCII).
- LEDGER RESTORE: Mobile nav drawer (3.3): owner-verified (manual), LTR and RTL at 360, with opaque panel, single chevron and Escape.

## Open TODOs
- `3D2`: mega layouts (cards grid; list-left with child cards right on hover; per-item override).
- `3E`: apply palette (owner picks A/B/C).
- `4.x`: `cart_type` visible in customizer but inert until Phase 4 (`config/settings_schema.json:483-490`).
- `Phase 10/12`: theme-check non-deterministic (4/0/0/4); re-run at Phase 12. Also `M-ReducedMotion`, `M-Zoom`, `M-WpmGrowth`.
- `Owner`: drawer panel surface check; RTL at 320; contact-form section decision.
- `H6-360`: stays (HARNESS-BUG at `assets/dev--harness.js:383,422` vs `assets/component--drawer.css:56,84-85`; do not run harness at 360).
- **NEXT:** 3D2 mega layouts (owner direction) and 3E palette pick (A/B/C).
