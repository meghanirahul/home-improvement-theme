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
  - `BATCH-DESIGN` (`939beba..fd2ab66`, code + node + theme check done; live E2E blocked on `theme dev`): D01 stacked buy form for recipient/selling plans; D02 global `[hidden]`; D03 subgrid `row-gap: 0` + item margins (24px phone / 32px desktop); D04 native `select` arrow; D05 mobile filter bottom sheet without duplicate sort; D06 menu drawer 48px backdrop, short placeholder (`en`/`hi`/`ar`), shared heading style; D07 cart single divider/surface, compact stepper, text Remove, unit price `qty>1`, sticky checkout bar; D08 sticky ATC off-screen above/below + tight breadcrumb top space; D09 aligned filter/footer headings; D10 equal search spacing + single count; D11 neutral `image` placeholder icon everywhere.
- **Active batch:** `docs/BATCH-DESIGN.md` (D01-D11 CODE_WRITTEN, awaiting `theme dev` for `?country=IN` E2E + D12/D13).
- **Notes:** Node `545/545` pass (0 fail; includes 11 new `batch-design.test.mjs` checks and updated `p4-b4.test.mjs` D08 contract). `shopify theme check`: 160 files, 0 offenses. `http://127.0.0.1:9292` is offline, so live E2E and D12-D13 are UNVERIFIED.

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
Owner starts/restarts `shopify theme dev` on `http://127.0.0.1:9292` so D01-D11 can be live-verified at 390/1440 (`?country=IN`), D12 can re-run `s02-option-matrix`, `foundation-e02-editor`, and `s01-shopper-journeys`, and D13 can build Review Pack 2 (<=16 JPGs). Never push without explicit owner instruction.
