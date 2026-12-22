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

## Phase 3 Rows (BATCH-3A / 3B — agent screenshots 2026-12-20, owner confirmation pending)

| Row | Proves | Source files | Verified at | Status |
|-----|--------|--------------|-------------|--------|
| 3.1 | Announcement bar renders in header-group with `.page-width`, tokens, RTL CSS, no overflow | sections/announcement-bar.liquid, assets/section--announcement-bar.css | 553761b | VISUALLY_VERIFIED (agent screenshots, owner confirmation pending): `docs/qa-evidence/phase3/f-header-{360x800,768x1024,1440x900,1920x1080}.png` |
| 3.2 | Header logo, desktop nav (0.00px drift), search/account/cart (`cart.item_count`), sticky, AA text w/ copper underline (D1), full-bleed mobile divider (D3), desktop toggle hidden (D2) | sections/header.liquid, assets/section--header.css | 553761b (D1 `5315ed5`, D3 `0b91989`, D2 `553761b`) | VISUALLY_VERIFIED (agent screenshots, owner confirmation pending): `f-header-{360x800,768x1024,1440x900,1920x1080}.png`, `f-header-focus-1440x900.png`, `f-header-focus-icon-1440x900.png`. All 7 desktop header controls show `2px solid rgb(26,26,26)` `:focus-visible` ring. |
| 3.3 | Mobile nav drawer via `ironwood-drawer` (`data-side="start"`) + `ironwood-accordion`, no-JS fallback row | snippets/mobile-nav-drawer.liquid, assets/component--mobile-nav.css, assets/component--drawer.css, sections/header.liquid, assets/section--header.css | 5402d19 (header CSS `553761b`) | VISUALLY_VERIFIED (agent screenshots; owner confirmation pending): `g-drawer-360x800-ltr.png`, `g-drawer-360x800-rtl-harness.png`. `get_css_styles` on `dialog` confirms `padding:0px`, `border-width:0px`, `margin:0px`, `max-inline-size:360px`, `max-block-size:800px` in LTR & RTL; Esc returns focus to `button "Menu"`. Caveats: (1) `critical.css:57` gives opaque `rgb(245,242,238)` bg + UA `display:block` (missing from `component--drawer.css`); (2) harness RTL shot shows double chevron because `component--accordion.css:40` `summary::after` collides with `.mobile-nav__chevron`; (3) harness at `vw=360` = `21 PASS / 1 FAIL (H6) / 1 SKIP (H14)` because `--drawer-size:24rem` (384px) > `360px`. `evaluate_script` denied, so rects/className N/A. |
| 3.4 | Desktop mega menu disclosure (`<button aria-expanded aria-controls>`), Escape/outside/focusout, promo block, `nextMenuState` | assets/component--mega-menu.js, assets/component--mega-menu.css, snippets/mega-menu.liquid, assets/core--ui-logic.js, tests/node/ui-logic-3a.test.mjs, sections/header.liquid | fc0a59c | CODE_WRITTEN / UNVERIFIED — 3C.5 hover/keyboard/Escape/outside-click checks & `g-` mega-menu screenshots not run (browser subagent hit `429 RESOURCE_EXHAUSTED` before Batch B; `evaluate_script` also denied); 6/6 node tests pass. |
| 3.5 | Footer blocks (`link_list`/`text`/`newsletter` native customer form), social settings, payment icons, gated localization forms | sections/footer.liquid, assets/section--footer.css, snippets/localization-form.liquid, sections/footer-group.json | 6d9b859 (section `b574a43`) | VISUALLY_VERIFIED layout/localization/payments/copyright (3B agent screenshots, owner confirmation pending). **Default blocks & newsletter:** INTEGRATED (`6d9b859` adds `text`, 2×`link_list`, `newsletter` to `sections/footer-group.json`); 1440/360 render & `test+ironwood@example.com` submit UNVERIFIED (browser subagent hit `429 RESOURCE_EXHAUSTED` before Batch B). |

