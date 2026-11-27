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
> **Base detection:** uses regex match on `theme.js` filename to avoid matching `theme-hot-reload.js` under `shopify theme dev`.

```javascript
// Batch 2b console test — hardened. Collect rows; console.table at end.
(async () => {
  // --- Base URL detection (must match theme.js, not theme-hot-reload.js) ---
  const themeScript = [...document.scripts].find(s =>
    s.src && /\/theme(?:\.min)?\.js$/.test(new URL(s.src, location.href).pathname)
  );
  if (!themeScript) {
    console.table([...document.scripts].map(s => ({ src: s.src })));
    throw new Error('theme.js not found — ensure shopify theme dev is running and theme.js has loaded');
  }
  const base = new URL('.', themeScript.src).href;

  const [req, cache, stor, priv] = await Promise.all([
    import(base+'core--request.js'), import(base+'core--cache.js'),
    import(base+'core--storage.js'), import(base+'core--privacy.js')
  ]);

  const rows = [];
  const check = (test, pass) => { rows.push({ test, status: pass ? 'PASS' : 'FAIL' }); return pass; };

  // 1) Abort + stale-response: two GETs same key; first must be aborted
  const p1 = req.get(req.buildUrl('products.json'), 'smoke:test');
  const r2 = await req.get(req.buildUrl('products.json'), 'smoke:test');
  const r1 = await p1;
  check('1) abort/stale (1st GET aborted)', r1.aborted === true);
  // Note: check does not assert 2nd GET succeeded — carry to 2d harness.

  // 2) Cache TTL + max-entry eviction
  const c = cache.createCache({ ttl: 200, maxEntries: 2 });
  c.set('a', 1); c.set('b', 2); c.set('c', 3);
  check('2) oldest-entry eviction (a gone)', c.get('a') === undefined);
  await new Promise(r => setTimeout(r, 250));
  check('2) TTL expiry (b expired)', c.get('b') === undefined);

  // 3) Storage versioned key + corrupted-JSON recovery + blocked-storage fallback
  const st = stor.createStore('smoke-test', { version: 99, maxEntries: 5 });
  st.setItem('x', { v: 1 });
  const hit = st.getItem('x');
  check('3) versioned write/read', hit?.v === 1);
  localStorage.setItem(st.stats().key, 'NOT_JSON');
  check('3) corrupted-JSON recovery', st.getItem('x') === null);
  check('3) fallback flag (type=boolean)', typeof st.stats().usingFallback === 'boolean');
  st.clear();
  // Note: blocked-storage path not forced here — carry to 2d harness.

  // 4) Privacy safe default (Customer Privacy API absent in local preview)
  check('4) privacy safe default (canPersist=false)', priv.canPersistNonEssential() === false);
  console.log('4) snapshot:', priv.consentSnapshot());
  // Note: only tests API-unavailable path — carry to 2d harness.

  const pass = rows.filter(r => r.status === 'PASS').length;
  const fail = rows.filter(r => r.status === 'FAIL').length;
  console.table(rows);
  console.log(fail === 0
    ? `BATCH 2b: ALL ${pass} CHECKS PASS`
    : `BATCH 2b: ${pass} PASS / ${fail} FAIL`);
}).catch(console.error);
```

### Known 2b gaps (carry to Batch 2d harness)

- Check 1 does not assert 2nd GET succeeded (only asserts 1st aborted).
- Privacy: only the API-unavailable path is tested; real consent-granted path requires live store with banner.
- Fallback flag is type-checked only; blocked-storage condition is not forced in test.
- `core--request.js` timeout path, HTTP error status codes, invalid JSON response body, and customer-safe error message rendering are unexercised in browser.

### Batch 2b — Owner-Verified Console Evidence (2026-11-21, hardened script)

Run via hardened script on shopify theme dev local server. Base: `http://127.0.0.1:9292/cdn/shop/t/5/assets/`. Script detects base via regex `/\/theme(?:\.min)?\.js$/` (avoids matching theme-hot-reload.js). Scope: 7 manual checks only — not REGRESSION_VERIFIED.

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

