# REMOVE-BEFORE-RELEASE

Files in this list must be removed before Theme Store submission (Phase 12 gate).

Each file begins with the comment `/* REMOVE-BEFORE-RELEASE */` or `{%- comment -%}REMOVE-BEFORE-RELEASE{%- endcomment -%}`.

## Dev-only files (Batch 2d)

| File | Purpose | Added |
|------|---------|-------|
| `templates/page.ironwood-harness.json` | Dev-only page template for harness | Batch 2d |
| `sections/dev-harness.liquid`          | Dev-only harness section            | Batch 2d |
| `assets/dev--harness.js`               | Automated harness checks            | Batch 2d |
| `assets/dev--harness.css`              | Harness-only styles                 | Batch 2d |
| `assets/dev--instrument.js`           | Listener-leak proxy (classic script) | Batch 2e |
| `assets/dev--listener-logic.js`       | Pure stack parser and origin classifier (ES module) | Batch 2k.2 |
| `tests/node/dev-listener-logic.test.mjs` | Node unit tests for `dev--listener-logic.js` | Batch 2k.2 |

## Phase 12 Gate Row

Add to Phase 12 gate checklist:

```
- [ ] Run: Get-ChildItem r:\home-improvement-theme\assets,r:\home-improvement-theme\sections,r:\home-improvement-theme\templates | Where-Object { Select-String -Path $_.FullName -Pattern "REMOVE-BEFORE-RELEASE" -Quiet } | Select-Object FullName
      → Must return 0 results.
```

## Removal Commands (Phase 12)

```powershell
Remove-Item "r:\home-improvement-theme\templates\page.ironwood-harness.json"
Remove-Item "r:\home-improvement-theme\sections\dev-harness.liquid"
Remove-Item "r:\home-improvement-theme\assets\dev--harness.js"
Remove-Item "r:\home-improvement-theme\assets\dev--harness.css"
Remove-Item "r:\home-improvement-theme\assets\dev--instrument.js"
Remove-Item "r:\home-improvement-theme\assets\dev--listener-logic.js"
Remove-Item "r:\home-improvement-theme\tests\node\dev-listener-logic.test.mjs"
```

## Dev-Store-Only Config & Data

- `sections/header-group.json`: menu `"ironwood-main"` (commit `0ca828a`, dev-store-only handle) must revert to `"main-menu"`.
- `config/settings_data.json`: written by the Shopify GitHub bot (leading comment header + expanded `current`; commit `4dbb672`). At Phase 12 reset `current` to `"Foundry"` and remove store-specific values.
- Server-side editor JSON (header-group promo block `"Table Cover"`) is not in git: decide in Phase 7 demo preset.
- Seed data lives only in the dev store (`docs/qa-evidence/SEED-MANIFEST.md`); nothing to ship in the theme package.
