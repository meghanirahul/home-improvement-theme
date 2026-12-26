# IMPLEMENTATION STATUS

**Current Phase:** 3 - IN_PROGRESS (Phase 2 FUNCTIONALLY_VERIFIED)
**Last Updated:** 2026-12-26
**Last Commit:** Batch 3H (base `3764f4b`; `6eeb324`, `fdb2aaa`, `c64490b`, `a4eca3c`, `f900852`, `8575178`, `318bb06`, `2acd4cc`, `302dfad`, `b4e9675`, `14e86f2`, `74847d7` + 3H.7 docs)

> Batch history (Phases 0-2): `docs/archive/STATUS-HISTORY.md`.

## Status Ladder

`NOT_STARTED -> IN_PROGRESS -> CODE_WRITTEN -> INTEGRATED -> VISUALLY_VERIFIED -> FUNCTIONALLY_VERIFIED -> REGRESSION_VERIFIED (= DONE)` | `BLOCKED` | `UNVERIFIED(reason)`

## Phase Table

| Phase | Name | Status | Notes |
|---|---|---|---|
| 0 | Project Audit & Technical Research | CODE_WRITTEN | Batch A, B, 0 (ADR-011) |
| 1 | Core Architecture & Global Config | DONE | Tagged `phase1`; 0 offenses |
| 2 | JS Engine & Reusable Components | FUNCTIONALLY_VERIFIED (STALE) | Gate-9 PASS `4faf76e`; JS import lines changed in `74847d7`, re-run harness |
| 3 | Global Shell & Navigation | IN_PROGRESS | Layouts/promos/promo hover owner-verified in Theme Editor; 3H RTL/importmap CODE_WRITTEN |
| 4-12 | Commerce through Submission | NOT_STARTED | Customer stubs are PLACEHOLDER (Phase 7) |

## STATUS (Batch 3H, base `3764f4b`)
- `3H.0` (`6eeb324`): verification rule line (`00-bootstrap.md`) + `MERCHANT-UX.md` read-map entry; always-on 6048 B.
- `3H.1` (`fdb2aaa`/`c64490b`/`a4eca3c`): guardrails `module-graph`, `schema-lint` (KNOWN_DEBT=12, header=0), `css-logical` (KNOWN_DEBT=9, shell=0).
- `3H.2a-b` (`f900852`/`8575178`): logical RTL shell CSS (`--dir`/`--start`, valid `transform-origin`) + `normalizeArrowKey` (9/9 node).
- `3H.2c-d` (`318bb06`/`2acd4cc`): up to 5 level-3 links below cards; container query `75.5rem`, `100dvh` cap, auto-fit `12rem` cards.
- `3H.3` (`302dfad`): `docs/MERCHANT-UX.md` + header schema simplified (`mega_cards_per_row` dropped; `visible_if` accepted by theme-check).
- `3H.4-5` (`b4e9675`/`14e86f2`): preload configured heading weight; removed dead overridden typography in `section--footer.css:59`.
- `3H.6` (`74847d7`): diagnosed stale unversioned ES import (`core--ui-logic.js` missing `nextMegaPanel`); fixed via `<script type="importmap">` + `@ironwood/*`.
- Node: 185/185 pass (+12 over baseline 173). `shopify theme check`: 67 files, 0 offenses. No browser/visual claims in 3H.

## Open TODOs
- `Owner manual`: RTL combination checklist (layouts + promos + depth + arrows); re-run P2 harness after `74847d7`; verify preview/local mega menu fix.
- `Diagnosis`: preview/local error confirmed stale ES module (`core--ui-logic.js` missing `nextMegaPanel`); fixed by importmap (`74847d7`).
- `3G`: utility bar + condensed/sticky header + predictive search (RDM-013, PRD-008, ECM-012..014).
- `P7-contact`: contact template + `{% form 'contact' %}` section, verify on preview URL.
- `4.x`: `cart_type` inert (`config/settings_schema.json:483-490`); undefined legacy tokens (`component--{dialog,media,quantity-selector,toast}.css`).
- `H6-360`: HARNESS-BUG (`assets/dev--harness.js:383,422` vs `assets/component--drawer.css:56,84-85`).
- `KNOWN_DEBT`: `schema-lint`=12 (`custom-liquid`:2, `dev-harness`:10), `css-logical`=9 (`base`:1, `component--drawer`:8), shell=0.
- `Phase 10/12`: `M-ReducedMotion`, `M-Zoom`, `M-WpmGrowth`; bot-synced `header-group.json` + `settings_data.json` reset (`REMOVE-BEFORE-RELEASE.md`).
- **NEXT:** Owner verifies preview/local importmap + RTL combinations + P2 harness, then start `3G`.