---

## Phase 2 / Batch 2c — DOM Behaviours for 2d Harness

> These checks require a live browser or test harness (Puppeteer/Playwright).
> Status: **UNVERIFIED** — carry to Batch 2d harness.

### Dialog (ironwood-dialog)

- [ ] `open(triggerEl)` → `data-state` transitions opening→open; `<dialog>` is modal (inert backdrop)
- [ ] Focus moves inside dialog on open; returns to trigger on close (trigger connected)
- [ ] Focus returns to `document.body` when trigger is disconnected at close time
- [ ] Escape key: `cancel` event intercepted → closing transition runs → dialog closes
- [ ] Backdrop click (pointerdown + click on `<dialog>` element): closes if dismissable
- [ ] Backdrop click does not close if `data-dismissable="false"`
- [ ] `[data-dialog-close]` button closes dialog
- [ ] Scroll lock: `<html data-scroll-locked>` added on open; removed on close
- [ ] Nested scroll lock: two dialogs open — `data-scroll-locked` persists until both closed
- [ ] `disconnectedCallback` while open: scroll lock released, no console error
- [ ] Editor section reload: dialog closes, lock released, trigger listeners re-bound

### Drawer (ironwood-drawer)

- [ ] `data-side="start"` slides from inline-start
- [ ] `data-side="end"` slides from inline-end
- [ ] `data-side="bottom"` slides from bottom; respects `env(safe-area-inset-bottom)`
- [ ] `dir="rtl"` on `<html>`: start/end sides flip correctly
- [ ] `--drawer-size` CSS var controls panel size
- [ ] `theme:drawer:opened` / `theme:drawer:closed` events fire with correct `kind: 'drawer'`
- [ ] Inherits all dialog behaviours (Escape, backdrop, focus return, scroll lock)

### Accordion (ironwood-accordion)

- [ ] No JS: `<details>`/`<summary>` open/close natively
- [ ] `data-single-open`: opening one item closes others
- [ ] Without `data-single-open`: multiple items can be open simultaneously
- [ ] `theme:accordion:toggle` event fires with `{ id, item, open }`
- [ ] Editor `shopify:block:select` → owning `<details>` opens; deselect → state restored
- [ ] No ARIA attributes added by component (native semantics only)
- [ ] `prefers-reduced-motion`: no transition delay on content

### Tabs (ironwood-tabs)

- [ ] No JS: all panels + headings visible; tablist element hidden
- [ ] After upgrade: tablist visible; inactive panels `hidden`; panel headings visually hidden
- [ ] `role=tablist` on list; `role=tab` on buttons; `role=tabpanel` on panels
- [ ] `aria-selected="true"` on active tab; `tabindex=0` active / `-1` inactive
- [ ] `aria-controls` → panel id; `aria-labelledby` → tab id
- [ ] ArrowLeft/ArrowRight navigate tabs (horizontal); ArrowUp/ArrowDown (vertical)
- [ ] `dir="rtl"`: Left/Right keys flip
- [ ] Home/End jump to first/last enabled tab
- [ ] Disabled tab (`[disabled]`) skipped by keyboard nav and click
- [ ] `data-activation="manual"`: arrow keys move focus only; Enter/Space activates
- [ ] `theme:tabs:change` event fires with `{ id, index, tab, panel }`
- [ ] Editor `shopify:block:select` → activates tab containing the block
- [ ] `prefers-reduced-motion`: no transition between panels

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


---

## Phase 2 Gate Checklist (Batch 2d — owner runs before tagging phase2)

### Owner Setup Steps

1. In Shopify Admin → Online Store → Pages → **Add page**
   - Title: `Ironwood Harness`
   - Theme template: `page.ironwood-harness`
   - Save.

2. Start dev server: `shopify theme dev --store theme-dev-frptbhox`

3. Open `http://127.0.0.1:9292/pages/ironwood-harness` in Chrome.

### Automated Checks

Open browser console and run:

```js
await IronwoodHarness.run()
```

