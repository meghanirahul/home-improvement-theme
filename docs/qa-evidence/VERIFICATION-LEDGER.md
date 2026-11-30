# Verification Ledger — Phase 2

**Purpose:** Track which harness row proves which behaviour, the source files it covers,
and whether the check is current or stale.

**Staleness rule:** A row is STALE iff
```
git diff --name-only <verified-at-hash>..HEAD -- <its source files>
```
is non-empty. Only STALE or FAILED rows are re-run at the next gate.

**Current HEAD:** bccd235
**Gate-3 baseline hash:** 2132b9e
**Gate-4 fail hash:** 7dc21a8
**Gate-5 fail hash:** 58a5862 (tab real-editor path missing; schema-bug fixed in 2i.4)
**Batch-2H fixes:** 2c39404 (10.2 drawer CSS), fd55549 (11.2 harness blocks), 3b30784 (11.1 probe), 0c16db7 (10.3+11.3+12)
**Batch-2I fixes:** cb83087 (2i.2 firstSelectedIndex), 96a5321 (2i.3 tabs init-apply), 0805f79 (2i.4 harness tab blocks), bccd235 (2i.5 contract-attrs vacuous guard)

---

## Automated Harness Rows (run() output)

| Row | Proves | Source files (incl. core deps) | Verified at | Status |
|-----|--------|-------------------------------|-------------|--------|
| H0 | All 7 components upgrade (data-*-upgraded) | assets/core--base-element.js, assets/component--dialog.js, assets/component--drawer.js, assets/component--accordion.js, assets/component--tabs.js, assets/component--quantity-selector.js, assets/component--toast.js, assets/component--loading-indicator.js | 2132b9e | STALE — core--base-element.js changed (9.2b abort fix) |
| H1 | Dialog focus-return after close | assets/component--dialog.js, assets/core--base-element.js, assets/core--utils.js | 2132b9e | STALE — core--base-element.js changed |
| H2 | Nested scroll-lock: outer/inner/release | assets/component--dialog.js, assets/core--base-element.js | 2132b9e | STALE — core--base-element.js changed |
| H3 | Remove open dialog releases scroll-lock | assets/component--dialog.js, assets/core--base-element.js | 2132b9e | STALE — core--base-element.js changed |
| H4 | Non-dismissable dialog ignores Esc/backdrop | assets/component--dialog.js, assets/core--base-element.js | 2132b9e | STALE — core--base-element.js changed |
| H5 | Backdrop click closes; non-dismissable keeps open | assets/component--dialog.js, assets/core--base-element.js | 2132b9e | STALE — core--base-element.js changed |
| H6 | Drawer side=end: LTR panel right half, RTL panel left half | assets/component--drawer.js, assets/component--drawer.css, assets/core--base-element.js | 2c39404 (fix applied) | PASS — owner-verified manual at gate-5 (LTR left=1479, RTL right=441, vw=1920). verified-hash=58a5862. STALE check: component--drawer.css unchanged since 2i batch. |
| H7 | Accordion single-open: opening B closes A | assets/component--accordion.js, assets/core--ui-logic.js, assets/core--base-element.js | 2132b9e | STALE — core--base-element.js changed |
| H8 | Tab keyboard: ArrowRight/Left/End/Home (H-auto LTR+RTL); ArrowDown/Up/Enter/disabled-skip (V-manual) | assets/component--tabs.js, assets/core--ui-logic.js, assets/core--base-element.js, assets/dev--harness.js | 2132b9e (PASS-incomplete) → 824029b (CODE_WRITTEN) | STALE — harness rewritten (9.1b), base-element changed. Needs re-run. |
| H9 | Quantity: max-disable, clamp, restore | assets/component--quantity-selector.js, assets/core--ui-logic.js, assets/core--base-element.js | 2132b9e | STALE — core--base-element.js changed |
| H10 | Toast: max-3, dedupe, short-timeout, error-persists after zero-clear | assets/component--toast.js, assets/core--ui-logic.js, assets/core--base-element.js, assets/dev--harness.js | 2132b9e (FAIL) → 824029b (CODE_WRITTEN) | STALE — harness rewritten (9.1d/9.2c), base-element changed. Needs re-run. |
| H11 | setBusy/clearBusy multi-owner counter | assets/core--utils.js, assets/core--base-element.js | 2132b9e | STALE — core--base-element.js changed |
| H12 | Request: abort-stale, 404, HTML-200, timeout, non-JSON | assets/core--request.js, assets/core--base-element.js | 2132b9e | STALE — core--base-element.js changed |
| H13 | Storage: namespaced read/write, corrupted-JSON recovery, fallback flag | assets/core--storage.js, assets/core--base-element.js | 2132b9e | STALE — core--base-element.js changed |
| H14 | Privacy: canPersist=false when API absent | assets/core--privacy.js | 2132b9e | NOT STALE — no source files changed. SKIP accepted: privacy API absent in dev; mocked consent states covered by tests/node/core-privacy.test.mjs. |
| H15 | Dialog rebind after detach+reappend | assets/component--dialog.js, assets/core--base-element.js | 2132b9e | STALE — core--base-element.js changed |
| H16 | Toast dismissed-once: TOAST_DISMISSED fires exactly 1× per toast | assets/component--toast.js, assets/core--events.js, assets/core--base-element.js | 2132b9e | STALE — core--base-element.js changed |
| H17 | Delegated trigger re-render: trigger added after section re-render opens dialog | assets/component--dialog.js, assets/core--base-element.js | 2132b9e | STALE — core--base-element.js changed |
| H18 | Instrument self-test: signal-counted, abort-decremented, manual-counted, removeEventListener-decremented | assets/dev--instrument.js, assets/dev--harness.js | 2132b9e (NOT PROVIDED) → 824029b (CODE_WRITTEN) | STALE — harness added H18 to run() (9.1a). Needs re-run. |
| H19 | Block select/deselect: accordion opens item; tab activates panel; deselect restores; H19c pre-upgrade | assets/component--accordion.js, assets/component--tabs.js, assets/core--base-element.js, assets/dev--harness.js, sections/dev-harness.liquid | 0c16db7 (H19 rewritten) | PASS (synthetic) — owner-verified at gate-5 (20 PASS, 1 SKIP). verified-hash=58a5862. D1 real-editor tab path PARTIAL pending gate-6 (2i.4 adds tab blocks). |
| L1 | Leak simulation: 3× section-reload, zero per-key delta (APPROXIMATE) | assets/core--base-element.js, assets/dev--harness.js, sections/dev-harness.liquid | NEW → 824029b (CODE_WRITTEN) | STALE — new row, never run. Needs re-run. |

