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
  - `BATCH-MEGA`/`NEXT` (`c76ce5d`): core engine, shells, facets, search, I01-I04, H01-H11, R01-R20, a11y, perf, i18n, E01-E06.
  - `BATCH-GALLERY` (`7d198f5..85521c4`): Embla 8.6.0 + PhotoSwipe 5.4.4 MIT, gallery/zoom, pickers, swatches, polish.
  - `BATCH-MOBILE` (`9c84586..daece90`): phone tokens/touch/safe-area, 56px header, sheets, cards, gallery, PDP, cart, footer.
  - `BATCH-LAUNCH` (`66534f2..8af9010`): compliance (`25/0/4`), HTML/contrast/fonts, security, JS failure-mode, zip.
  - `BATCH-SECTIONS` (`c03640b..59ceee0`): matrix (`592/0/54`), contract, `responsive-image`, Guide, N01-N08, Q01-Q03.
  - `BATCH-FOUNDATION` (`59ceee0..91837c7`): F01-F04 (`241/9/0/3`), L01, E01-E03, C01-C02, G01, V01 (`overflows=0`).
  - `BATCH-VERIFY` (`91837c7+`): L02-L04 pinned `lighthouse@13.9.1` (`execPath`, `shell:false`, cookie headers, URL/theme checks, defaults/`--quick`/timing); M02 fallback=FAIL (`483/200/55`); A01 40-req audit (footer CLS `1.0042->0.0009`, `p03-budget` fix, `E02` views, `SHP-022` `PARTIAL`); S01 journeys (`23/4`); D01 12-JPG pack.
- **Active batch:** None (`docs/BATCH-VERIFY.md` done).
- **Notes:** Node `533/534` (1 pre-existing Windows CRLF checkout mismatch on `assets/vendor--photoswipe-lightbox.js`; HEAD blob matches SHA-256). `shopify theme check` 0 offenses. `REQUIREMENTS-STATUS.md`: `BUILT=240, PARTIAL=10, MISSING=0, NOT ALLOWED=3`. Matrix `PASS=483, FAIL=200, NA=55` (all 200 FAILs are the 10 unsynced `theme dev` templates: `qa-22..29, 31, 33`). `p03-budget`: 5/5 pass (`CLS <= 0.001`).

## 6. Open Items
- Restart `shopify theme dev` (owner) so `qa-22..29, 31, 33` sync instead of falling back to default `page.json`, then re-run `s02-option-matrix`, `foundation-e02-editor` (`shop-the-room` on `qa-31`), and `s01-shopper-journeys` (`qa-24` project guide, `qa-27` quick order list).
- Dev-store test data: 38/39 products are sold out (only `a-little-joy-gift-card` is in stock); `brass-tone-leaf-decorative-tray` has selling plans (sold out); `/blogs/news` has 0 published articles.
- Owner-only Theme Store items (`COMPLIANCE.md` OWNER=4): replace placeholder `theme_documentation_url` and `theme_support_url` in `config/settings_schema.json`, live demo store setup, native review of `hi.json`/`ar.json`, Theme Store review call on `coverage_calculator` (app-like risk).
- On-demand real-preview Lighthouse via `scripts/lighthouse.mjs --quick` (or full) against synced theme `182271410369` (env `STORE_PASSWORD`).
- Real iPhone/Android/pickup/gift-card/checkout manual verification.

## 7. How to Verify
- `npm run test:node` (pure logic + static contracts; `533/534` baseline on Windows CRLF checkout).
- `shopify theme check` (expect 0 offenses).
- `npm run test:e2e` (against `http://127.0.0.1:9292`, headless Chromium/Edge; do not enter checkout).
- Evidence files: `docs/IMPLEMENTATION-STATUS.md`, `docs/qa-evidence/A01-AUDIT-CLAIMS.md`, `docs/qa-evidence/OPTION-MATRIX.md`, `docs/qa-evidence/REQUIREMENTS-STATUS.md`, `docs/qa-evidence/COMPLIANCE.md`, `docs/qa-evidence/LIGHTHOUSE.md`, `docs/qa-evidence/SECURITY.md`.

## 8. Next Step
Owner uploads the 12 JPGs in `tests/e2e/shots/review-pack/` to the planning chat, restarts `shopify theme dev` to clear the 10 template-fallback failures (`qa-22..29, 31, 33`), and optionally runs `scripts/lighthouse.mjs` on theme `182271410369`. Never push without explicit owner instruction.