Expected: `PHASE 2 HARNESS: ALL 14 CHECKS PASS` (or acceptable SKIP for H14 when privacy API absent in dev).

Result:

| Check | Status | Evidence |
|-------|--------|---------|
| H1 dialog focus return | — | — |
| H2 nested scroll-lock | — | — |
| H3 remove open dialog | — | — |
| H4 non-dismissable | — | — |
| H5 backdrop click | — | — |
| H6 drawer side=end | — | — |
| H7 accordion single-open | — | — |
| H8 tabs keyboard | — | — |
| H9 quantity clamp | — | — |
| H10 toast queue/dedupe | — | — |
| H11 busy ref-count | — | — |
| H12 request errors | — | — |
| H13 storage fallback | — | — |
| H14 privacy consent | — | — |

### Editor-Reload Leak Check

```js
// 1. Warm-up edit: change the "marker" setting in Customizer
// 2. After reload:
IronwoodHarness.snapshot()
// 3. Make three more marker edits in Customizer (wait for reload each time)
// 4. After third reload:
IronwoodHarness.compare()   // → { status: 'PASS' }
```

| Step | Status | Evidence |
|------|--------|---------|
| snapshot() taken | — | — |
| 3 edits made | — | — |
| compare() → PASS | — | — |

### Manual Checklist

| Check | PASS/FAIL | Evidence |
|-------|-----------|---------|
| Tab/Shift+Tab inside dialog stays within panel | — | — |
| Esc closes dialog | — | — |
| Focus returns to trigger after dialog close | — | — |
| Drawer sides correct in RTL | — | — |
| Tab ArrowRight/Left navigates tabs | — | — |
| Vertical manual tabs need Enter/Space | — | — |
| Disabled tab skipped by arrow keys | — | — |
| Reduced-motion (DevTools emulation): no animations, static spinner | — | — |
| 320px / 200% zoom: no overflow or clipped controls | — | — |
| No-JS (disable JS): tabs panels all visible, accordion native details, quantity native input | — | — |
| Editor block select: accordion item opens / tab activates | — | — |

### 2b Gaps Closed

| Gap | Status |
|-----|--------|
| H12 HTML body where JSON expected → invalid-JSON error | ✅ Covered in H12 |
| H12 tiny timeout → timeout error | ✅ Covered in H12 |
| H12 customer message no jargon | ✅ Covered in H12 |
| H13 storage fallback usingFallback | ✅ Covered in H13 |

### theme check

```powershell
shopify theme check
```

Expected: 0 offenses.

Result: —

### Node tests

```powershell
node --test "tests/node/*.test.mjs"
```

Expected: 53 pass, 0 fail (21 scroll-lock + 32 ui-logic-2d).

Result: —

### Status Update (after gate passes)

Update `docs/IMPLEMENTATION-STATUS.md`:
- Phase 2 → `FUNCTIONALLY_VERIFIED` → `REGRESSION_VERIFIED`
- Run `git tag phase2`
- NEXT TASK: Phase 3 — Global Shell & Navigation


---

## Phase 2 / Gate Attempt 1 — FAIL (2026-11-24)

Owner ran harness; defects E1–E6 found. Status: PHASE 2 GATE ATTEMPT 1 = FAIL.

| # | Defect | Root Cause | Fix |
|---|--------|-----------|-----|
| E1 | TypeError: el?.addEventListener is not a function (qty-selector) | on('click') missing 	his as first arg | 5.1 component fix (commit 9b4267e) |
| E2 | Tabs: no aria-selected/tabindex/hidden; wrong panel order | Harness used ole="tablist" not class="tabs__list", no data-tab-target, panels from Liquid block order | 5.2 harness markup fix |
| E3 | Drawers permanently visible; triggers data-drawer-open ignored | Harness had no <dialog> child; triggers used data-drawer-open not data-dialog-open | 5.3 harness markup fix |
| E4 | Single-open accordion rendered two <details open> | Harness used data-allow-multiple="false"; component reads data-single-open; Liquid blocks open by default | 5.4 harness markup fix |
| E5 | 	heme:toast:dismissed fired twice per id | 	ransitionend + setTimeout(400) both called cleanup() with no idempotency guard | 5.5 component fix |
| E6 | Harness run() showed only header + "pending"; proxy installed inside run() after connect | Listener proxy installed after modules connected → 0→0 vacuous PASS; no table/final line rendered | 5.8 harness rewrites |

