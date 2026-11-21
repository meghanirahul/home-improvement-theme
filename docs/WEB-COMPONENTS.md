# Web Components Guide — Ironwood Theme

> **Status:** Phase 2 / Batch 2a — INTEGRATED  
> **Last updated:** 2026-11-08  
> **ADR:** [ADR-014](ARCHITECTURE-DECISIONS.md#adr-014)

---

## Overview

All Ironwood interactive UI is implemented as native Web Components (Custom Elements v1). No frameworks. Components extend `BaseElement` from `core--base-element.js`.

---

## Authoring a Component

```js
// assets/component--my-widget.js
import { BaseElement, registerElement } from './core--base-element.js';
import { dispatch, EVENTS } from './core--events.js';

class MyWidget extends BaseElement {
  /**
   * Called once per DOM connection (guarded by BaseElement._initialised).
   * Set up event listeners here using this.on() so they auto-remove on disconnect.
   */
  init() {
    const btn = this.qs('[data-action="open"]');
    this.on(btn, 'click', this._handleOpen.bind(this));
  }

  _handleOpen() {
    dispatch(EVENTS.DRAWER_OPENED, { drawerId: this.id });
  }
}

// Always use registerElement — never customElements.define() directly.
registerElement('ironwood-my-widget', MyWidget);
```

Then import in `theme.js`:
```js
import './component--my-widget.js';
```

---

## BaseElement API

| Member | Type | Description |
|---|---|---|
| `init()` | `method` | Override in subclass. Called once per connectedCallback cycle. |
| `signal` | `AbortSignal` | Tied to current DOM connection. Pass to addEventListener options. |
| `qs(selector, root?)` | `method` | Null-safe `querySelector`. Scoped to `this` by default. |
| `qsa(selector, root?)` | `method` | Null-safe `querySelectorAll`. Returns `Array`, never `NodeList`. |
| `on(el, event, handler, options?)` | `method` | Adds listener that auto-removes on disconnect. |
| `_initialised` | `boolean` | Init guard — set by BaseElement, do not set manually. |
| `_ac` | `AbortController` | Current lifecycle controller — do not abort manually; use `signal`. |

---

## Lifecycle

```
connectedCallback()
  ├─ new AbortController() → this._ac
  ├─ guard: if (!this._initialised)
  │    └─ this._initialised = true
  │    └─ this.init()          ← your code runs here
  └─ [component is live]

disconnectedCallback()
  ├─ this._ac.abort()          ← all this.on() listeners removed
  └─ this._initialised = false ← allows re-init on reconnect
```

> [!IMPORTANT]
> `init()` is called **once per connectedCallback cycle**, not once per page. When the Theme Editor calls `connectedCallback()` again (via the editor bridge's `reinitSectionComponents()`), `_initialised` is reset by `disconnectedCallback()` first, so the component fully reinitialises cleanly.

---

## Theme Editor Support

Components do **not** listen for `shopify:section:load` directly. The editor bridge in `core--editor.js` handles all section lifecycle events:

1. `shopify:section:unload` → `cleanupSectionComponents()` → calls `disconnectedCallback()` on each component
2. `shopify:section:load` → `reinitSectionComponents()` → calls `connectedCallback()` on each component

After reload, the bridge dispatches `theme:section:reinit` for any additional coordination.

> [!NOTE]
> This pattern guarantees: (a) no duplicate listeners after section reload, (b) all AbortControllers are fresh, (c) components pick up any new DOM injected by the section reload.

---

## Registration Guard

Always register via `registerElement()`:

```js
export function registerElement(tag, cls) {
  if (!customElements.get(tag)) {
    customElements.define(tag, cls);
  }
}
```

This prevents `NotSupportedError: already defined` when a module is imported more than once (e.g., shared components used in multiple sections).

---

## Reduced Motion

Check `prefers-reduced-motion` before any animation:

```js
const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!prefersReduced) {
  // animate
}
```

Or use CSS — the global `base.css` already defines:
```css
@media (prefers-reduced-motion: reduce) { * { animation-duration: 0.01ms !important; } }
```

---

## Naming Conventions

| Element name | File | Usage |
|---|---|---|
| `ironwood-{widget}` | `component--{widget}.js` | Reusable UI primitive |
| `ironwood-{section}` | `section--{section}.js` | Section-specific wrapper |

Custom element names must contain a hyphen (Custom Elements v1 requirement).

---

## Component Inventory

| Component | File | Phase | Status |
|---|---|---|---|
| BaseElement | `core--base-element.js` | 2a | INTEGRATED |
| Dialog | `component--dialog.js` | 2c | CODE_WRITTEN |
| Drawer | `component--drawer.js` | 2c | CODE_WRITTEN |
| Accordion | `component--accordion.js` | 2c | CODE_WRITTEN |
| Tabs | `component--tabs.js` | 2c | CODE_WRITTEN |
| Quantity Selector | `component--quantity-selector.js` | 2d | NOT_STARTED |
| Toast | `component--toast.js` | 2d | NOT_STARTED |
| Loading Indicator | `component--loading-indicator.js` | 2d | NOT_STARTED |
| Responsive Media | `component--responsive-media.js` | 2d | NOT_STARTED |

---

## ironwood-dialog

**File:** `assets/component--dialog.js`  
**CSS:** `assets/component--dialog.css` (include per-section via `{{ 'component--dialog.css' | asset_url | stylesheet_tag }}`)

### Markup contract (no-JS: native `<dialog>` works without JS)

```html
<ironwood-dialog id="my-dialog">
  <dialog aria-labelledby="my-dialog-title">
    <div class="dialog__panel">
      <h2 id="my-dialog-title">Title</h2>
      <button data-dialog-close>Close</button>
    </div>
  </dialog>
</ironwood-dialog>
<button data-dialog-open="my-dialog">Open</button>
```

### Attributes

| Attribute | Values | Default | Notes |
|---|---|---|---|
| `data-dismissable` | `"false"` | (dismissable) | Disables Escape + backdrop-click to close |

### API

| Member | Type | Notes |
|---|---|---|
| `open(trigger?)` | method | Opens dialog; stores trigger for focus return |
| `close()` | method | Runs closing transition, releases scroll lock, returns focus |
| `toggle(trigger?)` | method | Calls open or close |
| `isOpen` | getter | `true` while `data-state` is `opening` or `open` |

### States (on `<ironwood-dialog>`)

`data-state="opening"` → `"open"` → `"closing"` → absent (closed)

### Events

| Event | Bubbles | Detail |
|---|---|---|
| `theme:dialog:opened` | yes | `{ id, kind: 'dialog', trigger }` |
| `theme:dialog:closed` | yes | `{ id, kind: 'dialog', trigger: null }` |

### Known limits

- Accessible name (`aria-label` or `aria-labelledby`) required; `console.warn` once if missing.
- Backdrop CSS vars (`--color-overlay`, `--z-modal`) copied to `<dialog>` element so `::backdrop` resolves them.
- Focus trap handled by `trapFocus()` from `core--utils.js`.

---

## ironwood-drawer

**File:** `assets/component--drawer.js`  
**CSS:** `assets/component--drawer.css`  
**Extends:** `IronwoodDialog` — inherits all dialog behaviour.

### Markup contract

Same as `ironwood-dialog`; use `<ironwood-drawer>` as the host element.

### Attributes

| Attribute | Values | Default | Notes |
|---|---|---|---|
| `data-side` | `start \| end \| bottom` | `end` | Logical slide direction |
| `data-drawer-size` | CSS length | `24rem` | Sets `--drawer-size` |
| `data-dismissable` | `"false"` | (dismissable) | Inherited from dialog |

### CSS vars (on host)

| Var | Notes |
|---|---|
| `--drawer-size` | Inline-size for start/end; block-size for bottom |
| `--drawer-max-size` | Maximum size cap |

Bottom: max `100dvh` minus `env(safe-area-inset-top)`; `padding-block-end: env(safe-area-inset-bottom)`.

### Events

| Event | Detail |
|---|---|
| `theme:drawer:opened` | `{ id, kind: 'drawer', trigger }` |
| `theme:drawer:closed` | `{ id, kind: 'drawer', trigger: null }` |

---

## ironwood-accordion

**File:** `assets/component--accordion.js`  
**CSS:** `assets/component--accordion.css`  
**No-JS fallback:** `<details>`/`<summary>` are natively open/close without JS.

### Markup contract

```html
<ironwood-accordion [data-single-open]>
  <details>
    <summary>Question</summary>
    <div class="accordion__content">Answer</div>
  </details>
  <!-- repeat -->
</ironwood-accordion>
```

### Attributes

| Attribute | Notes |
|---|---|
| `data-single-open` | Closes other items when one opens |

### Events

| Event | Bubbles | Detail |
|---|---|---|
| `theme:accordion:toggle` | yes | `{ id, item: <details>, open: boolean }` |

### Pure helper

```js
itemsToClose(openedIndex, openStates) → number[]
```

Returns indices of items to close when item at `openedIndex` opens. No DOM access — Node-safe.

### Known limits

- No height animation (spec: instant state; optional CSS opacity on `.accordion__content`).
- No ARIA additions — `<details>`/`<summary>` carry native disclosure semantics.
- Editor block select: opens owning `<details>`, restores on `shopify:block:deselect`.

---

## ironwood-tabs

**File:** `assets/component--tabs.js`  
**CSS:** `assets/component--tabs.css`  
**No-JS fallback:** All panels + their headings are visible; tablist is hidden.

### Markup contract

```html
<ironwood-tabs id="product-tabs">
  <div class="tabs__list" aria-label="{{ 'js.tabs.label' | t }}">
    <button data-tab-target="panel-a">Tab A</button>
    <button data-tab-target="panel-b">Tab B</button>
  </div>
  <div id="panel-a" class="tabs__panel">
    <h3 class="tabs__panel-heading">Tab A</h3><!-- visually hidden by JS -->
    <!-- content -->
  </div>
  <div id="panel-b" class="tabs__panel">
    <h3 class="tabs__panel-heading">Tab B</h3>
    <!-- content -->
  </div>
</ironwood-tabs>
```

### Attributes

| Attribute | Values | Default | Notes |
|---|---|---|---|
| `data-activation` | `"manual"` | automatic | Enter/Space activates; arrow keys focus only |
| `data-orientation` | `"vertical"` | horizontal | Up/Down keys; Left/Right ignored |
| `aria-selected="true"` on tab | — | first tab | Sets initial active tab |

### Keyboard

| Key | Action |
|---|---|
| `ArrowLeft` / `ArrowRight` | Move focus (flipped under `dir=rtl`) |
| `ArrowUp` / `ArrowDown` | Move focus (vertical orientation only) |
| `Home` / `End` | First / last enabled tab |
| `Enter` / `Space` | Activate focused tab (manual mode only) |

Disabled tabs (`[disabled]`) are skipped.

### Events

| Event | Bubbles | Detail |
|---|---|---|
| `theme:tabs:change` | yes | `{ id, index, tab, panel }` |

### Pure helper

```js
nextRovingIndex(current, key, { length, orientation, rtl, disabled, loop }) → number
```

Returns next index or -1 for empty list. No DOM access — Node-safe.

### Known limits

- Panel headings (`.tabs__panel-heading`) are `visually-hidden` after JS upgrade.
- Editor block select activates the tab containing the selected block.

