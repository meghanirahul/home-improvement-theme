# Verification Ledger — Phase 2

**Purpose:** Track which harness row proves which behaviour, the source files it covers,
and whether the check is current or stale.

**Staleness rule:** A row is STALE iff
```
git diff --name-only <verified-at-hash>..HEAD -- <its source files>
```
is non-empty. Only STALE or FAILED rows are re-run at the next gate.

**Current HEAD:** 4faf76e (2n)
**Gate-3 baseline hash:** 2132b9e
**Gate-4 fail hash:** 7dc21a8
**Gate-5 fail hash:** 58a5862 (tab real-editor path missing; schema-bug fixed in 2i.4)
**Gate-6 run 2:** owner-run evidence on dirty tree (verified-hash n/a, store demo-zzhohmdk; see `docs/qa-evidence/gate-attempt-6-run2.md`)
**Gate-7 hash:** f2f7852 (clean pushed tree, store demo-zzhohmdk, dev theme 192323944647; see `docs/qa-evidence/gate-attempt-7.md`)
**Gate-8 hash:** a5d6fa8 (clean pushed tree, Run A demo-zzhohmdk vw=1745 + Run B theme-dev-frptbhox vw=1920; see `docs/qa-evidence/gate-attempt-8.md`)
**Gate-9 hash:** 4faf76e (store theme-dev-frptbhox, vw=1920; PASS 22/22, 1 SKIP; see `docs/qa-evidence/gate-attempt-9.md`)
**Batch-2H fixes:** 2c39404 (10.2 drawer CSS), fd55549 (11.2 harness blocks), 3b30784 (11.1 probe), 0c16db7 (10.3+11.3+12)
**Batch-2I fixes:** cb83087 (2i.2 firstSelectedIndex), 96a5321 (2i.3 tabs init-apply), 0805f79 (2i.4 harness tab blocks), bccd235 (2i.5 contract-attrs vacuous guard)
**Batch-2K fixes:** bf3b638 (2k.0 spec), 1a14aaa (2k.1 run2 evidence), a0b350c (2k.1b Option B spec), ef1eb96 (2k.2 listener logic + tests), a0e2cea (2k.3 instrument stack groups), 2f3d807 (2k.4 L1 classification), 3ee2519 (2k.5 H18e), f2f7852 (2k.6 docs)
**Batch-2L fixes:** 46c80ba (2l.0 spec), b36da47 (2l.1 gate-attempt-7.md), ab80ba1 (2l.2 registrar-based classifyStack + 8 tests), 12901bd (2l.3 L1 detail)
**Batch-2M fixes:** 21aa70b (2m.0 spec), b7166e7 (2m.1 gate-attempt-8.md), 29e5c5e (2m.2 diffByOrigin + 8 tests), bc8fca3 (2m.3 L1 diffByOrigin + vacuity guard), ab8a520 (2m.4 H18f positive control)

---

## Automated Harness Rows (run() output)

