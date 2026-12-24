# IMPLEMENTATION STATUS

**Current Phase:** 3 - IN_PROGRESS (Phase 2 FUNCTIONALLY_VERIFIED)
**Last Updated:** 2026-12-24
**Last Commit:** Batch CC (base `5f57fe8`; rules `6eac5da`; CC.1 `6bf1f6c`; CC.2 `1e57ace`)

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

**Batch CC (base `5f57fe8`) - COMPLETE (owner manual pending for RTL drawer, 3C.4, 3C.5).**
- CC.0c (`6eac5da`): restored dropped rules in `.agents/rules/00-bootstrap.md` (always-on 5080 -> 5548 B <= 6437 B).
- CC.1 (`6bf1f6c`), CC.2 (`1e57ace`), CC.3 (360x800 LTR `#mobile-nav-drawer`): VISUALLY_VERIFIED (agent shot `docs/qa-evidence/phase3/g-cc-drawer-360-ltr.png`, owner pending).

**Previous: Batch TD (`bf94f62`, archived Phase 2) & 3C (`f549935`: `72a783e`, `5402d19`, `6d9b859`).**
- 3C.4 footer defaults/newsletter (`6d9b859`) & 3C.5 mega menu/overflow: owner manual.

## Open TODOs

- `TODO 3C-carry`: DONE (CC.1 `6bf1f6c` transparent bg + open flex; CC.2 `1e57ace` single chevron; 360x800 LTR verified, RTL owner manual).
- `TODO H6-360`: HARNESS-BUG (`assets/dev--harness.js:383,422` vs `assets/component--drawer.css:56,84-85`: panel `min(384px,360px)=360px`, so LTR `0..360` fails `left>=179` & RTL `0..360` fails `right<=181`); waits for next unavoidable `dev--harness.js` edit.
- `TODO 4.x`: `cart_type` setting (`config/settings_schema.json:483-490`, default `"drawer"`) unread until Phase 4.
- `12a`: `H10` prints `type:?` cosmetic; waits for next unavoidable `assets/dev--harness.js` edit.
- `Phase 10`: 3B final 4 `UnusedDocParam`; 3C final 0 offenses with `snippets/responsive-image.liquid` unchanged => flaky/ENV; re-run at Phase 12. Also `M-ReducedMotion`, `M-Zoom`, `M-WpmGrowth`.
- **NEXT:** Owner manual checks (RTL drawer, 3C.4 newsletter, 3C.5 mega menu), then 3D from `docs/qa-evidence/phase3/SPEC-GAP-3.md`.
