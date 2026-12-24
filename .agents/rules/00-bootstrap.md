---
trigger: always_on
description: "Load AGENTS.md first."
---
Read `AGENTS.md` at session start and follow its protocol.
Extra locks: design lock (Ironwood, ADR-001..016); agent never pushes; one commit per item; docs ASCII only; never touch stashes. Guard: never edit `docs/ARCHITECTURE-DECISIONS.md`, `config/settings_schema.json`, `layout/theme.liquid`, `assets/tokens.css`, `assets/base.css`, `assets/critical.css`, `snippets/css-variables.liquid`, `assets/dev--*`, `assets/component--*.js`, `assets/core--*.js`, `assets/component--accordion.css`, Phase 2 tests, or design direction.
