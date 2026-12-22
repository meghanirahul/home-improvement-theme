# IMPLEMENTATION STATUS

**Current Phase:** 3 - IN_PROGRESS (Phase 2 FUNCTIONALLY_VERIFIED)
**Last Updated:** 2026-12-22
**Last Commit:** Batch TD (base `bf94f62`; 3C code: `5402d19`, `6d9b859`; docs: `72a783e`)

> Batch-by-batch history (Phases 0-2): `docs/archive/STATUS-HISTORY.md` (do not read unless asked).

## Status Ladder

`NOT_STARTED -> IN_PROGRESS -> CODE_WRITTEN -> INTEGRATED -> VISUALLY_VERIFIED -> FUNCTIONALLY_VERIFIED -> REGRESSION_VERIFIED (= DONE)` | `BLOCKED` | `UNVERIFIED(reason)`

## Phase Table

| Phase | Name | Status | Notes |
|---|---|---|---|
| 0 | Project Audit & Technical Research | CODE_WRITTEN | Batch A, B, 0 (ADR-011) committed |
| 1 | Core Architecture & Global Config | DONE | Tagged `phase1`; theme check 57 files, 0 offenses |
| 2 | JS Engine & Reusable Components | FUNCTIONALLY_VERIFIED | Gate-9 PASS at `4faf76e` (owner-verified manual); D1 carried from `f2f7852`; H14 SKIP accepted |
| 3 | Global Shell & Navigation | IN_PROGRESS | 3.1/3.2/3.3 VISUALLY_VERIFIED (agent shots, owner pending); 3.4 CODE_WRITTEN/UNVERIFIED; 3.5 layout VISUALLY_VERIFIED, defaults/newsletter INTEGRATED (`6d9b859`) |
| 4 | Commerce Engine | NOT_STARTED | - |
| 5 | Product Discovery | NOT_STARTED | - |
| 6 | Industry-Specific System | NOT_STARTED | - |
| 7 | Page Templates | NOT_STARTED | Customer stubs (`main-customers-*.liquid`) are PLACEHOLDER |
| 8 | Advanced Visual Design & Motion | NOT_STARTED | - |
| 9 | Merchant Customisation & Locales | NOT_STARTED | - |
| 10 | Perf / A11y / SEO / Privacy Audit | NOT_STARTED | - |
| 11 | Functional & Cross-Browser Testing | NOT_STARTED | - |
| 12 | Theme Store Submission Prep | NOT_STARTED | - |

## Current Batch INTENT

**Batch TD (token diet, base `bf94f62`) — NO browser.**
- TD.1 measure, TD.2 dead SVGs removed, TD.3 `read-map.md` + trimmed always-on context, TD.4 archive Phase 2 + compress status/ledger + notes.

**Previous: Phase 3 BATCH-3C (base `f549935`)**
- 3C.1 `SPEC-GAP-3.md` (`72a783e`); D2 verified (`553761b`).
- 3C.2 Drawer reset (`5402d19`) verified LTR+RTL; 3.3 VISUALLY_VERIFIED (owner pending).
- 3C.3 Cart icon verified at 360 & 1440 (`<a href="/cart">`).
- 3C.4 Footer defaults (`6d9b859`): live 1440/360 & `test+ironwood@example.com` submit UNVERIFIED (429).
- 3C.5 Leftovers (mega menu, Tabx6, 1024/1280 rects, overflow): UNVERIFIED (429; `evaluate_script` denied).

## Open TODOs

- `TODO 3C-carry`: drawer dialog opaque bg (`critical.css`) + UA `display:block`; mobile-nav chevron doubles (`component--accordion.css` `summary::after`).
- `TODO H6-360`: harness H6 FAILs at vw=360 (LTR left=0 vw=360 | RTL right=360 vw=360; gate 9 ran at 1920); classify before editing (suspect harness assertion; component clamps `max-inline-size: 360px`); waits for next unavoidable `assets/dev--harness.js` edit.
- `TODO 4.x`: `cart_type` setting (`config/settings_schema.json:483-490`, default `"drawer"`) unread until Phase 4.
- `12a`: `H10` prints `type:?` cosmetic; waits for next unavoidable `assets/dev--harness.js` edit.
- `Phase 10`: 3B final 4 `UnusedDocParam`; 3C final 0 offenses with `snippets/responsive-image.liquid` unchanged => flaky/ENV; re-run at Phase 12. Also `M-ReducedMotion`, `M-Zoom`, `M-WpmGrowth`.
- **NEXT:** Fix `TODO 3C-carry` + run 3C.4/3C.5 live when browser quota resets, then 3D from `docs/qa-evidence/phase3/SPEC-GAP-3.md`.
