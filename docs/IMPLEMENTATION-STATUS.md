# IMPLEMENTATION STATUS

**Current Phase:** 3 - IN_PROGRESS (closing pending owner checks; Phase 2 harness 1920 re-run owner-verified)
**Last Updated:** 2026-12-27
**Last Commit:** Batch 3I (base `37e15ff`; `3cd8e20`, `64a5059`, `ecb47c8`, `e26b1a4` + 3I.5 docs)

> Batch history (Phases 0-2): `docs/archive/STATUS-HISTORY.md`.

## Status Ladder

`NOT_STARTED -> IN_PROGRESS -> CODE_WRITTEN -> INTEGRATED -> VISUALLY_VERIFIED -> FUNCTIONALLY_VERIFIED -> REGRESSION_VERIFIED (= DONE)` | `BLOCKED` | `UNVERIFIED(reason)`

## Phase Table

| Phase | Name | Status | Notes |
|---|---|---|---|
| 0 | Project Audit & Technical Research | CODE_WRITTEN | Batch A, B, 0 (ADR-011) |
| 1 | Core Architecture & Global Config | DONE | Tagged `phase1`; 0 offenses |
| 2 | JS Engine & Reusable Components | FUNCTIONALLY_VERIFIED | Harness 1920 owner-verified: 22 pass, 1 skip |
| 3 | Global Shell & Navigation | IN_PROGRESS | 3I committed; owner close checks pending |
| 4-12 | Commerce through Submission | NOT_STARTED | Phase 4 planned in `docs/BATCH-4-PLAN.md` |

## STATUS (Batch 3I, base `37e15ff`; 188/188 node, theme-check 68/0)
- `3I.1` (`3cd8e20`): cards `auto-fill minmax(12rem,16rem)`, 1 promo `minmax(14rem,20rem)`, 2 promos `16rem` >=75.5rem, `widths:320,480,640` (UNVERIFIED).
- `3I.2` (`64a5059`): `css-layout.test.mjs` 1/1 (17 CSS, mega-menu=0, KNOWN_DEBT=1 `section--footer.css`).
- `3I.3` (`ecb47c8`): `localization-form.liquid` `id_prefix`, `utility-bar` `'Utility'`, `liquid-ids.test.mjs` 1/1 (UNVERIFIED).
- `3I.4` (`e26b1a4`): `10-phased-roadmap.md:16,70,72` updated (ECM-012..014 -> Phase 5).
- Owner-verified (manual): incognito preview mega menu OK; harness 1920 = ALL 22 CHECKS PASS (1 SKIP); console clean (home/coll/prod).
- **Phase 3 close checklist (owner):** (1) 3I.1 sizing (1 vs 4 cards, sidebar, 0/1/2 promos at 1200/1207/1280/1440); (2) utility bar (Light/Dark, links, selectors, RTL Arabic); (3) duplicate-ID check (utility + footer); (4) RTL combinations.

## Open TODOs
- `dev--harness.js:38-39`: relative imports (fix at next harness edit).
- `KNOWN_DEBT`: `encoding`=0, `module-graph`=2 (`dev--harness.js:38,39`), `schema-lint`=12 (`custom-liquid`:2, `dev-harness`:10), `css-logical`=9 (`base`:1, `component--drawer`:8), `css-layout`=1 (`section--footer.css`:1).
- `P7-contact`: contact template + `{% form 'contact' %}` section, verify on preview URL.
- `cart_type`: inert (`config/settings_schema.json:531-539`); wire in Phase 4 (`4B`).
- `H6-360`: HARNESS-BUG (`assets/dev--harness.js:383,422` vs `assets/component--drawer.css:56,84-85`).
- `Transparent header`: deferred to Phase 7.
- `Predictive search`: ECM-012..014 -> Phase 5 (`10-phased-roadmap.md:94` pending owner approval; `SPEC-MAP`/`COVERAGE-MAP` have no phase column).
- `Phase 10/12`: `M-ReducedMotion`, `M-Zoom`, `M-WpmGrowth`; bot-synced `header-group.json` + `settings_data.json` reset (`REMOVE-BEFORE-RELEASE.md`).
- **NEXT:** Owner runs Phase 3 close checklist, picks Batch 4 decisions, then start Batch `4A.1`.
