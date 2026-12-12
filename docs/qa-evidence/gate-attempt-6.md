# Gate Attempt 6 Evidence

**Date:** 2026-12-12
**HEAD at run:** aad76ab
**Environment:** Local (`http://127.0.0.1:9292`), vw=1745, Node 24.15.0, Shopify CLI 4.9.4
**Verdict:** FAIL (L1)

---

## Owner Run Results

- Total: 19 PASS, 1 FAIL, 1 SKIP (`H14`)
- `L1` FAIL: `document|visibilitychange:+51` after 3 cycles (=17/cycle). Note: L1 passed at gate 5 (pre-2i, different machine).
- `H6` PASS: LTR `left=1305`, RTL `right=441`, `vw=1745`
- `H8` PASS
- `H19` PASS

---

## D1 Real-Editor Probe

- `shopify:block:select` fired on `div#tabs-h-panel-tab-1.tabs__panel` (`detail {sectionId,blockId:"tab-1",load:false}`) and on `details` `block-1`.
- Limitation: `tab-1` is the DEFAULT tab, so tab activation on block select remains unproven; click on a non-default tab (e.g., `tab-2`) is still needed.
- Post-RAF lines (component reaction after 2 RAFs) were not pasted/present in the probe output.

---

## 2j.1 Read-Only Diagnosis

### a) `visibilitychange` search across `assets/*.js`

- `Select-String -Path 'assets/*.js' -Pattern 'visibilitychange'`: **0 matches**.
- No theme JS file (`core--*`, `component--*`, `theme.js`, `dev--*`) registers a `visibilitychange` listener via `BaseElement.on()`, manual `addEventListener`, or removes one in `disconnectedCallback`.

### b) L1 cycle & instrument counting scope

- `assets/dev--harness.js:1108-1160` (`_l1_leakSimulation`): snapshots `instr.getByKey()` into `baseKeys`, saves `wrapper.innerHTML` (`#harness-components`), then runs 3 cycles (`:1120-1140`):
  1. Dispatches `shopify:section:unload` (`bubbles: false`) on every component element in `#harness-components`, awaits 1 RAF.
  2. Replaces `wrapper.innerHTML = originalHTML` (disconnects/reconnects DOM and triggers custom element upgrades), awaits 2 RAFs.
  3. Dispatches `shopify:section:load` (`bubbles: false`) on every component element, awaits 2 RAFs.
  Then compares `instr.getByKey()` (`afterKeys`) against `baseKeys` per key (`delta = a - b`; any `delta > 0` fails L1).
- `assets/dev--instrument.js:45-100`: wraps `document.addEventListener` (`:81-94`) and `document.removeEventListener` (`:96-100`) globally on `document` with no caller-source filter. It counts **all page scripts** calling `document.addEventListener(...)` during the 3 cycles — including theme scripts, Shopify platform scripts, `theme-hot-reload.js`, or browser extensions. (Probe listeners at `:150,178-206` use `EventTarget.prototype.addEventListener.bind(document)` so they are uncounted.)

### c) Files changed since `0c16db7`

`git diff --name-only 0c16db7..HEAD -- assets sections templates snippets layout` (relative to `aad76ab`):
- `assets/component--tabs.js` (lines 38, 159-161: `firstSelectedIndex` import and init-apply on `data-block-selected` only)
- `assets/core--ui-logic.js` (lines 12, 245-259: pure `firstSelectedIndex` helper only)
- `sections/dev-harness.liquid` (horizontal tabs `type == 'tab'` loop)
- `templates/page.ironwood-harness.json` (3 `tab` blocks)

None of the changed files touch `visibilitychange` or listener registration.

### d) Verdict

- **Verdict:** `UNKNOWN` (no stack-frame attribution recorded at runtime yet).
- **Evidence:** Zero `visibilitychange` matches in `assets/*.js`, unchanged listener code since gate 5 (`0c16db7..aad76ab`), and global `document.addEventListener` wrapping in `assets/dev--instrument.js:81-94` indicate an unattributed caller (potentially `ENV` such as `theme-hot-reload.js`, Shopify script, or extension, or a `COMPONENT-BUG`/`INSTRUMENT-BUG` triggered indirectly). Runtime stack attribution in `2j.2` is required to confirm the exact source before any fix.

---

## Known Minor Defects & Process Notes

- **12a (open, dev-only):** `assets/dev--harness.js:640` reads `el.dataset.toastType` while `assets/component--toast.js:137` only sets `el.className = 'toast toast--${entry.type || 'info'}'`, causing H10 detail to print `type:?`.
- **Process notes (prior batches, no history rewrite):** `0c16db7` bundled 10.3 + 11.3 + 12a + 12b; `1b3c768` bundled 13 + A5.
