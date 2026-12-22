# BATCH-2E-SPEC — Phase 2 Defect Fixes (Harness Run 1)

Contract source: docs/WEB-COMPONENTS.md + docs/archive/phase2/BATCH-2C-SPEC.md + docs/archive/phase2/BATCH-2D-SPEC.md (drawer = dialog subclass with `side`; accordion `data-single-open`; tabs tablist `hidden` + panels with own heading; dialog triggers `[data-dialog-open]`). Harness deviates from contract -> fix harness. Component deviates -> fix component. Docs ambiguous/contradictory -> skip that item, report it, continue.

## Owner Evidence (browser, harness page)

E1 Uncaught TypeError: el?.addEventListener is not a function at on (core--base-element.js:98) <- _bindEvents (component--quantity-selector.js:136) <- init:62 <- connectedCallback (core--base-element.js:34) <- registerElement:111. Buttons got aria-disabled and input got --upgraded class, so init ran partially; +/- do nothing.

E2 Tabs (both groups): DOM has no aria-selected/tabindex/hidden; all panels visible; tab labels One/two/Three but panel text order second/first/third.

E3 Drawers: DOM is `<ironwood-drawer data-side=..><div class="drawer__panel">` with no `<dialog>`; triggers use data-drawer-open; all 3 panels permanently visible while closed.

E4 Single-open accordion renders two `<details open>`; harness uses data-allow-multiple="false".

E5 Toast: `theme:toast:dismissed` logged twice per id (toast-2 at 18:05:13.354 and .446; toast-1 at 12.571 and .649). Max-3 visible and persistent error observed OK.

E6 IronwoodHarness.run(): console showed only header, "Listener-leak proxy installed", Promise pending; no table/final line. Proxy installs inside run(), after components connected, so snapshot/compare gave 0->0 = vacuous PASS.

E7 Dialog open/close events fire. Dialog tags trigger buttons with expando __ironwoodDialogBound.

E8 responsive-image: `<img>` width=1920 height=2400, src ?width=1920, srcset stops at 1080w; lazy image emits fetchpriority="auto".

---

## 5.0 DIAGNOSE (no edits)

Diagnose each item with file:line references.

a) args passed to base on() at quantity-selector:136 vs the on() signature.
b) tabs: tag/selectors/attributes component requires vs harness markup vs docs; why upgrade did not run; why panel order differs.
c) drawer: same comparison.
d) accordion: attribute actually read.
e) toast: where `dismissed` is dispatched twice.
f) base-element: is init/connectedCallback error-contained (try/catch + console.error)?
g) dialog trigger expando: does a detached+re-appended dialog (section reload) rebind its triggers or skip them via the flag?
h) responsive-image: image.width/height of the demo image; why src/width attrs say 1920 while srcset max is 1080.

---

## 5.1 quantity-selector fix
Fix the on() call argument mismatch in component--quantity-selector.js.

## 5.2 tabs fix
Fix tabs: correct tag/selectors/attributes to match contract; fix panel order issue in harness.

## 5.3 drawer fix
Fix drawer: component or harness to match contract (dialog subclass with `side`; triggers `[data-dialog-open]`).

## 5.4 accordion fix
Fix accordion: attribute read must match `data-single-open`; harness markup correction.

## 5.5 toast fix
Exactly one `theme:toast:dismissed` event per toast.

## 5.6 base-element error containment
Contain init errors (try/catch around init, console.error once with tag name, data-init-failed attr) ONLY if 5.0f shows not contained.

## 5.7 dialog rebind fix
Rebind dialog triggers after detach+re-append ONLY if 5.0g shows a defect.

## 5.8 HARNESS (dev files only; REMOVE-BEFORE-RELEASE headers; update docs/REMOVE-BEFORE-RELEASE.md)

- Move the listener-leak proxy to assets/dev--instrument.js, a CLASSIC (non-module) script loaded synchronously BEFORE all module scripts in sections/dev-harness.liquid; guard double install; remove install from run().
- compare(): return SKIP("baseline 0 tracked listeners: instrumentation not capturing") instead of PASS when snapshot tracked count is 0.
- run(): wrap each check in try/catch with a 5s timeout -> FAIL("threw: msg") / FAIL("timeout"); log `[H#] start`; always end with the table + final line; store IronwoodHarness.last; also render the table + final line into `<pre id="harness-results">` beside the Run button (button and console call both).
- H0: every custom element on the page (dialog, drawer, accordion, tabs, quantity-selector, toast-region, loading-indicator) has its 2c/2d upgrade marker; FAIL listing tag + missing marker.
- H15: detach and re-append an ironwood-dialog (simulates section reload); its trigger still opens it; close; lock released.
- Loading demo: dev-only readout line (aria-busy value, data-loading, spinner hidden state) updated by MutationObserver so the owner sees state without F12.
- Fix harness markup per 5.0 findings (drawer, tabs, accordion initial state: single-open group has at most one open item).
- docs/QA-SMOKE.md gate checklist: add results `<pre>`, loading-indicator owner steps, "gate attempt 1 = FAIL (E1-E6)" row.

## 5.9 responsive-image fix
src = largest width <= image.width, omit fetchpriority when auto, ONLY if 5.0h shows a real defect.

---

## FINAL

- `node --test "tests/node/*.test.mjs"` (per-file counts; no regression from 101)
- `shopify theme check` once
- Status: Phase 2 gate attempt 1 = FAIL (list E1-E6); fixes CODE_WRITTEN, UNVERIFIED until owner re-runs harness; do NOT tag phase2
- NEXT TASK = owner re-runs harness