### Harness results <pre> checklist (gate attempt 2)

Owner re-runs IronwoodHarness.run() after batch 2e fixes — results appear in <pre id="harness-results"> beside Run button, also in console table.

Expected H0–H15: all PASS or SKIP (no FAIL).

### Loading Indicator — Owner Steps (gate attempt 2)

1. Open harness page → observe Loading Indicator + setBusy section.
2. loading-readout line shows: ria-busy="null" | data-loading=false | spinner.hidden=true (idle state).
3. Click **setBusy owner A** → readout updates to ria-busy="true".
4. Click **setBusy owner B** → still ria-busy="true".
5. Click **clearBusy owner A** → still ria-busy="true" (B still holds).
6. Click **clearBusy owner B** → readout returns to idle (ria-busy="null").
7. Click **Show spinner** → spinner.hidden=false.
8. Click **Hide spinner** → spinner.hidden=true.

Result: — (pending gate attempt 2)



---

## Phase 2 / Gate Attempt 3 — TODO (after batch 2f2 fixes)

Fixes applied: H9 (component _applyValue DOM-sync), H10 (dismiss-first), H12 (real error shape),
H13 (real storage API), H3 (isolated fixture), H6 (MutationObserver + tolerance), H7.2 (delegated
trigger binding), H17 (new: delegated re-render check), H18 (instrument self-test), compare()
rewritten (per-key, zero-tolerance).

### Automated Harness — Gate Attempt 3

Owner steps:
1. Hard-reload the harness page (Ctrl+Shift+R).
2. Click **Run** → results appear in `<pre id="harness-results">` and console table.
3. Expected: all checks PASS or SKIP; zero FAIL.

| Check | Status | Evidence |
|-------|--------|----------|
| H0 upgrade markers | — | — |
| H1 dialog focus return | — | — |
| H2 nested scroll-lock | — | — |
| H3 remove open dialog (isolated fixture) | — | — |
| H4 non-dismissable | — | — |
| H5 backdrop click | — | — |
| H6 drawer side=end (MutationObserver) | — | — |
| H7 accordion single-open | — | — |
| H8 tabs keyboard | — | — |
| H9 quantity clamp (DOM-sync fix) | — | — |
| H10 toast queue/dedupe (dismiss-first) | — | — |
| H11 busy ref-count | — | — |
| H12 request errors (real shape) | — | — |
| H13 storage fallback (real API) | — | — |
| H14 privacy consent | — | — |
| H15 dialog rebind | — | — |
| H16 toast dismissed once | — | — |
| H17 delegated trigger re-render | — | — |

### compare() Procedure (Listener-Leak Check)

```js
// 1. Hard-reload the harness page.
// 2. Make ONE warm-up "marker" edit in Customizer; wait for section reload.
//    (This warms up the component event listeners so they are counted in baseline.)
// 3. Take baseline snapshot:
IronwoodHarness.snapshot()   // → { trackedListeners: N, _byKey: {...}, ... }
// 4. Make THREE more "marker" edits in Customizer (wait for reload each time).
//    Do NOT click Run in between.
// 5. After third reload, compare:
IronwoodHarness.compare()
//    Expected: { status: 'PASS', rows: [] (no positive-delta keys) }
//    console.table shows per-key before/after/delta.
```

| Step | Status | Evidence |
|------|--------|----------|
| snapshot() taken after 1 warm-up edit | — | — |
| 3 more edits made | — | — |
| compare() → PASS (no positive-delta keys) | — | — |

### H17 Scenario (Delegated Trigger Re-render)

H17 is automated and runs as part of `IronwoodHarness.run()`. It:
1. Creates a fresh `<button data-dialog-open="dialog-basic">` appended after the dialog.
2. Clicks it → dialog must open.
3. Closes → scroll lock released.

