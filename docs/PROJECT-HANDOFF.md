# Ironwood Theme - Project Handoff

> Shared memory for any new planning chat. Keep <= 6 KB, ASCII only, and update at the end of every batch.

## 1. Roles
- **Planner (chat):** Theme architect and owner's advisor. Plans batches, sets acceptance criteria, reviews reports and evidence, makes product/compliance calls.
- **Builder (agent):** Implements one item per commit inside the owner-authorised scope, runs checks, pastes raw evidence, updates status and this handoff, never pushes or prints secrets.

## 2. Reply Habits
- Short, factual replies (batch final report <= 10 lines).
- Audit the previous report/state first (git status, log, diff, test baseline) before claiming anything.
- Evidence before claims: paste counts/outputs; never fabricate Lighthouse, browser, or test results.
- End every reply with **Done** and **Next**.

## 3. Rules & Guarded Files
- **Always protected (unless owner's batch Section 0 explicitly overrides):**
  `docs/ARCHITECTURE-DECISIONS.md`, `config/settings_schema.json`, `layout/theme.liquid`,
  `assets/tokens.css`, `assets/base.css`, `assets/critical.css`, `snippets/css-variables.liquid`,
  `assets/component--*.js`, `assets/core--*.js`, `assets/component--accordion.css`, design direction.
- **Never touch:** `config/settings_data.json`, `sections/header-group.json`,
  `sections/footer-group.json`, `templates/index.json`.
- **Locks:** Design lock Ironwood (`ADR-001..021`). One commit per item. Never push, pull, force-push,
  touch stashes, or print/store `STORE_PASSWORD`. Docs ASCII only.
- **Browser & Lighthouse:** Headless terminal E2E (`npm run test:e2e`) is allowed every batch; the IDE
  browser stays off unless the batch prompt says `BROWSER`. Run Lighthouse **only when the owner asks**.

## 4. Store & Theme Targets
- Dev store: `theme-dev-frptbhox` (`*.myshopify.com`).
- GitHub-synced preview theme ID: `182271410369` (use for real Lighthouse when requested, never dev proxy).
- Local preview proxy: `http://127.0.0.1:9292` (started by owner via `shopify theme dev`).
- Single launch preset: `Ironwood` (Workshop/Slate remain in repo, excluded from release zip).

## 5. Current State
- **Repo:** Original Shopify OS 2.0 theme (not Dawn/Horizon). Branch `main`, never pushed by agent.
- **Completed batches:**
  - `BATCH-MEGA` & `BATCH-NEXT` (base `c76ce5d`): core engine, shells, facets, search, I01-I04, H01-H11, R01-R20, a11y, perf, i18n (`en`/`hi`/`ar`), E01-E06.
  - `BATCH-GALLERY` (`7d198f5`..`85521c4`): Embla 8.6.0 + PhotoSwipe 5.4.4 MIT vendor, gallery layouts/zoom/lazy load, picker styles, card swatches, D01-D05 polish.
  - `BATCH-MOBILE` (`9c84586`..`daece90`): vendor `-text`, phone tokens/touch/safe-area, 56px header, bottom sheets, search/cards/collection/gallery/PDP/sticky ATC/cart/footer/banner, phone slideshow.
  - `BATCH-LAUNCH` (`66534f2`..`8af9010`): phone account, no title clamp, footer sync, model-viewer CSS, compliance (`PASS=25, FAIL=0, OWNER=4`), HTML/wording/contrast/fonts, security, JS failure-mode, release pack.
  - `BATCH-SECTIONS` (`c03640b`..`59ceee0`): matrix (`PASS=592, FAIL=0, NA=54`), shared contract, `responsive-image`, Project Guide, N01-N08 sections, Q01 sheets, Q02 BLOCKED (dev proxy 51/55; desktop 94/91; A11y 100), Q03 docs/zip.
  - `BATCH-FOUNDATION` (complete from `59ceee0`): F01-F04 rules/handoff/status/`REQUIREMENTS-STATUS.md` (`BUILT=241, PARTIAL=9, MISSING=0, NOT ALLOWED=3`); L01 `scripts/lighthouse.mjs`; E01-E03 editor events/E2E/static; C01-C02 7 color schemes/overrides/contrast; G01 cart drawer/recently-viewed/banner; V01 7-viewport sheets (`overflows=0`, 4 fixes).
- **Active batch:** None (`docs/BATCH-FOUNDATION.md` done).
- **Notes:** Node `528/529` (1 CRLF Windows mismatch on `vendor--embla-carousel.js`; HEAD blobs match SHA-256). Matrix `PASS=483, FAIL=0, NA=55` (`qa-22..29, 31, 33` fell back on `theme dev` during burst sync).

## 6. Open Items
- Owner-only Theme Store items (`COMPLIANCE.md` OWNER=4): replace placeholder `theme_documentation_url` and `theme_support_url` in `config/settings_schema.json`, live demo store setup, native review of `hi.json`/`ar.json`, Theme Store review call on `coverage_calculator` (app-like risk).
- On-demand real-preview Lighthouse via `scripts/lighthouse.mjs` against synced theme `182271410369` (preview bar off, env `STORE_PASSWORD`). Minimum average: Performance 60, Accessibility 90 (internal targets 80, 95).
- Real iPhone/Android/pickup/gift-card/checkout manual verification.
- Optional: restart `theme dev` and re-run `s02-option-matrix` to verify the 10 QA templates (`qa-22..29, 31, 33`) that fell back during burst sync.

## 7. How to Verify
- `npm run test:node` (pure logic + static contracts; expect 520 baseline).
- `shopify theme check` (expect 0 offenses).
- `npm run test:e2e` (against `http://127.0.0.1:9292`, headless Chromium/Edge; do not submit real forms/checkout).
- Evidence files: `docs/IMPLEMENTATION-STATUS.md`, `docs/qa-evidence/VERIFICATION-LEDGER.md`, `docs/qa-evidence/OPTION-MATRIX.md`, `docs/qa-evidence/COMPLIANCE.md`, `docs/qa-evidence/LIGHTHOUSE.md`, `docs/qa-evidence/SECURITY.md`.

## 8. Next Step
Owner reviews `docs/qa-evidence/V01-DESIGN-REVIEW.md`, `docs/qa-evidence/REQUIREMENTS-STATUS.md`, and optionally runs on-demand Lighthouse against theme `182271410369`. Never push without explicit owner instruction.
