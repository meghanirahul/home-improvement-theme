# QA-SMOKE â€” Regression Checklist

**Purpose:** Critical flows re-verified every batch. Grows as phases complete.

---

## Template â€” Initial (Phase 0 Baseline)

Each completed phase adds its flows to this list.

### Meta Checks (Every Batch)
- [ ] `theme-check` runs with no errors (warnings documented)
- [ ] All Liquid files valid syntax
- [ ] All JSON files valid (templates, sections, config)
- [ ] No JS syntax errors in `assets/*.js`
- [ ] No browser console errors (when dev server available)
- [ ] Commit message follows `phaseN/batch: summary` convention

---

## Phase 1 Flows — VISUALLY_VERIFIED (manual, 2026-11-08)

Evidence: `docs/qa-evidence/phase1/gate-before.png` and `gate-after.png` (Theme Editor manual round-trip; typography heading + page background colour changed and preview updated).

- [x] Changing global colour setting updates CSS tokens site-wide — **VERIFIED** (manual Theme Editor)
- [x] Changing global font setting updates typography site-wide — **VERIFIED** (manual Theme Editor)
- [ ] Changing layout width setting updates responsive layout — UNVERIFIED(no-browser-tool this session; defer Phase 2 visual QA)
- [x] CSS variables present in rendered HTML at `:root` — **VERIFIED** (css-variables.liquid inline style confirmed by preview update)
- [x] Theme Editor global panel loads without error — **VERIFIED** (manual)


---

## Phase 2 Flows (add when Phase 2 complete)
- [ ] Web Components init without duplicate listeners
- [ ] Web Components clean up correctly on section unload
- [ ] `shopify:section:load` event handled without JS error
- [ ] AbortController cancels stale search requests
- [ ] localStorage namespace: `theme:{shop}:{locale}:{feature}:v1` pattern used

---

## Phase 3 Flows (add when Phase 3 complete)
- [ ] Header renders on all required viewport sizes (360pxâ€“1920px)
- [ ] Mobile navigation drawer opens/closes correctly
- [ ] Mega menu opens/closes on desktop without JS error
- [ ] Predictive search returns results from Shopify API
- [ ] Country/language selector changes locale
- [ ] Sticky header works on scroll
- [ ] Footer renders with all required elements

---

## Phase 4 Flows (add when Phase 4 complete)
- [ ] Product page: variant selection updates price
- [ ] Product page: ATC sends correct variant ID to `/cart/add.js`
- [ ] Cart drawer opens after ATC with correct item
- [ ] Cart item quantity update syncs with `/cart/change.js`
- [ ] Cart item removal sends correct request
- [ ] Cart drawer shows correct subtotal (from Shopify, not stale client data)
- [ ] Accelerated checkout buttons visible on product and cart pages
- [ ] Selling plan selection updates price and sends correct payload

---

## Phase 5 Flows (add when Phase 5 complete)
- [ ] Collection page renders product grid with real products
- [ ] Filter activates via URL (?filter.p.availability=1) and Section Rendering API
- [ ] Sorting changes product order via Section Rendering API
- [ ] Active filter chips display and can be cleared
- [ ] Empty collection state renders correctly
- [ ] Quick add triggers ATC without page reload

---

## Phase 6â€“12 Flows
*(Appended after each phase completes)*

---

## Critical Non-Negotiables (All Phases)
- [ ] No fake cart data, fake prices, or fake availability
- [ ] No fake product reviews, fake scarcity, fake stock counts
- [ ] No hard-coded store-specific handles, IDs, or currencies
- [ ] No external CDN script loads (all assets from Shopify CDN)
- [ ] Reduced-motion preference respected (CSS `prefers-reduced-motion` and global toggle)
- [ ] All customer-facing strings use `{{ 'key' | t }}` locale keys
- [ ] `customElements.define()` always guarded with `customElements.get()` check
- [ ] No Admin API keys or private credentials in theme JS/Liquid