### D2 Alignment Probe & Fix (`553761b`, 2026-12-20, `http://127.0.0.1:9292/`)

- **Expected alignment:** `docs/BATCH-3A-SPEC.md:65` (scoped `.header*` responsive layout) and `assets/section--header.css:72-79` (`.header__nav { justify-content: center; flex: 1 1 auto; }`).
- **Root-cause classification (pre-fix):**
  1. **Cascade/source-order bug (visible mobile toggle on desktop):** `assets/section--header.css:128-134` (`.header__menu-toggle { display: none; }`) overridden by `assets/section--header.css:136-140` (`.header__icon { display: inline-flex; }`, same `(0,1,0)` specificity, later order) on `sections/header.liquid:34` (`class="header__icon header__menu-toggle"`). Toggle rendered `44px + 12px gap = 56px`, shifting `primaryNav.centerX` `+7.78px` LTR / `-7.78px` RTL.
  2. **Flex asymmetric track centering (original ~20px left drift):** `assets/section--header.css:20-26` + `:72-79` (`display: flex; justify-content: space-between;` + `flex: 1 1 auto`). With `logo=99.56px` vs `actionsGroup=140px`, hiding the toggle leaves `(99.56-140)/2 = -20.22px` drift left of `container.centerX`.
  3. **E2 `overflow-x` (`0b91989`):** NOT the cause (computed `overflow-x: visible` at 1440 & 1920). **Padding/margin asymmetry:** NONE (`margin-inline: 80px/80px`, `padding-inline: 40px/40px`). **Scrollbar:** `0px` at 1440, `15px` at 1920 pre-fix (`clientWidth: 1905`, `scrollWidth: 1906`), `0px` post-fix.
- **Pre-fix vs Post-fix values (`px`):**

| Config | Pre `clientWidth` / `scrollWidth` | Pre `menuToggle` | Pre `container` (L / R / W / CX) | Pre `logo` (L / R / W) | Pre `primaryNav` (L / R / W / CX) | Pre `first` / `last` nav item | Pre `actions` (L / R / W) | Post `menuToggle` | Post `container` CX | Post `primaryNav` (L / R / W / CX) | Post `grid-template-columns` |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1440x900 LTR | 1440 / 1440 | `flex`, 44 | 80 / 1360 / 1280 / 720 | 176 / 275.56 / 99.56 | 287.56 / 1168 / 880.44 / **727.78** | 641.02..678.59 / 765.97..814.55 | 1180 / 1320 / 140 | `none`, 0 | 720 | 633.24 / 806.76 / 173.53 / **720** (0.00px) | `501.237px 173.525px 501.237px` |
| 1440x900 RTL | 1440 / 1440 | `flex`, 44 | 80 / 1360 / 1280 / 720 | 1164.44 / 1264 / 99.56 | 272 / 1152.44 / 880.44 / **712.22** | 761.41..798.98 / 625.45..674.03 | 120 / 260 / 140 | `none`, 0 | 720 | 633.24 / 806.76 / 173.53 / **720** (0.00px) | `501.237px 173.525px 501.237px` |
| 1920x1080 LTR | 1905 / 1906 | `flex`, 44 | 312.5 / 1592.5 / 1280 / 952.5 | 408.5 / 508.06 / 99.56 | 520.06 / 1400.5 / 880.44 / **960.28** | 873.52..911.09 / 998.47..1047.05 | 1412.5 / 1552.5 / 140 | `none`, 0 | 960 | 873.23 / 1046.77 / 173.53 / **960** (0.00px) | `501.234px 173.531px 501.234px` |
| 1920x1080 RTL | 1905 / 1906 | `flex`, 44 | 312.5 / 1592.5 / 1280 / 952.5 | 1396.94 / 1496.5 / 99.56 | 504.5 / 1384.94 / 880.44 / **944.72** | 993.91..1031.48 / 857.95..906.53 | 352.5 / 492.5 / 140 | `none`, 0 | 960 | 873.23 / 1046.77 / 173.53 / **960** (0.00px) | `501.234px 173.531px 501.234px` |