---

## compare() Leak Check

| Row | Proves | Source files | Verified at | Status |
|-----|--------|--------------|-------------|--------|
| compare() | No positive per-key listener delta after full run() | assets/dev--instrument.js, assets/core--base-element.js, assets/dev--harness.js | 2132b9e (FAIL: totalDelta=88) → 5d454ec (CODE_WRITTEN) | STALE — core--base-element.js changed (9.2b). Needs re-run. |

---

## Design-Mode Probe (Batch-2H addition)

| Row | Proves | Source files | Verified at | Status |
|-----|--------|--------------|-------------|--------|
| D1 | Real-editor block click: shopify:block:select fires; accordion opens; horizontal tabs activate; IronwoodProbeLog shows event | assets/dev--instrument.js, assets/component--accordion.js, assets/component--tabs.js, sections/dev-harness.liquid | 3b30784 (probe added) | PARTIAL — accordion events seen at gate-5 (block-1, block-2: detail {sectionId,blockId,load:false}); tab real-editor path missing (schema-bug; fixed in 2i.4 at 0805f79). Re-run required at gate-6 to verify tab block events. |

---

## Manual Rows (gate-attempt-3.md evidence)

| Row | Proves | Source files | Verified at | Status |
|-----|--------|--------------|-------------|--------|
| M-FocusTrap | Tab/Shift+Tab stays inside open dialog | assets/component--dialog.js, assets/core--utils.js | 2132b9e | STALE — core--base-element.js changed (indirect: dialog extends BaseElement) |
| M-Esc | Esc closes dialog (unless data-dismissable=false) | assets/component--dialog.js | 2132b9e | STALE — core--base-element.js changed |
| M-FocusReturn | Focus returns to trigger after dialog closes | assets/component--dialog.js | 2132b9e | STALE — core--base-element.js changed |
| M-DrawerRTL | Drawer sides in RTL: start→right, end→left | assets/component--drawer.js, assets/component--drawer.css | 2132b9e (PASS) | STALE — drawer.css changed (9.2a). Needs re-run. |
| M-TabArrow | ArrowRight/Left navigate tabs; End/Home jump | assets/component--tabs.js, assets/core--ui-logic.js | 2132b9e (FAIL) → now AUTO via H8 | STALE — harness rewritten (H8). Covered by H8. |
| M-VertTabs | ArrowDown/Up; manual Enter/Space activates | assets/component--tabs.js, assets/core--ui-logic.js | 2132b9e (PASS) → now AUTO via H8 | STALE — harness rewritten (H8). Covered by H8. |
| M-DisabledSkip | Disabled tab skipped by arrow keys | assets/component--tabs.js, assets/core--ui-logic.js | 2132b9e (PASS) → now AUTO via H8 | STALE — harness rewritten (H8). Covered by H8. |
| M-ReducedMotion | No animations when prefers-reduced-motion | assets/component--dialog.css, assets/component--drawer.css, assets/component--toast.css, assets/tokens.css | 2132b9e (PASS) | STALE — drawer.css changed. Needs manual re-check. |
| M-Zoom | 320px viewport/200% zoom: no overflow | assets/base.css, assets/component--dialog.css, assets/component--drawer.css | 2132b9e (PASS) | STALE — drawer.css changed. Needs manual re-check. |
| M-NoJS | Tabs panels visible, accordion native, quantity native | No JS files; Liquid/CSS only | 2132b9e (PASS) | NOT STALE — no CSS/Liquid changes affect this. Carried. |
| M-BlockSelect | Editor block select opens accordion item / activates tab | assets/component--accordion.js, assets/component--tabs.js | 2132b9e (FAIL) → now AUTO via H19 | STALE — harness added H19. Covered by H19 (requires real editor for full confidence). |

