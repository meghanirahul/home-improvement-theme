# Verification Ledger — Phase 2

**Purpose:** Track which harness row proves which behaviour, the source files it covers,
and whether the check is current or stale.

**Staleness rule:** A row is STALE iff
```
git diff --name-only <verified-at-hash>..HEAD -- <its source files>
```
is non-empty. Only STALE or FAILED rows are re-run at the next gate.

**Current HEAD:** 3ee2519 (2k.5)
**Gate-3 baseline hash:** 2132b9e
**Gate-4 fail hash:** 7dc21a8
**Gate-5 fail hash:** 58a5862 (tab real-editor path missing; schema-bug fixed in 2i.4)
**Gate-6 run 2:** owner-run evidence on dirty tree (verified-hash n/a, store demo-zzhohmdk; see `docs/qa-evidence/gate-attempt-6-run2.md`)
**Batch-2H fixes:** 2c39404 (10.2 drawer CSS), fd55549 (11.2 harness blocks), 3b30784 (11.1 probe), 0c16db7 (10.3+11.3+12)
**Batch-2I fixes:** cb83087 (2i.2 firstSelectedIndex), 96a5321 (2i.3 tabs init-apply), 0805f79 (2i.4 harness tab blocks), bccd235 (2i.5 contract-attrs vacuous guard)
**Batch-2K fixes:** bf3b638 (2k.0 spec), 1a14aaa (2k.1 run2 evidence), a0b350c (2k.1b Option B spec), ef1eb96 (2k.2 listener logic + tests), a0e2cea (2k.3 instrument stack groups), 2f3d807 (2k.4 L1 classification), 3ee2519 (2k.5 H18e)

---

## Automated Harness Rows (run() output)

| Row | Proves | Source files (incl. core deps) | Verified at | Status |
|-----|--------|-------------------------------|-------------|--------|
| H0 | All 7 components upgrade (data-*-upgraded) | assets/core--base-element.js, assets/component--dialog.js, assets/component--drawer.js, assets/component--accordion.js, assets/component--tabs.js, assets/component--quantity-selector.js, assets/component--toast.js, assets/component--loading-indicator.js | n/a (dirty tree) | PASS -- owner-run evidence on dirty tree (verified-hash n/a; `docs/qa-evidence/gate-attempt-6-run2.md`) |
| H1 | Dialog focus-return after close | assets/component--dialog.js, assets/core--base-element.js, assets/core--utils.js | n/a (dirty tree) | PASS -- owner-run evidence on dirty tree (verified-hash n/a; `gate-attempt-6-run2.md`) |
| H2 | Nested scroll-lock: outer/inner/release | assets/component--dialog.js, assets/core--base-element.js | n/a (dirty tree) | PASS -- owner-run evidence on dirty tree (verified-hash n/a; `gate-attempt-6-run2.md`) |
| H3 | Remove open dialog releases scroll-lock | assets/component--dialog.js, assets/core--base-element.js | n/a (dirty tree) | PASS -- owner-run evidence on dirty tree (verified-hash n/a; `gate-attempt-6-run2.md`) |
| H4 | Non-dismissable dialog ignores Esc/backdrop | assets/component--dialog.js, assets/core--base-element.js | n/a (dirty tree) | PASS -- owner-run evidence on dirty tree (verified-hash n/a; `gate-attempt-6-run2.md`) |
| H5 | Backdrop click closes; non-dismissable keeps open | assets/component--dialog.js, assets/core--base-element.js | n/a (dirty tree) | PASS -- owner-run evidence on dirty tree (verified-hash n/a; `gate-attempt-6-run2.md`) |
| H6 | Drawer side=end: LTR panel right half, RTL panel left half | assets/component--drawer.js, assets/component--drawer.css, assets/core--base-element.js | n/a (dirty tree) | PASS -- owner-run evidence on dirty tree (LTR left=1305, RTL right=441, vw=1745; verified-hash n/a; `gate-attempt-6-run2.md`) |
| H7 | Accordion single-open: opening B closes A | assets/component--accordion.js, assets/core--ui-logic.js, assets/core--base-element.js | n/a (dirty tree) | PASS -- owner-run evidence on dirty tree (verified-hash n/a; `gate-attempt-6-run2.md`) |
| H8 | Tab keyboard: ArrowRight/Left/End/Home (H-auto LTR+RTL); ArrowDown/Up/Enter/disabled-skip (V-manual) | assets/component--tabs.js, assets/core--ui-logic.js, assets/core--base-element.js, assets/dev--harness.js | n/a (dirty tree) -> 3ee2519 | STALE -- PASS at gate-6 run 2 (verified-hash n/a), then `assets/dev--harness.js` changed in 2k.4/2k.5. |
| H9 | Quantity: max-disable, clamp, restore | assets/component--quantity-selector.js, assets/core--ui-logic.js, assets/core--base-element.js | n/a (dirty tree) | PASS -- owner-run evidence on dirty tree (verified-hash n/a; `gate-attempt-6-run2.md`) |
| H10 | Toast: max-3, dedupe, short-timeout, error-persists after zero-clear | assets/component--toast.js, assets/core--ui-logic.js, assets/core--base-element.js, assets/dev--harness.js | n/a (dirty tree) -> 3ee2519 | STALE -- PASS at gate-6 run 2 (verified-hash n/a; defect 12a deferred to Phase 3), then `assets/dev--harness.js` changed in 2k.4/2k.5. |
| H11 | setBusy/clearBusy multi-owner counter | assets/core--utils.js, assets/core--base-element.js | n/a (dirty tree) | PASS -- owner-run evidence on dirty tree (verified-hash n/a; `gate-attempt-6-run2.md`) |
| H12 | Request: abort-stale, 404, HTML-200, timeout, non-JSON | assets/core--request.js, assets/core--base-element.js | n/a (dirty tree) | PASS -- owner-run evidence on dirty tree (verified-hash n/a; `gate-attempt-6-run2.md`) |
| H13 | Storage: namespaced read/write, corrupted-JSON recovery, fallback flag | assets/core--storage.js, assets/core--base-element.js | n/a (dirty tree) | PASS -- owner-run evidence on dirty tree (verified-hash n/a; `gate-attempt-6-run2.md`) |
| H14 | Privacy: canPersist=false when API absent | assets/core--privacy.js | 2132b9e | NOT STALE -- SKIP accepted (privacy API absent in dev; mocked consent covered by `tests/node/core-privacy.test.mjs`). |
| H15 | Dialog rebind after detach+reappend | assets/component--dialog.js, assets/core--base-element.js | n/a (dirty tree) | PASS -- owner-run evidence on dirty tree (verified-hash n/a; `gate-attempt-6-run2.md`) |
| H16 | Toast dismissed-once: TOAST_DISMISSED fires exactly 1x per toast | assets/component--toast.js, assets/core--events.js, assets/core--base-element.js | n/a (dirty tree) | PASS -- owner-run evidence on dirty tree (verified-hash n/a; `gate-attempt-6-run2.md`) |
| H17 | Delegated trigger re-render: trigger added after section re-render opens dialog | assets/component--dialog.js, assets/core--base-element.js | n/a (dirty tree) | PASS -- owner-run evidence on dirty tree (verified-hash n/a; `gate-attempt-6-run2.md`) |
| H18 | Instrument self-test: signal-counted, abort-decremented, manual-counted, removeEventListener-decremented | assets/dev--instrument.js, assets/dev--harness.js | n/a (dirty tree) -> 3ee2519 | STALE -- PASS at gate-6 run 2 (verified-hash n/a), then `assets/dev--instrument.js` (2k.3) and `assets/dev--harness.js` (2k.4/2k.5) changed. |
| H18e | Classifier self-test: custom ironwood:h18e listener classified theme, count=1 -> 0, unmatchedRemovals unchanged | assets/dev--instrument.js, assets/dev--harness.js, assets/dev--listener-logic.js | NEW (3ee2519) | STALE / UNVERIFIED -- added in 2k.5; must run at gate 7. |
| H19 | Block select/deselect: accordion opens item; tab activates panel; deselect restores; H19c pre-upgrade | assets/component--accordion.js, assets/component--tabs.js, assets/core--base-element.js, assets/dev--harness.js, sections/dev-harness.liquid | n/a (dirty tree) -> 3ee2519 | STALE -- PASS at gate-6 run 2 (verified-hash n/a), then `assets/dev--harness.js` changed in 2k.4/2k.5. |
| L1 | Leak simulation: 3x section-reload, theme+unknown delta == 0 (foreign reported informational) | assets/core--base-element.js, assets/dev--harness.js, assets/dev--instrument.js, assets/dev--listener-logic.js, sections/dev-harness.liquid | n/a (dirty tree) -> 3ee2519 | STALE / FAIL -- gate-6 run 2 FAIL (INSTRUMENT/ENV-suspect, `visibilitychange:+94`), 2k.3/2k.4 re-run pending at gate 7. |