| Row | Proves | Source files (incl. core deps) | Verified at | Status |
|-----|--------|-------------------------------|-------------|--------|
| H0 | All 7 components upgrade (data-*-upgraded) | assets/core--base-element.js, assets/component--dialog.js, assets/component--drawer.js, assets/component--accordion.js, assets/component--tabs.js, assets/component--quantity-selector.js, assets/component--toast.js, assets/component--loading-indicator.js | 4faf76e | PASS -- NOT STALE, owner-verified (manual) (gate-9, `docs/qa-evidence/gate-attempt-9.md`) |
| H1 | Dialog focus-return after close | assets/component--dialog.js, assets/core--base-element.js, assets/core--utils.js | 4faf76e | PASS -- NOT STALE, owner-verified (manual) (gate-9, `gate-attempt-9.md`) |
| H2 | Nested scroll-lock: outer/inner/release | assets/component--dialog.js, assets/core--base-element.js | 4faf76e | PASS -- NOT STALE, owner-verified (manual) (gate-9, `gate-attempt-9.md`) |
| H3 | Remove open dialog releases scroll-lock | assets/component--dialog.js, assets/core--base-element.js | 4faf76e | PASS -- NOT STALE, owner-verified (manual) (gate-9, `gate-attempt-9.md`) |
| H4 | Non-dismissable dialog ignores Esc/backdrop | assets/component--dialog.js, assets/core--base-element.js | 4faf76e | PASS -- NOT STALE, owner-verified (manual) (gate-9, `gate-attempt-9.md`) |
| H5 | Backdrop click closes; non-dismissable keeps open | assets/component--dialog.js, assets/core--base-element.js | 4faf76e | PASS -- NOT STALE, owner-verified (manual) (gate-9, `gate-attempt-9.md`) |
| H6 | Drawer side=end: LTR panel right half, RTL panel left half | assets/component--drawer.js, assets/component--drawer.css, assets/core--base-element.js | 4faf76e | PASS -- NOT STALE, owner-verified (manual) (gate-9: LTR left=1479 vw=1920 >=959; RTL right=441 <=961; `gate-attempt-9.md`) |
| H7 | Accordion single-open: opening B closes A | assets/component--accordion.js, assets/core--ui-logic.js, assets/core--base-element.js | 4faf76e | PASS -- NOT STALE, owner-verified (manual) (gate-9, `gate-attempt-9.md`) |
| H8 | Tab keyboard: ArrowRight/Left/End/Home (H-auto LTR+RTL); ArrowDown/Up/Enter/disabled-skip (V-manual) | assets/component--tabs.js, assets/core--ui-logic.js, assets/core--base-element.js, assets/dev--harness.js | 4faf76e | PASS -- NOT STALE, owner-verified (manual) (gate-9, `gate-attempt-9.md`) |
| H9 | Quantity: max-disable, clamp, restore | assets/component--quantity-selector.js, assets/core--ui-logic.js, assets/core--base-element.js | 4faf76e | PASS -- NOT STALE, owner-verified (manual) (gate-9, `gate-attempt-9.md`) |
| H10 | Toast: max-3, dedupe, short-timeout, error-persists after zero-clear | assets/component--toast.js, assets/core--ui-logic.js, assets/core--base-element.js, assets/dev--harness.js | 4faf76e | PASS -- NOT STALE, owner-verified (manual) (gate-9, detail prints `type:?`, defect 12a deferred; `gate-attempt-9.md`) |
| H11 | setBusy/clearBusy multi-owner counter | assets/core--utils.js, assets/core--base-element.js | 4faf76e | PASS -- NOT STALE, owner-verified (manual) (gate-9, `gate-attempt-9.md`) |
| H12 | Request: abort-stale, 404, HTML-200, timeout, non-JSON | assets/core--request.js, assets/core--base-element.js | 4faf76e | PASS -- NOT STALE, owner-verified (manual) (gate-9, `gate-attempt-9.md`) |
| H13 | Storage: namespaced read/write, corrupted-JSON recovery, fallback flag | assets/core--storage.js, assets/core--base-element.js | 4faf76e | PASS -- NOT STALE, owner-verified (manual) (gate-9, `gate-attempt-9.md`) |
| H14 | Privacy: canPersist=false when API absent | assets/core--privacy.js | 4faf76e | SKIP accepted (privacy API absent in dev; mocked consent covered by `tests/node/core-privacy.test.mjs`). |
| H15 | Dialog rebind after detach+reappend | assets/component--dialog.js, assets/core--base-element.js | 4faf76e | PASS -- NOT STALE, owner-verified (manual) (gate-9, `gate-attempt-9.md`) |
| H16 | Toast dismissed-once: TOAST_DISMISSED fires exactly 1x per toast | assets/component--toast.js, assets/core--events.js, assets/core--base-element.js | 4faf76e | PASS -- NOT STALE, owner-verified (manual) (gate-9, `gate-attempt-9.md`) |
| H17 | Delegated trigger re-render: trigger added after section re-render opens dialog | assets/component--dialog.js, assets/core--base-element.js | 4faf76e | PASS -- NOT STALE, owner-verified (manual) (gate-9, `gate-attempt-9.md`) |
| H18 | Instrument self-test: signal-counted, abort-decremented, manual-counted, removeEventListener-decremented | assets/dev--instrument.js, assets/dev--harness.js | 4faf76e | PASS -- NOT STALE, owner-verified (manual) (gate-9, `gate-attempt-9.md`) |
| H18e | Classifier self-test: custom ironwood:h18e listener classified theme, count=1 -> 0, unmatchedRemovals unchanged | assets/dev--instrument.js, assets/dev--harness.js, assets/dev--listener-logic.js | 4faf76e | PASS -- NOT STALE, owner-verified (manual) (gate-9: `addedOk:true(origin:theme) removedOk:true unmatchedOk:true`; `gate-attempt-9.md`) |
| H18f | L1 positive control: diffByOrigin sees +2 growth on ironwood:h18f and returns to 0 after removal | assets/dev--instrument.js, assets/dev--harness.js, assets/dev--listener-logic.js | 4faf76e | PASS -- NOT STALE, owner-verified (manual) (gate-9: `d1.theme.net:2 d2.theme.net:0 unmatched:0->0`; `gate-attempt-9.md`) |
| H19 | Block select/deselect: accordion opens item; tab activates panel; deselect restores; H19c pre-upgrade | assets/component--accordion.js, assets/component--tabs.js, assets/core--base-element.js, assets/dev--harness.js, sections/dev-harness.liquid | 4faf76e | PASS -- NOT STALE, owner-verified (manual) (gate-9: `accOpened:true accLoad:true sibClosed:true desel:true tabActivated:true h19c:true`; `gate-attempt-9.md`) |
| L1 | Leak simulation: 3x section-reload, net per event key per origin bucket (`diffByOrigin`), vacuity guard | assets/core--base-element.js, assets/dev--harness.js, assets/dev--instrument.js, assets/dev--listener-logic.js, sections/dev-harness.liquid | 4faf76e | PASS -- NOT STALE, owner-verified (manual) (gate-9: `theme-origin:+0 (live 28->27) \| unknown:+0 (live 1->1) \| foreign-via-theme:+0 \| foreign-other:+0`; `gate-attempt-9.md`) |

