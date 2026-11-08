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
| *(BaseElement only — no concrete components yet)* | `core--base-element.js` | 2a | INTEGRATED |
| Dialog | `component--dialog.js` | 2c | NOT_STARTED |
| Drawer | `component--drawer.js` | 2c | NOT_STARTED |
| Accordion | `component--accordion.js` | 2c | NOT_STARTED |
| Tabs | `component--tabs.js` | 2c | NOT_STARTED |
| Quantity Selector | `component--quantity-selector.js` | 2d | NOT_STARTED |
| Toast | `component--toast.js` | 2d | NOT_STARTED |
| Loading Indicator | `component--loading-indicator.js` | 2d | NOT_STARTED |
| Responsive Media | `component--responsive-media.js` | 2d | NOT_STARTED |
