# Batch 2d Spec — UI Utilities + Dev Harness

> Source: session-10 prompt (2026-11-21). Canonical reference for future resumes.

## Global Rules (all 2d items)

Same Global rules as docs/archive/phase2/BATCH-2C-SPEC.md (base element, guarded registration, AbortController cleanup, no duplicate listeners on editor reload, progressive enhancement, no !important, scoped CSS with tokens only, transform/opacity motion, reduced motion = instant, logical properties/RTL-safe, no auto-injected visible UI, locale keys only for strings used, per-component flat CSS, ADR-013 check). Reuse the 2c upgrade-marker convention. Production sections/layout are NOT wired this batch; only the dev harness consumes the components.

---

## 4.0 assets/core--ui-logic.js (pure, no DOM globals) + tests/node/ui-logic-2d.test.mjs

- clampQuantity(raw,{min=1,max=Infinity,step=1,fallback}): NaN/''/null -> fallback ?? min; below min -> min; above max -> largest value on the min+step grid <= max; non-integer input floored.
- stepQuantity(current,dir,{min,max,step}) -> {value,atMin,atMax}.
- createToastQueue({max=3}): add({key,...}) -> {id,visible,queued,deduped}; same key visible/queued -> deduped, no duplicate; remove(id) promotes first queued; clear().
- Owner counter: reuse the 3.1 Set-owner counter if exported; else export a generic createOwnerCounter WITHOUT changing scroll-lock behaviour. All existing tests must still pass.
- Tests: clamp (min/max/step/NaN/empty/off-grid above max), step at limits, queue (max, overflow, promote, dedupe, clear), counter generic.

---

## 4.1 assets/component--quantity-selector.js + .css

- Markup contract: <quantity-selector> wraps native <input type="number"> + two <button type="button" hidden data-quantity-action="decrease|increase">. No JS = native number input works; buttons unhidden on upgrade; native spin buttons hidden only when upgraded.
- Read min/max/step from the input attributes. Clamp on `change`/blur only (never mid-typing); empty -> restore last valid. Buttons use aria-disabled at limits (stay focusable; ignore clicks), never native disabled.
- Button action sets input.value then dispatches bubbling native `input` + `change` on the input (cart code can listen natively); programmatic set must not loop. Own event per core--events.js convention, detail {id,value,previous,min,max}, only on real change.
- Announce new value / limit reached via the live-region announcer (locale keys js.quantity.{decrease,increase,value_updated,max_reached,min_reached}; use the existing themeI18n interpolation). Shopify stays source of truth: selector only constrains UI, no cart calls, no storage.
- CSS: stepper layout, 44px min target, focus-visible, logical props.

---

## 4.2 assets/component--toast.js + .css

- Markup contract: <toast-region> containing a list element with aria-live="polite" (server-rendered, empty = invisible). Error items get role="alert".
- show({message,type:info|success|error,timeout=5000,key}); errors persist unless an explicit timeout is given. Max 3 visible via createToastQueue. Dedupe by key refreshes the timer.
- Dismiss button on every toast (locale js.toast.{region_label,dismiss}); Esc on a focused toast dismisses. Timer pauses on pointerenter/focusin and resumes on leave/focusout (WCAG 2.2.1). Timers cleared on disconnect.
- Document-level CustomEvent (name per core--events.js, e.g. theme:toast) bound to this.signal so other modules can toast without imports. If >1 region exists, only the first handles document events; console.warn once.
- Motion: transform/opacity; reduced motion = none. Event on show/dismiss {id,type,key}.

---

## 4.3 assets/component--loading-indicator.js + .css + busy util

- <loading-indicator> (visual only): show()/hide(); `delay` attribute (default 200ms) avoids flash; visually-hidden label in a role="status" (locale js.loading.label). CSS spinner = transform rotate; reduced motion = static indicator, no animation.
- core--utils.js setBusy(el,owner)/clearBusy(el,owner): ref-counted per element (WeakMap + owner counter); aria-busy="true" + data-loading while count>0. Release on disconnect via the caller's signal.
- Never blocks input or purchase actions, never traps focus, never removes content.

---

## 4.4 assets/component--media.css + snippets/responsive-image.liquid (no JS)

- Params: image (required; falls back to placeholder_svg_tag per ADR-010), ratio (adaptive|1/1|4/5|3/4|4/3|16/9), sizes, widths (default 360,540,720,900,1080,1350,1620,1920 filtered to <= image.width), loading (lazy default|eager), fetchpriority, fit (cover|contain), class, alt (override; blank = decorative alt="").
- Output via image_url + image_tag (width/height attrs to prevent CLS). Wrapper .media with fixed-ratio classes; inline --media-ratio only for adaptive. Placeholder aria-hidden. Document usage at top of the snippet. LCP image callers pass loading:eager + fetchpriority:high.

---