---

## compare() Leak Check

| Row | Proves | Source files | Verified at | Status |
|-----|--------|--------------|-------------|--------|
| compare() | No positive per-key listener delta after full run() | assets/dev--instrument.js, assets/core--base-element.js, assets/dev--harness.js | 2132b9e (FAIL: totalDelta=88) -> 4faf76e | STALE -- not a gate item (`assets/dev--harness.js` changed through 2n). |

---

## Design-Mode Probe (Batch-2H addition)

| Row | Proves | Source files | Verified at | Status |
|-----|--------|--------------|-------------|--------|
| D1 | Real-editor block click: shopify:block:select fires; accordion opens; horizontal tabs activate; IronwoodProbeLog shows event | assets/dev--instrument.js, assets/component--accordion.js, assets/component--tabs.js, sections/dev-harness.liquid | f2f7852 | PASS -- NOT STALE, owner-verified (manual) at gate-7 (`docs/qa-evidence/gate-attempt-7.md`; full probe text 10:09:57-10:10:05; `git diff --name-only f2f7852..HEAD -- assets/dev--instrument.js assets/component--accordion.js assets/component--tabs.js sections/dev-harness.liquid` is empty, stays valid only while those files are unchanged). |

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
| M-WpmGrowth | Informational: in a clean browser profile, check whether Shopify wpm visibilitychange listener growth also occurs on stock Dawn; report only, theme cannot fix it. | Storefront / platform script (wpm) | Phase 10 | Deferred to Phase 10 checklist (informational only). |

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

## Gate 9 Status (CLOSED -- 2026-12-20, hash 4faf76e)

Gate attempt 9 PASSED (`docs/qa-evidence/gate-attempt-9.md`, owner-verified (manual)). All automated harness rows H0-H13, H15-H19, H18e, H18f, L1 are PASS (NOT STALE); H14 SKIP accepted; D1 PASS carried from `f2f7852` (empty diff proof).

**STALE rows remaining (not blocking Phase 2 FUNCTIONALLY_VERIFIED):**
- `compare()` (not a gate item)
- `M-FocusTrap`, `M-Esc`, `M-FocusReturn`, `M-DrawerRTL`, `M-TabArrow`, `M-VertTabs`, `M-DisabledSkip`, `M-BlockSelect` (manual gate-3 rows; core behavior covered by H1-H8, H19)
- `M-ReducedMotion`, `M-Zoom`, `M-WpmGrowth` (deferred to Phase 10 checklist; informational)

**Deferred:** defect 12a (`H10` prints `type:?`; fix with next unavoidable `dev--harness.js` edit); `M-ReducedMotion`, `M-Zoom`, `M-WpmGrowth` (Phase 10); `H14` SKIP accepted; `compare()` not a gate item.

---

## Phase 3 Rows (BATCH-3A -- UNVERIFIED until owner checks)

| Row | Proves | Source files | Verified at | Status |
|-----|--------|--------------|-------------|--------|
| 3.1 | Announcement bar renders in header-group with `.page-width`, tokens, RTL CSS, no overflow | sections/announcement-bar.liquid, assets/section--announcement-bar.css | 7da1858 | UNVERIFIED (owner check pending; browser subagent shots in `docs/qa-evidence/phase3/shell-{360x800,768x1024,1440x900}.png`: 15.6:1 contrast, no clipping/overflow) |
| 3.2 | Header renders logo, desktop nav, search/account/cart (real `cart.item_count`), sticky, tokens, RTL CSS | sections/header.liquid, assets/section--header.css | 6e30277 | UNVERIFIED (owner check pending; browser subagent shots saved; findings: active link `#B87333` on `#F5F2EE` 3.4:1 <4.5:1 AA, desktop nav 20px left shift, mobile row divider inset; unrelated `shop.app` CSP console error) |