---

## compare() Leak Check

| Row | Proves | Source files | Verified at | Status |
|-----|--------|--------------|-------------|--------|
| compare() | No positive per-key listener delta after full run() | assets/dev--instrument.js, assets/core--base-element.js, assets/dev--harness.js | 2132b9e (FAIL: totalDelta=88) -> 3ee2519 | STALE -- `assets/dev--instrument.js` (2k.3) and `assets/dev--harness.js` (2k.4/2k.5) changed. Must run at gate 7. |

---

## Design-Mode Probe (Batch-2H addition)

| Row | Proves | Source files | Verified at | Status |
|-----|--------|--------------|-------------|--------|
| D1 | Real-editor block click: shopify:block:select fires; accordion opens; horizontal tabs activate; IronwoodProbeLog shows event | assets/dev--instrument.js, assets/component--accordion.js, assets/component--tabs.js, sections/dev-harness.liquid | n/a (dirty tree) -> a0e2cea | STALE -- PASS owner-verified (manual) at gate-6 run 2 (verified-hash n/a; full probe text in `docs/qa-evidence/gate-attempt-6-run2.md`, accordion block-3 opened, tab-2 activated, tab blocks 1-3 active), then `assets/dev--instrument.js` changed in 2k.3. |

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

## Gate 7 Re-Run List (STALE after 2k.3-2k.5)

Every row listing `assets/dev--harness.js`, `assets/dev--instrument.js`, or `sections/dev-harness.liquid` is STALE after 2k.3-2k.5 (and gate-6 run 2 ran on a dirty tree, verified-hash n/a):

| Priority | Item | Why |
|----------|------|-----|
| 1 | `IronwoodHarness.run()` (STALE/FAIL/NEW: H8, H10, H18, H18e, H19, L1; plus clean-hash confirmation for H0-H7, H9, H11-H13, H15-H17) | `dev--instrument.js` (2k.3) and `dev--harness.js` (2k.4/2k.5) changed; L1 failed at gate-6 run 2 |
| 2 | `IronwoodHarness.compare()` | STALE (`dev--instrument.js`, `dev--harness.js` changed) |
| 3 | Manual: D1 design-mode probe | STALE (`dev--instrument.js` changed in 2k.3) |

**Gate-7 pass criteria:** All `run()` rows PASS or accepted SKIP (`H14`); `H18e` PASS; `L1` PASS (`theme-origin:+0 | unknown:+0`); `compare()` PASS; D1 probe text recorded on clean hash; node tests 122/122 PASS; `shopify theme check` 0 offenses; git clean.