| Step | Status | Evidence |
|------|--------|----------|
| H17 delegated trigger re-render | — | — |

### H18 Self-Test (Instrument Signal-Abort Decrement)

Run from console (not part of automated run):
```js
const instr = window.__ironwoodInstrument;
const before = instr.trackedCount;
// Signal path: add with abort signal, then abort
const ac = new AbortController();
document.addEventListener('click', () => {}, { signal: ac.signal });
console.assert(instr.trackedCount === before + 1, 'H18a: signal listener counted');
ac.abort();
// Wait one microtask for abort handler
await Promise.resolve();
console.assert(instr.trackedCount === before, 'H18b: signal abort decremented count back to baseline');
// Manual remove path
const fn = () => {};
document.addEventListener('click', fn);
console.assert(instr.trackedCount === before + 1, 'H18c: manual listener counted');
document.removeEventListener('click', fn);
console.assert(instr.trackedCount === before, 'H18d: manual removeEventListener decremented');
console.info('H18 self-test PASS');
```

| Step | Status | Evidence |
|------|--------|----------|
| H18 signal-abort decrement | — | — |
| H18 manual removeEventListener decrement | — | — |

### No-JS Owner Checks (disable JavaScript in DevTools)

1. Open harness page with JS disabled (DevTools → Settings → Debugger → Disable JavaScript).
2. Verify:

| Check | Expected | Status |
|-------|----------|--------|
| Tab panels all visible (no hidden attribute) | All panel content visible | — |
| Accordion `<details>`/`<summary>` toggle natively | Browser-native expand/collapse | — |
| Quantity `<input type="number">` usable natively | Native spin buttons present | — |

### Manual Checklist (Gate Attempt 3)

| Check | PASS/FAIL | Evidence |
|-------|-----------|---------:|
| Tab/Shift+Tab inside dialog stays within panel | — | — |
| Esc closes dialog | — | — |
| Focus returns to trigger after dialog close | — | — |
| Drawer sides correct in RTL | — | — |
| Tab ArrowRight/Left navigates tabs | — | — |
| Vertical manual tabs need Enter/Space | — | — |
| Disabled tab skipped by arrow keys | — | — |
| Reduced-motion (DevTools emulation): no animations | — | — |
| 320px / 200% zoom: no overflow or clipped controls | — | — |
| No-JS: tabs panels all visible | — | — |
| No-JS: accordion native details toggle | — | — |
| No-JS: quantity native input | — | — |
| Editor block select: accordion item opens / tab activates | — | — |
| 2a/2b F12 rerun (base-element changed in 5.6): `window.__ironwoodInitialised` | — | — |

### 2b Gaps Closed (Gate Attempt 3)

| Gap | Status |
|-----|--------|
| H3 isolated fixture (never detaches page dialogs) | ✅ H3 rewritten |
| H6 MutationObserver wait for data-state=open | ✅ H6 rewritten |
| H9 _applyValue always syncs input.value=String(newVal) | ✅ component fix |
| H10 dismiss all toasts before error toast test | ✅ H10 rewritten |
| H12 real core--request.js result shape (no .error.type) | ✅ H12 rewritten |
| H13 real .stats()/.setItem()/.getItem() API names | ✅ H13 rewritten |
| H17 delegated trigger re-render | ✅ new check |
| H18 instrument signal-abort decrement self-test | ✅ documented |
| compare() per-key zero-tolerance | ✅ compare() rewritten |
| Dialog delegated trigger (triggers inserted after connect) | ✅ 7.2 component fix |

### REMOVE-BEFORE-RELEASE

The following dev-only files must be removed before Theme Store submission:

| File | Description |
|------|-------------|
| `assets/dev--harness.js` | Automated harness checks |
| `assets/dev--harness.css` | Harness-only styles |
| `assets/dev--instrument.js` | Listener-leak proxy (classic script) |

Listed in `docs/REMOVE-BEFORE-RELEASE.md`.