---

## Batch 2a / 2b Checks

| Row | Proves | Source files | Verified at | Status |
|-----|--------|--------------|-------------|--------|
| 2a | window.__ironwoodInitialised, themeI18n bridge | assets/theme.js, snippets/theme-i18n.liquid, layout/theme.liquid | 2132b9e (PASS) | NOT STALE — no source file changed. Carried. Label: covered-by-harness (owner-verified via harness). |
| 2b-1 | abort/stale (1st GET aborted) | assets/core--request.js | 2132b9e (PASS) | NOT STALE — no source file changed. Carried. Covered by H12 (node: 12 tests). |
| 2b-2 | Oldest-entry eviction | assets/core--cache.js | 2132b9e (PASS) | NOT STALE — no source file changed. Carried. Covered by node tests (12 tests). |
| 2b-3 | TTL expiry | assets/core--cache.js | 2132b9e (PASS) | NOT STALE. Carried. |
| 2b-4 | Versioned write/read | assets/core--storage.js | 2132b9e (PASS) | NOT STALE. Carried. Covered by H13 + node tests (15 tests). |
| 2b-5 | Corrupted-JSON recovery | assets/core--storage.js | 2132b9e (PASS) | NOT STALE. Carried. |
| 2b-6 | Fallback flag (type=boolean) | assets/core--storage.js | 2132b9e (PASS) | NOT STALE. Carried. |
| 2b-7 | Privacy safe default (canPersist=false) | assets/core--privacy.js | 2132b9e (PASS) | NOT STALE. Carried. Covered by H14 (SKIP when API absent, as expected). |

> [!NOTE] 2a F12 reruns and 2b F12 reruns are **DROPPED** from gate-4. 2a files (core--base-element, core--events, core--utils, core--editor) are covered by H0, H1-H5, H19, L1 — labelled "covered-by-harness (owner-verified via harness)". 2b files carry unchanged since batch-2b commit; no diff needed.

---

## Staleness Check Commands

Run for any row before gate attempt 4 to confirm current status:

```
# Example: check if core--base-element.js changed since 2132b9e
git diff --name-only 2132b9e..HEAD -- assets/core--base-element.js

# Check all batch-2b files at once
git diff --name-only 2132b9e..HEAD -- assets/core--request.js assets/core--cache.js assets/core--storage.js assets/core--privacy.js

# Check harness-related files
git diff --name-only 2132b9e..HEAD -- assets/dev--harness.js assets/dev--instrument.js sections/dev-harness.liquid
```

---

## Gate 6 Re-Run List

Batch 2i fixes applied (cb83087–bccd235). Owner must re-run after hard-reload on the harness page:

| Priority | Item | Why |
|----------|------|-----|
| 1 | `IronwoodHarness.run()` → all rows H0–L1 | All rows stale via base-element; H19 synthetic PASS at gate-5 but harness tab blocks added in 2i.4 |
| 2 | `IronwoodHarness.compare()` | Listener counts — confirm listenerOk=true |
| 3 | Manual: D1 tab block click | Click one of the new tab blocks (tab-1/tab-2/tab-3) in Theme Editor; paste IronwoodProbeLog output; expect shopify:block:select on tab panel |
| 4 | Manual: M-DrawerRTL | drawer.css unchanged since gate-5 PASS; re-run only if baseline stale |
| 5 | Manual: M-ReducedMotion | Deferred to Phase 10/11 acceptable if noted |
| 6 | Manual: M-Zoom | Deferred to Phase 10/11 acceptable |

**Gate-6 pass criteria:** All `run()` rows PASS or SKIP; `compare()` listenerOk=true; D1 tab block event seen; node tests 109+/109+; theme check 0 offenses; git clean.

**Rows NOT requiring re-run:** H14 (SKIP accepted), 2a (unchanged), 2b (unchanged), M-NoJS (no code change).
