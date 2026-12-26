---
trigger: always_on
description: "Task-to-file read map and skip list to minimize context."
---
# Read Map

Never scan the whole repo; open only what the item names; use Select-String on a path, not directory reads.

## DO NOT OPEN (unless the item names the file)
- Dev-only (~120 KB): `assets/dev--*.js`, `assets/dev--*.css`, `sections/dev-harness.liquid`, `templates/page.ironwood-harness.json`
- Archives/binaries: `docs/archive/**`, `docs/source/**`, `docs/qa-evidence/**/*.png`
- Prior specs: `docs/BATCH-*-SPEC.md` except current batch
- Config/locales: `config/settings_data.json`, `locales/*.json` (Select-String one key instead)

## TASK -> READ
- Header/nav/footer: `sections/<name>.liquid`, `assets/section--<name>.css`, its block in `docs/WEB-COMPONENTS.md`
- Component: `assets/component--<name>.{js,css}`, its block in `docs/WEB-COMPONENTS.md`
- `main-*` page: `sections/main-<name>.liquid`, `templates/<name>.json`
- Tokens/global styles: `assets/tokens.css`, `assets/base.css`, `assets/critical.css`, `snippets/css-variables.liquid`
- Requirements: `docs/specs/SPEC-MAP.md` -> routed spec only
- Status: `docs/IMPLEMENTATION-STATUS.md`
- Tests: run once per batch; never open unless named
- any visual/CSS item -> docs/DESIGN-BRIEF.md (read once)
- any schema/settings item -> docs/MERCHANT-UX.md (read once)