- Post-fix `scrollWidth === clientWidth` (`1440/1440`, `1920/1920`, `overflowElements: []`); `overflow-x/y: visible`, `primaryNav` `margin/padding-inline: 0px`, `container` `padding-inline: 40px/40px`, `margin-inline: 80px` (1440) / `320px` (1920).

### D0 Read-Only Findings (2026-12-20)

- **CLI version:** `shopify version` = `5.2.8` (no separate theme-check version printed).
- **4 known `UnusedDocParam` warnings** (`snippets/responsive-image.liquid`, 62 files inspected, 4 warnings):
  - `12  @param {string} [widths]` — `The parameter 'widths' is never passed to this snippet.`
  - `15  @param {string} [fit]` — `The parameter 'fit' is never passed to this snippet.`
  - `16  @param {string} [class]` — `The parameter 'class' is never passed to this snippet.`
  - `17  @param {string} [alt]` — `The parameter 'alt' is never passed to this snippet.`
- **`section--*` asset prefix documented?** YES: `.agents/rules/css-tokens.md:20`, `docs/ARCHITECTURE-DECISIONS.md:36`, `docs/BATCH-3A-SPEC.md:45,65,119`, `docs/JAVASCRIPT-ARCHITECTURE.md:28`, `docs/WEB-COMPONENTS.md:135`.
- **Status vs screenshots (`docs/qa-evidence/phase3/`):** `IMPLEMENTATION-STATUS.md` does NOT claim `VISUALLY_VERIFIED` (keeps 3.1/3.2 at `CODE_WRITTEN`/`UNVERIFIED`), consistent with the saved shots (`shell-{360x800,768x1024,1440x900}.png` timestamped `12/20/2026 12:12`, pre-D1/D3/E1-E3). Note: those 3 shots visibly show the old unstyled footer stub and omit 1920x1080, 390x844, 430x932, 1024x768, RTL, drawer, and mega menu.

### BATCH-3A Self-Audit Table (3.1-3.5)

| Item | Acceptance Criterion | Evidence (`file:line`) |
|---|---|---|
| 3.1 | `role="region"` + localized `aria-label`, empty `text` renders nothing | `sections/announcement-bar.liquid:6,11-12` |
| 3.1 | Tokens, logical props, `:focus-visible`, reduced motion | `assets/section--announcement-bar.css:8-10,16,24,37,45-48` |
| 3.2 | `<header>` + `<nav aria-label>`, `aria-current="page"`, live `cart.item_count`, eager LCP logo | `sections/header.liquid:25,53-54,71,78,100,122-125` |
| 3.2 | D1 AA contrast text `inherit` (15.60:1) + copper underline (3.40:1 >=3:1) | `assets/section--header.css:99,106-108` |
| 3.2 | D3 full-bleed mobile row divider | `assets/section--header.css:202-222` |
| 3.2 | D2 desktop nav alignment probe/fix | DONE (`553761b`, 0.00px drift at 1440/1920 LTR+RTL; mobile toggle hidden on desktop) |
| 3.3 | Uses `ironwood-drawer` (`data-side="start"`) + `ironwood-accordion`, empty menu renders nothing | `snippets/mobile-nav-drawer.liquid:7,14-15,32` |
| 3.3 | Trigger button (`data-dialog-open`, `aria-controls`, `aria-haspopup`) | `sections/header.liquid:32-40` |
| 3.3 | Progressive enhancement (no-JS row stays visible until drawer upgrades) | `assets/section--header.css:187-200` |
| 3.4 | Disclosure `<button aria-expanded aria-controls>` + sibling `<a href>` fallback | `sections/header.liquid:74-96` |
| 3.4 | Escape focus return, outside click, focusout, editor events, `nextMenuState` | `assets/component--mega-menu.js:20,46-79,98-106`, `assets/core--ui-logic.js:268-276` |
| 3.4 | 3-level links + optional promo block via `responsive-image`, no hover-only, reduced motion | `snippets/mega-menu.liquid:29-76`, `assets/component--mega-menu.css:172-179` |
| 3.5 | Blocks (`link_list`, `text`, `newsletter` via native `{% form 'customer' %}`), empty renders nothing | `sections/footer.liquid:26-112` |
| 3.5 | Social links from global settings, `shop.enabled_payment_types` | `sections/footer.liquid:10-16,117-136,144-149` |
| 3.5 | Native `{% form 'localization' %}` gated on `available_countries`/`languages.size > 1` | `snippets/localization-form.liquid:9-18,23-77` |
| 3.5 | Tokens, logical props, reduced motion, no `!important` | `assets/section--footer.css:8-11,17,199,235-242` |

