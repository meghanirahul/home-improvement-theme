# QA-SMOKE — Test Commands

Run against the local repo and dev store preview (`http://127.0.0.1:9292`, started by the owner with `shopify theme dev`). Never submit real forms or enter checkout against the store.

## 1. Static Checks & Unit Tests

```powershell
# All Node unit and contract tests
npm run test:node

# Shopify Theme Check (must report 0 offenses)
shopify theme check

# Targeted static checks
node --test tests/node/encoding.test.mjs
node --test tests/node/schema-lint.test.mjs
node --test tests/node/module-graph.test.mjs
node --test tests/node/contract-attrs.test.mjs
node --test tests/node/c04-unused-locales.test.mjs
node --test tests/node/c05-unused-settings.test.mjs
node --test tests/node/l01-no-hardcoded-text.test.mjs
node --test tests/node/l02-locales.test.mjs
```

## 2. End-to-End Suites (Playwright + axe-core)

```powershell
# Run all suites against http://127.0.0.1:9292
npm run test:e2e

# Run a single suite
node tests/e2e/run.mjs <suite-name>
```

Available suites (`tests/e2e/suites/`):

- `a01-axe` — Accessibility audit across templates
- `a02-keyboard` — Keyboard navigation and focus traps
- `a03-targets-semantics` — Tap targets and heading hierarchy
- `b01-dialogs` — Dialog open/close and opacity
- `b02-bom-cards` — BOM check and product cards
- `b03-facets` — Collection facet disclosure and counts
- `b05-sidebar` — Sticky desktop filter sidebar
- `b06-mobile-drawer` — Mobile filter drawer footer
- `b08-mobile-toolbar` — Sticky mobile toolbar
- `b09-qv-search-qa` — Quick view and predictive search
- `baseline` — Core template smoke sweep
- `e01-cart-edges` — Cart mutations and edge cases
- `e02-variants-edges` — Variant selection edge cases
- `e03-search-filters-edges` — Search and filter edge cases
- `e04-no-js` — Progressive enhancement with JS disabled
- `e05-content-extremes` — Long titles, missing media, empty states
- `e06-viewports` — Responsive viewport overflow sweep
- `l03-rtl` — Simulated RTL layout direction sweep
- `p03-budget` — CLS and asset budget checks
- `r15-structured-data` — JSON-LD structured data checks

## 3. Release Package Verification

```powershell
# Build dist/ironwood.zip on a clean copy and check for banned strings/BOMs
node scripts/package-theme.mjs
```

## 4. Owner Manual Checks (Live Dev Store)

- Home page content and Theme Editor preset round-trips
- Native review of `locales/hi.json` and `locales/ar.json` wording
- Subscriptions with the Shopify Subscriptions app
- Pickup availability dialog, gift card QR/copy, and checkout/payment flows
