# Batch 2c Spec — UI Primitives

> Source: session-9 prompt (2026-11-21). Canonical reference for future resumes.

## Global Rules (all 2c items)

Extend `core--base-element.js`; guarded registration (`customElements.get`); AbortController cleanup; no duplicate listeners/init on editor section reload; native HTML first, progressive enhancement; no `!important`; CSS scoped per component using only CSS vars/tokens (existing motion + z-index tokens; add only if missing); motion = `transform`/`opacity` only; `prefers-reduced-motion` = no transition, instant state; logical properties (RTL-safe); no auto-injected visible UI; locale keys only for strings used (`en.default.json` + `themeI18n` `js.*` bridge); tag/event names per `docs/WEB-COMPONENTS.md` + `core--events.js`; module loading per ADR-014; per-component flat CSS `assets/component--<name>.css` included by consuming sections via `{{ 'component--<name>.css' | asset_url | stylesheet_tag }}`; apply ADR-013 (check `base.css` line count; ADR only if strategy differs). Do NOT wire into `layout/theme.liquid` or any section beyond what ADR-014 requires.

---

## 3.1 — core--utils.js scroll lock

Pure counter (`Set` of owner tokens) in `assets/core--ui-logic.js`:
- `acquire(owner)` → `true` only on first lock
- `release(owner)` → `true` only on last unlock
- Double release idempotent; unknown-owner release no-op; count never < 0

DOM wrappers `lockScroll(owner)` / `unlockScroll(owner)` in `core--utils.js`:
- Toggle `data-scroll-locked` on `<html>` + `--scroll-lock-gap` (scrollbar width)

`base.css`: `html[data-scroll-locked]{overflow:hidden;padding-inline-end:var(--scroll-lock-gap,0px)}`

Pure logic must import in Node with no DOM globals (no top-level `document`/`window`); else put in `assets/core--ui-logic.js` and re-export.

`tests/node/ui-logic.test.mjs`: single, nested 2–3 owners, double release, unknown owner, release-after-disconnect, re-acquire after full release.

---

## 3.2 — component--dialog.js + .css

Element wrapping native `<dialog>` with inner panel wrapper.

**API:** `open(trigger?)` / `close()` / `toggle()`, `isOpen`; `showModal()`; store trigger; return focus on close (trigger disconnected → body). Accessible name required (`aria-labelledby` heading id or `aria-label`); `console.warn` once if missing. Esc: intercept native `cancel`, run closing transition, then `dialog.close()`. Backdrop closes only if `pointerdown` AND `click` both target the `<dialog>` itself. `data-dismissable="false"` disables both. States `data-state opening/open/closing`; finish on `transitionend` with timeout fallback (duration + 50 ms); reduced motion/zero duration = immediate. Set backdrop vars on the `<dialog>` element, not only `:root`. Scroll lock: acquire on open; release on close AND `disconnectedCallback` (idempotent). Triggers `[data-dialog-open="<id>"]`, `[data-dialog-close]` via per-instance document listener bound to `this.signal`. Events `open`/`close`, detail `{id, kind, trigger}`; sync from native `close` event. Editor section unload/reorder: closed, lock released, no leaked listeners.

---

## 3.3 — component--drawer.js + .css

Subclass of dialog class (import from `component--dialog.js`). `side="start|end|bottom"` (logical). Size vars `--drawer-size` (inline-size start/end, block-size bottom), `--drawer-max-size`. Bottom: max 100dvh minus safe-area, `padding-block-end env(safe-area-inset-bottom)`. Slide via `translate` + `opacity`; reset UA `dialog` margin/max-size. `detail.kind='drawer'`.

---

## 3.4 — component--accordion.js + .css

Wraps native `<details>`/`<summary>` (works without JS). Enhancement only: `data-single-open` closes siblings via `toggle`. No height/layout animation (instant; optional opacity on content). No redundant ARIA. If core--editor bridge exposes block select: open owning `<details>`, restore on deselect; else skip and note. Event `toggle {id, item, open}`. Pure helper `itemsToClose(openedIndex, openStates)`.

---

## 3.5 — component--tabs.js + .css

Server markup = tablist (hidden) + panels each with own heading (all visible without JS). On upgrade: unhide list; roles `tablist`/`tab`/`tabpanel`; `aria-selected`, `aria-controls`/`labelledby`; roving tabindex (active 0, others -1); inactive panels `hidden`; panel headings visually hidden using existing a11y util class. Keys: Left/Right (flipped under `dir=rtl`), Up/Down when `aria-orientation=vertical`, Home/End; skip disabled tabs. Automatic activation default; `data-activation="manual"` = Enter/Space. Initial = `[aria-selected="true"]` or first. Event `tabs:change {id, index, tab, panel}`. Editor block select activates tab if bridge allows. Pure helper `nextRovingIndex(current, key, {length, orientation, rtl, disabled, loop}) → index`. Tests: roving next/prev wrap & no-wrap, Home/End, RTL flip, vertical ignores Left/Right, disabled skipping, single tab, length 0 → -1; `itemsToClose`.

---

## 3.6 — Docs

- Extend `core--events.js` event table
- Extend `docs/WEB-COMPONENTS.md` (API, attributes, events, markup contract, no-JS fallback, known limits)
- QA-SMOKE: list DOM behaviours for 2d harness: dialog focus return, Esc, backdrop, nested lock, drawer sides/RTL, accordion, tab keys, editor reload

---

## FINAL

Run `node --test "tests/node/*.test.mjs"` (all) + `shopify theme check` once. Status: `2c CODE_WRITTEN` (DOM behaviour untestable until 2d harness); NEXT TASK = 2d.
