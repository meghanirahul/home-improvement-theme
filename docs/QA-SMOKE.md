# QA-SMOKE — Regression Checklist

**Purpose:** Critical flows re-verified every batch. Grows as phases complete.

---

## Template — Initial (Phase 0 Baseline)

Each completed phase adds its flows to this list.

### Meta Checks (Every Batch)
- [ ] `theme-check` runs with no errors (warnings documented)
- [ ] All Liquid files valid syntax
- [ ] All JSON files valid (templates, sections, config)
- [ ] No JS syntax errors in `assets/*.js`
- [ ] No browser console errors (when dev server available)
- [ ] Commit message follows `phaseN/batch: summary` convention

---

## Phase 1 Flows � VISUALLY_VERIFIED (manual, 2026-11-08)

Evidence: `docs/qa-evidence/phase1/gate-before.png` and `gate-after.png` (Theme Editor manual round-trip; typography heading + page background colour changed and preview updated).

- [x] Changing global colour setting updates CSS tokens site-wide � **VERIFIED** (manual Theme Editor)
- [x] Changing global font setting updates typography site-wide � **VERIFIED** (manual Theme Editor)
- [ ] Changing layout width setting updates responsive layout � UNVERIFIED(no-browser-tool this session; defer Phase 2 visual QA)
- [x] CSS variables present in rendered HTML at `:root` � **VERIFIED** (css-variables.liquid inline style confirmed by preview update)
- [x] Theme Editor global panel loads without error � **VERIFIED** (manual)


---

## Phase 2 / Batch 2a Flows — owner-verified (manual) 2026-11-08

Evidence: manual console inspection on dev store (http://127.0.0.1:9292, theme-dev-frptbhox).

- [x] `window.__ironwoodInitialised === true` — **owner-verified (manual)**
- [x] `window.themeI18n` exact F12 output (owner-verified 2026-11-08):
  ```
  window.__ironwoodInitialised = true
  window.themeI18n = {
    "accessibility": {
      "loading": "Loading…",
      "close": "Close",
      "open": "Open",
      "quantity_increase": "Increase quantity",
      "quantity_decrease": "Decrease quantity",
      "error_generic": "An error occurred. Please try again."
    }
  }
  console errors: none
  ```
- [x] Zero console errors on storefront load — **owner-verified (manual)**
- [x] Theme Editor: open, select section, change setting -> `window.__ironwoodEditorBridgeInit === true` — **owner-verified (manual)**
- [x] Theme Editor `[Violation] Permissions policy violation: unload` — **documented** (browser/Shopify iframe restriction; not a theme error; no theme `unload` handler registered)

## Phase 2 Flows (remaining — add when Phase 2 complete)
- [ ] Web Components init without duplicate listeners
- [ ] Web Components clean up correctly on section unload
- [ ] `shopify:section:load` event handled without JS error
- [ ] AbortController cancels stale search requests
- [ ] localStorage namespace: `theme:{shop}:{locale}:{feature}:v1` pattern used

---

## Phase 2 / Batch 2b — Console Test (copy-paste into F12 console)

> Run on http://127.0.0.1:9292 after theme.js loads. No new globals are created.

```javascript
// Batch 2b console test — 30 lines. Mark FUNCTIONALLY_VERIFIED after all PASS.
const base = document.querySelector('script[src*="theme"]')?.src.replace('theme.js','');
const [req, cache, stor, priv] = await Promise.all([
  import(base+'core--request.js'), import(base+'core--cache.js'),
  import(base+'core--storage.js'), import(base+'core--privacy.js')
]);
// 1) Abort + stale-response: two GETs same key; first must be aborted
const p1 = req.get(req.buildUrl('products.json'),'smoke:test');
const r2 = await req.get(req.buildUrl('products.json'),'smoke:test');
const r1 = await p1;
console.assert(r1.aborted===true,'FAIL: first GET not aborted'); console.log('1) abort/stale:', r1.aborted?'PASS':'FAIL');
// 2) Cache TTL + max-entry eviction
const c = cache.createCache({ttl:200,maxEntries:2});
c.set('a',1); c.set('b',2); c.set('c',3);
console.assert(c.get('a')===undefined,'FAIL: oldest entry not evicted'); console.log('2) eviction:', c.get('a')===undefined?'PASS':'FAIL');
await new Promise(r=>setTimeout(r,250)); console.log('2) TTL expiry:', c.get('b')===undefined?'PASS':'FAIL');
// 3) Storage versioned key + corrupted-JSON recovery + blocked-storage fallback
const st = stor.createStore('smoke-test',{version:99,maxEntries:5});
st.setItem('x',{v:1}); const hit = st.getItem('x');
console.log('3) versioned write/read:', hit?.v===1?'PASS':'FAIL');
localStorage.setItem(st.stats().key,'NOT_JSON');
console.log('3) corrupt recovery:', st.getItem('x')===null?'PASS':'FAIL');
console.log('3) fallback flag:', typeof st.stats().usingFallback==='boolean'?'PASS':'FAIL'); st.clear();
// 4) Privacy safe default (no Customer Privacy API in preview)
console.log('4) privacy safe default:', priv.canPersistNonEssential()===false?'PASS':'FAIL');
console.log('4) snapshot:', priv.consentSnapshot());
```

Expected: 1) abort/stale: PASS, 2) eviction: PASS, 2) TTL expiry: PASS, 3) versioned write/read: PASS, 3) corrupt recovery: PASS, 3) fallback flag: PASS, 4) privacy safe default: PASS.
Advance Batch 2b to FUNCTIONALLY_VERIFIED once all lines show PASS.

### Batch 2b — Owner-Verified Console Evidence (2026-11-20)

Regression script run on dev store theme-dev-frptbhox. Theme asset base: `https://theme-dev-frptbhox.myshopify.com/cdn/shop/t/4/assets/`

| # | Test | Result |
|---|---|---|
| 1 | abort/stale response | **PASS** |
| 2 | oldest-entry eviction | **PASS** |
| 3 | TTL expiration | **PASS** |
| 4 | versioned storage write/read | **PASS** |
| 5 | corrupted-JSON recovery | **PASS** |
| 6 | fallback status flag | **PASS** |
| 7 | privacy safe default | **PASS** |

Privacy snapshot: `{apiAvailable: false, analytics: false, marketing: false, preferences: false, canPersist: false}`

**BATCH 2b: ALL 7 CHECKS PASS** — owner-verified, manual, 2026-11-20. **Status: FUNCTIONALLY_VERIFIED**

## Phase 3 Flows (add when Phase 3 complete)
- [ ] Header renders on all required viewport sizes (360px–1920px)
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

## Phase 6–12 Flows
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

