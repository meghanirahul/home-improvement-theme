# DOCS-MANIFEST — Deferred Documentation Files

**Purpose:** Lists all documentation files named across S1–S5 that are NOT written now. Each is created in the phase that implements the thing it documents. Do not write these files ahead of their phase.

---

| File | Description | Owning Phase |
|---|---|---|
| `README.md` | Theme overview, installation, quick-start | Phase 12 |
| `docs/ARCHITECTURE.md` | Overall theme architecture narrative | Phase 1 |
| `docs/DESIGN-SYSTEM.md` | Design system overview, colour schemes, token reference | Phase 1 |
| `docs/DESIGN-TOKENS.md` | Complete CSS custom property catalogue | Phase 1 |
| `docs/GLOBAL-SETTINGS.md` | settings_schema.json reference | Phase 1 |
| `docs/CSS-ARCHITECTURE.md` | CSS file structure, BEM conventions, specificity rules | Phase 1 |
| `docs/JAVASCRIPT-ARCHITECTURE.md` | JS module structure, component lifecycle, event conventions | Phase 2 |
| `docs/WEB-COMPONENTS.md` | Web Component catalogue with contracts and usage | Phase 2 |
| `docs/LOCALISATION.md` | Locale key structure, pluralisation, schema translation | Phase 1 |
| `docs/ANIMATION-SYSTEM.md` | Motion tokens, GSAP policy, reduced-motion implementation | Phase 8 |
| `docs/METAFIELDS.md` | Recommended metafield/metaobject definitions for H&I | Phase 6 |
| `docs/DESIGN-EXPERIENCE.md` | UX/UI philosophy and design decisions | Phase 7 |
| `docs/SHOPIFY-API-ARCHITECTURE.md` | API integration layer: endpoints, payloads, response shapes | Phase 4 |
| `docs/REQUEST-LIFECYCLE.md` | AbortController, sequencing, cancellation, error handling | Phase 2 |
| `docs/STATE-MANAGEMENT.md` | State ownership, shared state patterns, race condition guards | Phase 2 |
| `docs/STORAGE-STRATEGY.md` | localStorage/sessionStorage/in-memory strategy and schemas | Phase 2 |
| `docs/PRODUCT-DISCOVERY.md` | Search, filtering, sorting, recommendations implementation | Phase 5 |
| `docs/INTERACTION-SYSTEM.md` | Cart drawer, quick view, quick shop, filter drawer patterns | Phase 4–5 |
| `docs/API-ERROR-HANDLING.md` | Error handling reference, user messages, dev diagnostics | Phase 2 |
| `docs/THEME-EDITOR-GUIDE.md` | Merchant guide to Theme Editor sections, blocks, global settings | Phase 9 |
| `docs/SHOPIFY-REVIEW-CHECKLIST.md` | Theme Store compliance checklist (actionable) | Phase 12 |
| `docs/DEMO-STORE-SETUP.md` | Collections, products, metafields, nav, image requirements | Phase 7 |
| `docs/TEST-REPORT.md` | QA test results: Theme Check, Lighthouse, a11y, browser testing | Phase 11 |
| `CHANGELOG.md` | Semantic versioned release history | Phase 12 |

- `docs/archive/` — Archived Phase 2 specs, superseded gate attempts, and status/ledger history (do not read unless asked).
- `docs/PALETTES.md` — Palette presets (Foundry/Workshop/Slate), role table, copper rules, and contrast test gate (Batch 3E).
- `.agents/rules/read-map.md` — Always-on task-to-file read map and skip list.