### Deferred List & Phase 10 Checklist

- Defect `12a` (`H10` prints `type:?` cosmetic; next unavoidable `dev--harness.js` edit)
- `TODO 4.x`: `config/settings_schema.json:483-490` (`id: "cart_type"`, default `"drawer"` in `config/settings_data.json:51`) is not read by any Liquid/JS yet (Phase 4 cart drawer). Header cart icon is already `<a href="{{ routes.cart_url }}">` (`sections/header.liquid:121-126`).
- `M-ReducedMotion`, `M-Zoom`, `M-WpmGrowth` (Phase 10 checklist)
- **3C.2/3C.3 live browser checks (2026-12-22, `http://127.0.0.1:9292/`):**
  - F0 PASS (`theme dev`, no password page; console: `frame-ancestors` CSP + `/favicon.ico` 404).
  - 3C.2 `#mobile-nav-drawer dialog` (`get_css_styles`, 360×800): LTR + RTL both `padding:0px`, `border-width:0px`, `margin:0px`, `max-inline-size:360px`, `max-block-size:800px`; Esc returns focus to `button "Menu"`. Open caveats: opaque `background-color:rgb(245,242,238)` (`critical.css:57`) + UA `display:block`; harness RTL double chevron (`component--accordion.css:40` `summary::after` + `.mobile-nav__chevron`); harness at `360x800` reports `21 PASS / 1 FAIL (H6) / 1 SKIP (H14)` (`--drawer-size:24rem` = 384px > 360px).
  - 3C.3 Cart icon: `link "Cart (0 items)"` → `/cart` at 360×800 and 1440×900, no drawer opened (1440 click hit transient Shopify CLI proxy `502 Bad Gateway` on `/cart?_fd=0&pb=0`). No edit needed.
- Mega menu live screenshot, hover/keyboard/Escape/outside-click, Tab×6, 1024/1280 nav-vs-actions guard, 360/768/1440/1920 overflow checks, and footer newsletter submit (`test+ironwood@example.com`) pending: browser subagent hit `429 RESOURCE_EXHAUSTED` before Batch B; `chrome_devtools/evaluate_script` also denied.
- **Phase 10 Checklist additions (3C.6):**
  - `UnusedDocParam` ×4 (`snippets/responsive-image.liquid`, CLI `5.2.8` / 62 files; note CLI `4.9.4` reports 0 offenses / 65 files):
    - `12  @param {string} [widths]` — `The parameter 'widths' is never passed to this snippet.`
    - `15  @param {string} [fit]` — `The parameter 'fit' is never passed to this snippet.`
    - `16  @param {string} [class]` — `The parameter 'class' is never passed to this snippet.`
    - `17  @param {string} [alt]` — `The parameter 'alt' is never passed to this snippet.`
  - Console 404 on `/favicon.ico` (ENV — no favicon set in dev store)
  - Initial `frame-ancestors` CSP message from `https://shop.app/` (ENV)