## 4.5 DEV harness (every file starts with REMOVE-BEFORE-RELEASE; list in docs/REMOVE-BEFORE-RELEASE.md + Phase 12 gate row + removal check command)

- Files: templates/page.ironwood-harness.json, sections/dev-harness.liquid, assets/dev--harness.js, assets/dev--harness.css. Section renders nothing unless template.suffix == 'ironwood-harness' (and loads no assets then). Do NOT add these to .shopifyignore. English literals allowed here only (dev-only).
- Section schema: text setting `marker` (editing it triggers section reload) + block type `item` (title, body) x3 default in the template JSON; the same blocks feed the accordion items and tab panels (block.shopify_attributes) so editor block select can be tested.
- Load components exactly as ADR-014 prescribes for production sections.
- Sections on the page: dialog (open btn; nested dialog; data-dismissable="false" dialog), drawers (start/end/bottom), accordion (single-open + multi), tabs (horizontal auto, vertical, manual), quantity selectors (min1 max5; min0), toast-region + buttons (info/success/error/dedupe/spam x6), loading-indicator + setBusy demo, responsive-image (real product image from collections.all.products.first if present, plus placeholder case, plus 16/9), RTL toggle button (sets html dir), event log <pre> subscribed to all theme events.
- dev--harness.js exposes window.IronwoodHarness:
  * run(): automated checks, console.table rows {test,status}; status PASS|FAIL|SKIP(reason); final line `PHASE 2 HARNESS: ALL n CHECKS PASS` or `n PASS / m FAIL / k SKIP`. Never fake a pass: if an API cannot be exercised, SKIP with reason. Read core--request/storage/privacy exports first; use their real option names.
  * Checks: H1 dialog open/close returns focus to trigger. H2 nested lock: d1+d2 open, close d2 -> still locked, close d1 -> html[data-scroll-locked] gone. H3 remove open dialog from DOM -> lock released. H4 synthetic cancel on data-dismissable="false" dialog -> stays open. H5 backdrop: pointerdown+click on dialog itself closes; pointerdown on panel then click on dialog does not. H6 drawer side=end open: LTR panel on the right half, dir=rtl on the left half (wait for transition end). H7 accordion single-open closes siblings. H8 tabs: ArrowRight/Left/Home/End on active tab, RTL flip, manual needs Enter/Space, disabled skipped. H9 quantity: increase to max -> aria-disabled; type 99 + change -> clamps to max; empty -> restores. H10 toast: 5 shows -> <=3 visible; same key deduped; info with short timeout removed, error persists past it. H11 busy: two owners, clear one -> still aria-busy, clear both -> removed. H12 request: second GET asserted ok (2b gap 1); 404 -> ok:false typed error; HTML body where JSON expected -> invalid-JSON error; tiny timeout -> timeout error; customer-facing message contains no stack/status jargon. H13 storage: stub Storage.prototype.setItem to throw (restore in finally) -> usingFallback true and memory read works. H14 privacy: mock window.Shopify.customerPrivacy consent states -> consentSnapshot reflects them; restore; SKIP if the module caches availability at import.
  * Listener-leak proxy: classic-script instrumentation wrapping document.addEventListener/removeEventListener (tracks signal-aborted removals; guard double install; mark approximate). snapshot() stores tracked listener count, element counts, lock state; compare() PASSes if tracked count unchanged, no open dialogs, no data-scroll-locked. Procedure documented: one warm-up editor edit, snapshot(), three more edits of `marker`, compare() (instrumentation may install after component first connect, so warm-up is required).
- Print the manual checklist in the page (static): Tab/Shift+Tab inside open dialog, Esc, real focus return, drawer sides in RTL, tab arrow keys, reduced-motion emulation (DevTools), 320px/200% zoom, no-JS fallback (disable JS: tabs panels all visible, accordion works, quantity native input), editor block select opens accordion item/activates tab.

---

## 4.6 docs

- docs/WEB-COMPONENTS.md: quantity-selector, toast-region, loading-indicator + busy util, responsive-image snippet (API, attributes, events, markup contract, no-JS fallback, known limits). Extend core--events.js event table.
- docs/QA-SMOKE.md "Phase 2 gate checklist": owner setup steps (Admin > Online Store > Pages > add page "Ironwood Harness", Theme template = page.ironwood-harness; open http://127.0.0.1:9292/pages/<handle>), run IronwoodHarness.run(), editor-reload procedure, manual checklist, result table template (check | PASS/FAIL | evidence), and mark the closed 2b gaps.

---

## FINAL

- `node --test "tests/node/*.test.mjs"` (all files, report per-file counts) + `shopify theme check` once.
- Status: 2d CODE_WRITTEN; 2c/2d harness-wired, UNVERIFIED until owner runs the harness; do NOT tag phase2; NEXT TASK = owner runs Phase 2 gate checklist, then gate prompt. <=8 lines.
- Report <=6 lines: Step 0 map + (a)-(d), test counts, theme check, ADRs added, commits list.
