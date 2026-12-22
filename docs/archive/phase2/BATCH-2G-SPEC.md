# Batch 2g — Phase 2 Gate Attempt 4 Fixes

**Source:** docs/qa-evidence/phase2/gate-attempt-3.md (2132b9e)  
**Goal:** Fix all 6 non-PASS items from gate attempt 3; automate H18, H19 (block select); fix leak; write ledger and rule.

---

## 9.0 DIAGNOSE — Verdicts

**H6 drawer side=end** `component--dialog.css:23 margin:auto` / `ironwood-dialog dialog[open] justify-content:center` — these base rules apply to `ironwood-drawer dialog` too. The drawer CSS overrides `justify-content:flex-end` for `side=end`, but `margin:auto` on the dialog element itself centres it in the fixed viewport regardless of `justify-content`. The `dialog` fills `inset:0` as a fixed rect but `margin:auto` splits remaining space equally — so the panel always appears centred (left=772 at vw=1920 means panel width≈376px centred at 960px). **COMPONENT-BUG** in `component--drawer.css`: drawer dialog must reset `margin: 0` and set `inline-size: 100%` so the flex container fills the viewport and `justify-content` can align the panel.

**H10 errorPersists=false** Toast dismiss loop in H10 calls `region.dismiss(id)` per rendered `[data-toast-id]` element, then `await _sleep(500)`. But `_removeToast` starts a CSS transition (up to 400ms) then calls `_queue.remove(id)` inside the `cleanup` callback. The 500ms wait is enough for DOM removal, BUT the dedup toast added earlier (key='dedup-k') may keep the visible queue full. The root cause: at the error-toast step, `_queue.visible` still has 3 entries (some mid-transition or not yet removed from queue), so the error toast is added to `_queue.queued` (not visible), and the DOM never gets the error `<li>`. **HARNESS-BUG**: harness must wait for DOM to reach 0 toasts between sections, not just 500ms; use a polling wait or call `region._queue.clear()` + forcibly remove all `[data-toast-id]` elements.

**compare() totalDelta=88 (leak)** `core--base-element.js connectedCallback` (line 30): creates a new `AbortController` (`this._ac = new AbortController()`) but does NOT abort the previous one first. When `reinitSectionComponents` calls `connectedCallback()` on each component: a new signal is created, `init()` runs and re-binds document listeners via `this.on(document, ...)` using the new signal — but the OLD signal is still alive, and the OLD listeners (from the previous connection) remain registered on `document`. Each `section:load`/`reinit` cycle adds a full set of duplicate document listeners. **COMPONENT-BUG** in `core--base-element.js`: `connectedCallback` must call `this._ac?.abort()` before `this._ac = new AbortController()`.

**Tab ArrowRight/Left manual FAIL** H8 harness dispatches `new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })` without focusing the target tab first. The component `_handleKey(e, currentIdx)` is registered via `this.on(tab, 'keydown', ...)` so it fires on the element regardless — the handler works. But the MANUAL tester pressed ArrowRight in the browser with real focus management. The harness PASSED because tabindex change is checked (`tabEls[1].getAttribute('tabindex') === '0'`), but H8 only tests one `ArrowRight` and `End` — it misses `ArrowLeft`, RTL flip, `Home`, disabled-skip, manual-mode `Enter`. Manual check exposed a real gap: **HARNESS-BUG** (H8 missing coverage); component logic is correct (automated pass + `nextRovingIndex` node tests pass). H8 must be rewritten per 9.1b.

**Editor block select manual FAIL** `component--accordion.js:56` reads `e.target?.closest('details')` and `component--tabs.js` reads `e.target` to find panel containment. The harness has no H19 fixture with `data-shopify-editor-block` elements. Manual editor test requires real Shopify editor. **HARNESS-BUG**: H19 missing — must add fixture + automated check per 9.1c.

**H18 not run** H18 is console-only; never added to `run()`. **HARNESS-BUG** per 9.0: port as 4 rows per 9.1a.

---

## 9.1 Harness Changes (dev files only; one commit per sub-item)

### 9.1a — H18 ported to run()
Add `_h18_instrumentSelfTest()` returning 4 rows (H18a–H18d) as a single collapsed PASS/FAIL row to `run()` checkPairs.

### 9.1b — H8 rewritten
Per-group rows with real focused dispatch. Groups: horizontal-auto LTR/RTL (ArrowRight/Left/Home/End), vertical-manual (ArrowDown/ArrowUp/Home/End, Left/Right ignored, Enter/Space activates, disabled skipped).

### 9.1c — H19 block select
Fixture adds `data-shopify-editor-block` elements inside accordion `<details>` and tab panels. Synthetic `shopify:block:select` / `shopify:block:deselect` as `CustomEvent({ bubbles: true, target= element })`. Accordion opens item; tab activates panel. Deselect restores.

### 9.1d — H10 detail dump
Add visible types+keys and queue length to row detail string.

### 9.1e — L1 leak simulation
Wrap harness components in `#harness-components`; simulate 3× section-reload; compare per-key with zero tolerance.

---

## 9.2 Fixes (component files; one commit per item)

### 9.2a — component--drawer.css: drawer dialog margin fix
Add to drawer dialog: `margin: 0; inline-size: 100dvw; block-size: 100dvh;` so flex alignment controls panel.

### 9.2b — core--base-element.js: abort before reconnect
In `connectedCallback()`: call `this._ac?.abort()` before `this._ac = new AbortController()`.

### 9.2c — H10 harness: await zero-toast state
Replace sleep(500) with a polling wait (max 1s) for `region.querySelectorAll('.toast').length === 0` before showing error toast.

---

## 9.3 Verification Ledger
`docs/qa-evidence/VERIFICATION-LEDGER.md` — table per spec.

## 9.4 Component Contract Rule
`.agents/rules/component-contract.md` — 12 lines max.

---

## Commit Order
1. `docs(2g-spec): BATCH-2G-SPEC.md verbatim from spec` ← this file
2. `fix(9.2b): base-element connectedCallback — abort previous AC before creating new one`
3. `fix(9.2a): drawer CSS — reset dialog margin/size so justify-content aligns panel`
4. `feat(9.1a): H18 instrument self-test ported to run() as 4 assertion rows`
5. `feat(9.1b): H8 rewritten — per-group focused dispatch, ArrowLeft/RTL/manual coverage`
6. `feat(9.1c): H19 block select/deselect — fixture + automated accordion+tabs check`
7. `feat(9.1d-e): H10 detail dump; L1 leak-simulation check`
8. `docs(9.3): VERIFICATION-LEDGER.md`
9. `docs(9.4): component-contract rule`
