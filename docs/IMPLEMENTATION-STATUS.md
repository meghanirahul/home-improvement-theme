# IMPLEMENTATION STATUS

**Current Phase:** 3 - IN_PROGRESS (Phase 2 FUNCTIONALLY_VERIFIED)
**Last Updated:** 2026-12-26
**Last Commit:** Batch 3F (base `df386d5`; `f5c88bf`, `a5eb564`, `0a1773d`, `f62c57b`, `5ee4b8a` + 3F.7 docs)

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

## STATUS (Batch 3F, base `df386d5`)
- `3F.2` (`f5c88bf`): real heading weight (`font_modify: 'weight'`) + body bold + `'Arial Narrow'` fallback (woff2 verified; `theme.liquid:21` preloads unused `n4`).
- `3F.3` (`a5eb564`): defaults + presets Foundry/Workshop/Slate set to `barlow_condensed_n4` / `ibm_plex_sans_n4` (`current` untouched).
- `3F.4` (`0a1773d`): fluid type scale, h1-h2 lh 1.05 / h3-h6 lh 1.15, `tabular-nums`, footer label 12px/600/0.08em uppercase (`g-3f-{1440,360}-*.png`).
- `3F.4b` (`f62c57b`): section/block mega layout labels + inherit info (`locales/en.default.schema.json`, `sections/header.liquid`).
- `3F.5` (`5ee4b8a`): `mega-card.liquid` passes `widths`/`fit`/`class`; `shopify theme check` 67 files, 0 offenses (hypothesis confirmed).
- `3F.6`: Foundry type VISUALLY_VERIFIED (1440/360 + `/collections/all` price); cards/sidebar/hover/keyboard/1024/1280 VISUALLY_VERIFIED (agent; owner pending); promo-1/2 UNVERIFIED (no block in `header-group.json`); P2 harness `ALL 22 CHECKS PASS (1 SKIP)`.
- Node: 173/173 pass (baseline 173). `3E` A Foundry VISUALLY_VERIFIED (agent); B/C owner manual; 3.3/3.4/3.5 owner-verified.

## Open TODOs
- `3G`: utility bar + condensed/sticky header + predictive search (RDM-013, PRD-008, ECM-012..014).
- `P7-contact`: contact template + `{% form 'contact' %}` section, verify on preview URL.
- `4.x`: `cart_type` inert (`config/settings_schema.json:483-490`); undefined legacy tokens from `3D2.2c` (`component--{dialog,media,quantity-selector,toast}.css`).
- `theme.liquid:21`: preload `heading_font` instead of `settings.type_heading_font` (guarded; avoids unused `n4`).
- `Phase 10/12`: theme-check after 3F.5 = 67 files, 0 offenses (re-run P12); `M-ReducedMotion`, `M-Zoom`, `M-WpmGrowth`; `settings_data.json` reset (`REMOVE-BEFORE-RELEASE.md`).
- `H6-360`: HARNESS-BUG (`assets/dev--harness.js:383,422` vs `assets/component--drawer.css:56,84-85`).
- `Owner manual`: promo-1/2 with block in editor, layouts with real images, RTL sidebar and promo arrow, no-promo case, header 320 RTL, presets B/C typography.
- **NEXT:** Start `3G` (utility bar + condensed/sticky header + predictive search) or owner manual checks for promo/RTL/presets B-C.
