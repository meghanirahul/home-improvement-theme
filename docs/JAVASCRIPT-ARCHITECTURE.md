# JavaScript Architecture — Ironwood Theme

> **Status:** Phase 2 / Batch 2a — INTEGRATED  
> **Last updated:** 2026-11-08  
> **ADR:** [ADR-014](ARCHITECTURE-DECISIONS.md#adr-014)

---

## Principles

| Principle | Implementation |
|---|---|
| Native Shopify only | ES modules, no bundler, no external CDN |
| Progressive enhancement | All JS is additive — pages function without it |
| Single entry point | `assets/theme.js` loaded as `type="module"` |
| No global namespace pollution | Each module uses ES module scope; only `window.themeI18n` and `window.__ironwoodInitialised` are intentional globals |
| Fail silently for customers | `safeInit()` wraps every module bootstrap; errors logged to console only |

---

## File Naming Convention

```
assets/
  theme.js                   # Entry point (bootstrap only)
  core--{name}.js            # Shared engine modules
  component--{name}.js       # Reusable UI Web Components
  section--{name}.js         # Section-specific logic (Phase 3+)
  dev--{name}.js             # Dev-only — REMOVE-BEFORE-RELEASE (.shopifyignore)
```

> [!IMPORTANT]
> Never use `import` paths that include `assets/` — Shopify flattens the asset directory. Use bare filenames: `import { foo } from './core--utils.js'`.

---

## Module Load Order

```
layout/theme.liquid
  └─ <script id="theme-i18n" type="application/json"> (inline, via theme-i18n.liquid)
  └─ <script src="theme.js" type="module">
       ├─ reads window.themeI18n from #theme-i18n (JS-017)
       ├─ imports core--editor.js → initEditorBridge()
       └─ [future] imports component modules via safeInit()
```

ES modules are deferred by spec — no `defer` attribute needed.

---

## Core Modules (Batch 2a)

### `theme.js` — Entry Point (JS-001, JS-012, JS-017)
Bootstrap only. Reads the i18n bridge, sets the double-init guard, and calls `safeInit()` for each module. **Never put business logic here.**

### `core--base-element.js` — BaseElement (JS-006, JS-007, JS-008)
All Ironwood Web Components extend `BaseElement`. Provides:
- `connectedCallback` / `disconnectedCallback` lifecycle with `AbortController`
- Idempotent `init()` guard (`this._initialised`)
- `qs()`, `qsa()`, `on()` null-safe DOM helpers
- `registerElement(tag, cls)` — always use instead of `customElements.define()` directly (guards against duplicate registration)

### `core--events.js` — Event Bus (JS-009, JS-010)
Central `EVENTS` constant map + `dispatch()` helper. All inter-component communication goes through `document` CustomEvents. No direct component-to-component references.

### `core--utils.js` — Utility Belt (JS-007, JS-013, QA-008)
- `debounce(fn, delay)` — trailing debounce with `.cancel()`
- `throttle(fn, interval)` — leading throttle with `.cancel()`
- `uid(prefix)` — unique DOM IDs
- `qs(selector, root)` / `qsa(selector, root)` — null-safe DOM query
- `trapFocus(container, signal)` — accessible focus trap (AbortController aware)
- `announce(message, politeness)` — ARIA live-region announcer

### `core--editor.js` — Theme Editor Bridge (JS-011, SHP-022)
Activated only when `window.Shopify?.designMode` is true. Listens for `shopify:section:load/unload` and calls `reinitSectionComponents()` / `cleanupSectionComponents()` on the section's Web Components. Dispatches `theme:section:reinit` after reload.

---

## Locale Bridge (JS-017, ADR-014)

Translated strings for JS are injected server-side via `snippets/theme-i18n.liquid`:

```liquid
{% render 'theme-i18n' %}
```

This renders a `<script type="application/json" id="theme-i18n">` block. `theme.js` reads and parses it into `window.themeI18n`. Components access strings via:

```js
window.themeI18n?.accessibility?.close ?? 'Close'
```

Always provide a hardcoded English fallback — the bridge can fail gracefully.  
Add new keys to `locales/en.default.json` under the `js` namespace.

---

## Safe Init Pattern (JS-012)

```js
function safeInit(fn, label) {
  try { fn(); }
  catch (e) { console.error(`[Ironwood] ${label} failed: ${e.message}`); }
}

safeInit(initEditorBridge, 'EditorBridge');
```

Errors are **developer-only** — never shown to customers.

---

## Double-Init Guard

`theme.js` sets `window.__ironwoodInitialised = true` on first run and throws if already set. This surfaces accidental duplicate script tags immediately in development.

---

## Event Conventions

| Constant | Event Name | Payload |
|---|---|---|
| `EVENTS.CART_UPDATED` | `theme:cart:updated` | `{ cart }` |
| `EVENTS.CART_ERROR` | `theme:cart:error` | `{ message, status }` |
| `EVENTS.DRAWER_OPENED` | `theme:drawer:opened` | `{ drawerId }` |
| `EVENTS.DRAWER_CLOSED` | `theme:drawer:closed` | `{ drawerId }` |
| `EVENTS.DIALOG_OPENED` | `theme:dialog:opened` | `{ dialogId }` |
| `EVENTS.DIALOG_CLOSED` | `theme:dialog:closed` | `{ dialogId }` |
| `EVENTS.VARIANT_CHANGED` | `theme:variant:changed` | `{ variantId, productId, available }` |
| `EVENTS.SEARCH_OPENED` | `theme:search:opened` | `{}` |
| `EVENTS.SEARCH_CLOSED` | `theme:search:closed` | `{}` |
| `EVENTS.SECTION_REINIT` | `theme:section:reinit` | `{ sectionId }` |
| `EVENTS.QUANTITY_CHANGED` | `theme:quantity:changed` | `{ value, lineItemKey }` |

All events bubble to `document` and are non-cancelable.

---

## Batch Roadmap

| Batch | Deliverables | Status |
|---|---|---|
| 2a | Engine core: BaseElement, events, utils, editor bridge, locale bridge, entry point | INTEGRATED |
| 2b | Shared services: request, cache, storage, privacy | NOT_STARTED |
| 2c | UI primitives: dialog, drawer, accordion, tabs | NOT_STARTED |
| 2d | Commerce components: quantity, toast, loading-indicator, responsive-media | NOT_STARTED |
