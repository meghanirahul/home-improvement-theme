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
  - `BATCH-GALLERY` (`7d198f5`..`85521c4`): Embla 8.6.0 + PhotoSwipe 5.4.4 (MIT, vendored), gallery layouts/zoom/lazy loading, variant picker styles, card swatches, buy/toolbar/banner/spacing polish.
  - `BATCH-MOBILE` (`9c84586`..`daece90`): `.gitattributes -text` for vendor assets, phone tokens/type/touch/safe-area, 56px header, bottom sheets, search sheet, mobile cards/collection/gallery/PDP/sticky ATC/cart/footer/banner, phone slideshow.
  - `BATCH-LAUNCH` (`66534f2`..`8af9010`): phone account icon restored, no product title clamping, footer accordion resize sync, protocol-relative model-viewer CSS, compliance audit (`PASS=25, FAIL=0, OWNER=4`), HTML validate, wording/contrast/fonts, security audit, JS failure-mode E2E, release pack (`docs/site/`, `docs/DEMO-STORE.md`, `docs/LISTING-DRAFT.md`, `docs/UNIQUENESS.md`).
  - `BATCH-SECTIONS` (`c03640b`..`59ceee0`): option matrix tooling (`PASS=592, FAIL=0, NA=54`), shared spacing/color/width/heading contract, `responsive-image` upgrade, Project Guide + `article.project-guide` + Project Cards, Before/After, Quick Order List, Product Tabs, Promo Tiles, Image Gallery, Scrolling Text, Icon Features, Map, PDP popup guide & ask-question blocks, Back to top. `Q02` BLOCKED on dev-proxy mobile overhead (51/55; desktop 94/91; A11y 100).
- **Active batch:** `docs/BATCH-FOUNDATION.md` (started from `59ceee0`; F01 committed at `71b85a1`).
- **Known baseline note:** `tests/node/gallery-g01-vendor.test.mjs` reports 1 failure (519/520) on Windows working tree because `assets/vendor--embla-carousel.js` has CRLF on disk while HEAD index (`i/lf`) matches pinned SHA-256 `07a80a91...`. All 4 HEAD vendor blobs match pinned checksums.

## 6. Open Items
- Finish `docs/BATCH-FOUNDATION.md` (F02-F04, L01, E01-E03, C01-C02, G01, V01).
- Owner-only Theme Store items (`COMPLIANCE.md` OWNER=4): replace placeholder `theme_documentation_url` and `theme_support_url` in `config/settings_schema.json`, live demo store setup, native review of `hi.json`/`ar.json`, Theme Store review call on `coverage_calculator` (app-like risk).
- On-demand real-preview Lighthouse against synced theme `182271410369` (preview bar off, env `STORE_PASSWORD`). Minimum average: Performance 60, Accessibility 90 (internal targets 80, 95).
- Real iPhone/Android/pickup/gift-card/checkout manual verification.

## 7. How to Verify
- `npm run test:node` (pure logic + static contracts; expect 520 baseline).
- `shopify theme check` (expect 0 offenses).
- `npm run test:e2e` (against `http://127.0.0.1:9292`, headless Chromium/Edge; do not submit real forms/checkout).
- Evidence files: `docs/IMPLEMENTATION-STATUS.md`, `docs/qa-evidence/VERIFICATION-LEDGER.md`, `docs/qa-evidence/OPTION-MATRIX.md`, `docs/qa-evidence/COMPLIANCE.md`, `docs/qa-evidence/LIGHTHOUSE.md`, `docs/qa-evidence/SECURITY.md`.

## 8. Next Step
Complete `docs/BATCH-FOUNDATION.md` starting at the first unchecked item (F03 after committing F02).
