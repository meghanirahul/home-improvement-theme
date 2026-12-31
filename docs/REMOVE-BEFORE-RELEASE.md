# REMOVE-BEFORE-RELEASE

Dev harness files (`dev-harness.liquid`, `page.ironwood-harness.json`, `dev--*`, `tests/node/dev-listener-logic.test.mjs`) and harness-only components (`component--toast`, `component--tabs`, `component--loading-indicator`) were removed in `BATCH-NEXT` C01-C02.

## Release Packaging Check

Run `node scripts/package-theme.mjs` to build `dist/ironwood.zip` from theme folders only. The packager checks for:

- `shopify://` URLs
- UTF-8 BOMs
- `REMOVE-BEFORE-RELEASE` or dev markers
- Dev-store handles (`ironwood-main`, test promos)

## Dev-Store-Only Config & Data

- `config/settings_data.json`, `sections/header-group.json`, and `sections/footer-group.json` in the working repo carry dev-store values and are NOT overwritten during development.
- The release packager resets `templates/index.json` (from `release/templates/`), sets the header menu to `main-menu` without test promos, and selects preset `Foundry` on the packaged COPY only.
- Seed data lives only in the dev store (`docs/qa-evidence/SEED-MANIFEST.md`).
