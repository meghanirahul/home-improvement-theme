# IMPLEMENTATION STATUS

**Current Phase:** 3 - IN_PROGRESS (Batch 3J committed; pending owner close checks)
**Last Updated:** 2026-12-27
**Last Commit:** Batch 3J (base `5345865`; `0f65f1e`..`51af4c6` + 3J.8 docs)

> Batch history (Phases 0-2): `docs/archive/STATUS-HISTORY.md`.

## Status Ladder

`NOT_STARTED -> IN_PROGRESS -> CODE_WRITTEN -> INTEGRATED -> VISUALLY_VERIFIED -> FUNCTIONALLY_VERIFIED -> REGRESSION_VERIFIED (= DONE)` | `BLOCKED` | `UNVERIFIED(reason)`

## Phase Table

| Phase | Name | Status | Notes |
|---|---|---|---|
| 0 | Project Audit & Technical Research | CODE_WRITTEN | Batch A, B, 0 (ADR-011) |
| 1 | Core Architecture & Global Config | DONE | Tagged `phase1`; 0 offenses |
| 2 | JS Engine & Reusable Components | FUNCTIONALLY_VERIFIED | Harness 1920 owner-verified: 22 pass, 1 skip |
| 3 | Global Shell & Navigation | IN_PROGRESS | 3J committed; owner close checks pending |
| 4-12 | Commerce through Submission | NOT_STARTED | Phase 4 planned in `docs/BATCH-4-PLAN.md` |

## STATUS (Batch 3J, base `5345865`; 202/202 node, theme-check 70/1 warn)
- `3J.1` (`0f65f1e`): `text-direction.liquid` + `<html dir>`, `rtl-direction` 1/1 (UNVERIFIED).
- `3J.2` (`f74c5f7`): 12 sections `shopify-section-` -> `section.id-root`, `liquid-ids` 2/2.
- `3J.3` (`79a3220`): `nextOptionIndex` in `core--ui-logic.js`, `ui-logic-3j` 10/10.
- `3J.4` (`1ad49fa`,`08f5bde`,`1776826`): one-step `<ironwood-localization>` + CSS + contract + tests 4/4 (UNVERIFIED).
- `3J.5` (`ad51e92`): announcement `show_localization`, utility/footer context+placement (UNVERIFIED).
- `3J.6` (`3b70e36`): `10-phased-roadmap.md:94` lists ECM-012..014 in Phase 5.
- `3J.7` (`6227b29`,`51af4c6`): `mega-child.liquid` (<=3 thumbs + View all) + hairline CSS (UNVERIFIED).
- **Phase 3 close checklist (owner):**
  1. `3J.1`: RTL from locale (Saudi Arabia + Arabic sets `<html dir="rtl">`).
  2. `3J.2`: console duplicate IDs = `[]`.
  3. `3J.4/3J.5`: selectors in footer, utility bar, announcement bar (mouse, keys, no Update, footer opens up).
  4. `3J.7`: mega card child rows in LTR and RTL.
  5. Harness at 1920 = "ALL 22 CHECKS PASS (1 SKIP)".

## Open TODOs
- Tag `phase3` after owner verification (local `phase-3` at HEAD~3 is wrong; delete it).
- `css-layout` debt: `section--footer.css:48` (1).
- `dev--harness.js:38-39`: relative imports (fix at next harness edit).
- Locale files for storefront strings in `ar`/`hi` (Phase 9).
- `P7-contact`: contact template + `{% form 'contact' %}` section, verify on preview URL.
- `cart_type`: inert (`config/settings_schema.json:531-539`); wire in Phase 4 (`4B`).
- `H6-360`: HARNESS-BUG (`dev--harness.js:383,422` vs `component--drawer.css:56,84-85`).
- `KNOWN_DEBT`: `encoding`=0, `module-graph`=2, `schema-lint`=12, `css-logical`=9, `css-layout`=1.
- **NEXT:** Owner runs Phase 3 close checklist, deletes wrong local `phase-3`, then start Batch `4A.1`.
