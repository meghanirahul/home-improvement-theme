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
| Quantity Selector | `component--quantity-selector.js` | 2d | NOT_STARTED |
| Responsive Media | `component--responsive-media.js` | 2d | NOT_STARTED |
| Mega Menu | `component--mega-menu.js` | 3a | CODE_WRITTEN |
| Localization | `component--localization-form.js` | 3j | CODE_WRITTEN |
| Cart Items | `component--cart-items.js` | 4b-1 | CODE_WRITTEN |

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

## quantity-selector

Custom element: `quantity-selector`. Extends `BaseElement`.

Progressive enhancement — without JS, the native `<input type="number">` with its spin buttons works as-is.

### Markup contract

```html
<quantity-selector>
  <button type="button" hidden data-quantity-action="decrease">−</button>
  <input type="number" min="1" max="10" step="1" value="1" aria-label="Quantity">
  <button type="button" hidden data-quantity-action="increase">+</button>
</quantity-selector>
```

No-JS fallback: buttons remain hidden; native spin buttons visible. With JS: buttons unhidden; native spin buttons hidden via `.quantity-selector__input--upgraded` CSS class.

### Attributes

Reads `min`, `max`, `step`, `value` from the `<input>` attributes. No element-level attributes.

### API

None — controlled entirely by user interaction.

### Events

| Event | Constant | Trigger | Detail |
|-------|----------|---------|--------|
| `theme:quantity:changed` | `EVENTS.QUANTITY_CHANGED` | On real value change | `{ id, value, previous, min, max }` |

Buttons dispatch native `input` + `change` events on the `<input>` so cart code can listen without imports. Native `change` events skip synthetic `input`/`change` (`quantityEvents('native') === []`) so downstream handlers fire once; `EVENTS.QUANTITY_CHANGED` still fires on real changes.

### No-JS fallback

Native `<input type="number">` works. Buttons are `hidden` and play no role. No CSS class overrides spin buttons.

### Known limits

- Clamp and restore are deferred to `change`/`blur` — mid-typing is not interrupted.
- `max=Infinity` (omitted `max` attribute) means increase button is never `aria-disabled`.

---

## setBusy / clearBusy utility

Exported from `core--utils.js`. Ref-counted per element via `WeakMap` + `createOwnerCounter()`.

```js
import { setBusy, clearBusy } from './core--utils.js';

setBusy(el, 'my-owner');   // sets aria-busy="true" + data-loading
clearBusy(el, 'my-owner'); // removes attributes only when last owner releases
```

Callers should release on `AbortSignal` abort (via `signal.addEventListener('abort', ...)`) to avoid leaks.

---

## responsive-image snippet

Liquid snippet: `snippets/responsive-image.liquid`. No JS.

### Usage

```liquid
{%- render 'responsive-image',
    image: product.featured_image,
    ratio: '16/9',
    sizes: '(min-width: 768px) 50vw, 100vw',
    loading: 'eager',
    fetchpriority: 'high'
-%}
```

### Parameters

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `image` | image object | — | Required. Shopify image object. `nil` → placeholder. |
| `ratio` | string | `'adaptive'` | `'adaptive'\|'1/1'\|'4/5'\|'3/4'\|'4/3'\|'16/9'` |
| `sizes` | string | `'100vw'` | HTML `sizes` attribute |
| `widths` | string | `'360,540,720,900,1080,1350,1620,1920'` | srcset widths (CSV); filtered to ≤ `image.width` |
| `loading` | string | `'lazy'` | `'lazy'\|'eager'` |
| `fetchpriority` | string | `'auto'` | `'auto'\|'high'\|'low'` |
| `fit` | string | `'cover'` | `'cover'\|'contain'` |
| `class` | string | — | Extra CSS classes on the `.media` wrapper |
| `alt` | string | `image.alt` | Override alt text. Pass `""` for decorative. |

### Output

A `.media` wrapper div with ratio CSS class + `<img>` with `width`/`height` attrs (CLS prevention). Falls back to `placeholder_svg_tag` for `nil` images (ADR-010).

> **LCP images:** always pass `loading: 'eager'` and `fetchpriority: 'high'`.

### No-JS fallback

Pure Liquid/HTML — works without JS.

### Known limits

- Adaptive ratio uses `--media-ratio` CSS custom property + `::before` padding trick.
- `widths` are filtered to `≤ image.width`; at minimum the image's own width is included.

---

---

## ironwood-mega-menu

**File:** `assets/component--mega-menu.js`  
**CSS:** `assets/component--mega-menu.css`  
**No-JS fallback:** Top-level `<a href>` links navigate directly; toggle buttons remain hidden until upgraded.

### Attributes

| Attribute | Target | Notes |
|---|---|---|
| `data-mega-menu-trigger` | `<button>` | 0-based menu index; paired with `aria-expanded` and `aria-controls` |
| `data-mega-menu-panel` | `<div>` | 0-based menu index; toggled via `hidden` attribute |
| `data-mega-layout` | `<div>` (panel) | Resolved layout: `columns`, `cards`, or `sidebar` |
| `data-mega-rail` | `<a>` | 0-based rail item index in sidebar layout |
| `data-mega-pane` | `<div>` | 0-based pane index in sidebar layout; toggled via `hidden` |
| `data-active` | `<a>` (rail link) | Set to `"true"` on active rail item; removed on inactive |
| `data-ratio` | `<div>` (card media) | Card aspect ratio in `cards`/`sidebar`: `4/3`, `1/1`, or `3/4` |

### Keyboard & dismissal

- `Enter` / `Space` toggles the panel via `nextMenuState()` in `core--ui-logic.js`.
- `Escape` closes the open panel and returns focus to its trigger button.
- Outside click closes without stealing focus; `focusout` outside component closes.
- Sidebar layout (`nextMegaPanel()` in `core--ui-logic.js`): 90ms hover-intent on rail `pointerenter` (cancelled on rail/panel `pointerleave` and disconnect); `focusin` activates pane; `ArrowDown`/`ArrowUp`/`Home`/`End` navigate rail with roving `tabindex` (set only after upgrade); `ArrowRight` moves focus into pane, `ArrowLeft` returns to rail; first touch tap on an inactive rail link activates its pane, second tap navigates.
- Panel open resets sidebar state via `{ type: 'open' }`.
- Editor `shopify:block:select` opens owning panel; `shopify:block:deselect` closes it.

---

## ironwood-localization

**File:** `assets/component--localization-form.js`  
**CSS:** `assets/component--localization-form.css`  
**No-JS fallback:** Native `<details>`/`<summary>` disclosure opens without JS; each option is a `<button type="submit">` inside a native `{% form 'localization' %}` so selection submits in one step.

### Attributes

| Attribute | Target | Notes |
|---|---|---|
| `data-placement` | `<ironwood-localization>` | Preferred panel direction: `bottom` (default) or `top` |
| `data-active-placement` | `<ironwood-localization>` | Written by JS only when vertical placement flips (`top` or `bottom`) via `choosePlacement()`; cleared on close and disconnect |
| `data-context` | `<ironwood-localization>` | Surface context: `light` (default) or `dark` |
| `data-localization-option` | `<button type="submit">` | Option buttons queried for focus/arrow navigation, submit disabling, and `pageshow` re-enable |
| `data-localization-upgraded` | `<ironwood-localization>` | Internal upgrade marker set after `init()` |

### Keyboard, positioning & dismissal

- Opening closes other open `ironwood-localization` disclosures, resets `--panel-shift` to `0px` and removes `data-active-placement`, measures against `document.documentElement.clientWidth` (8px margin), applies `choosePlacement()` (flip written only to `data-active-placement`) and `clampPanelOffset()` (`--panel-shift`), and focuses the current option (`aria-current="true"`), else the first option.
- While open, `resize` and `orientationchange` re-measure once per animation frame; listeners are aborted on close and disconnect.
- `Escape` closes and returns focus to `<summary>`.
- `pointerdown` outside closes without stealing focus.
- `ArrowDown` / `ArrowUp` / `Home` / `End` move focus among option buttons via `nextOptionIndex()` in `core--ui-logic.js`.
- On `submit`: sets `aria-busy="true"` on the form, blocks duplicate submissions, and disables option buttons (clicked submitter deferred to next tick so its `name`/`value` stays in the POST body).
- On `pageshow`: cancels any pending disable timer, clears `aria-busy`, and re-enables option buttons (bfcache Back recovery).

---

## ironwood-cart-items

**File:** `assets/component--cart-items.js`  
**CSS:** `assets/section--main-cart.css` (shared `snippets/cart-line.liquid` + `snippets/cart-summary.liquid`)  
**No-JS fallback:** Native `{% form 'cart', cart %}` with `updates[]` inputs, `Update` button, `item.url_to_remove` links, and `Checkout` button work without JS.

### Attributes

| Attribute | Target | Notes |
|---|---|---|
| `data-section-id` | `<ironwood-cart-items>` | Shopify section ID requested via Section Rendering |
| `data-cart-url` | `<ironwood-cart-items>` | Liquid `routes.cart_url` (`.js` appended by `core--cart.js`) |
| `data-cart-add-url` | `<ironwood-cart-items>` | Liquid `routes.cart_add_url` |
| `data-cart-change-url` | `<ironwood-cart-items>` | Liquid `routes.cart_change_url` |
| `data-cart-update-url` | `<ironwood-cart-items>` | Liquid `routes.cart_update_url` |
| `data-label-updated` | `<ironwood-cart-items>` | Localized status announcement when quantity updates |
| `data-label-adjusted` | `<ironwood-cart-items>` | Localized announcement when server adjusts quantity (`{{ count }}`) |
| `data-label-removed` | `<ironwood-cart-items>` | Localized announcement when an item is removed |
| `data-label-note-saved` | `<ironwood-cart-items>` | Localized announcement when order note saves |
| `data-label-error` | `<ironwood-cart-items>` | Localized fallback error message |
| `data-cart-region` | `<div>` | Only region replaced by Section Rendering HTML |
| `data-cart-live` | `<div>` | Single `aria-live="polite"` region outside `[data-cart-region]` |
| `data-cart-accelerated` | `<div>` | Accelerated checkout wrapper outside form and `[data-cart-region]`; hidden when empty |
| `data-cart-update-btn` | `<button>` | No-JS update button, hidden on JS upgrade |
| `data-cart-line` | `<li>` | Line item row; receives `aria-busy="true"` while pending |
| `data-line-key` | `<li>`, `<input>`, `<a>` | Shopify cart line key used for requests, errors, and focus restore |
| `data-cart-line-input` | `<input type="number">` | Line quantity input inside `<quantity-selector>` |
| `data-cart-line-error` | `<p role="alert">` | Inline line-level error/adjustment slot |
| `data-cart-error` | `<p role="alert">` | Inline summary/form-level error slot |
| `data-cart-remove` | `<a>` | Remove link (`item.url_to_remove`); intercepted by JS |
| `data-cart-note` | `<textarea>` | Cart note input saved via `updateNote()` without replacing DOM |

### Behavior

- Uses `createCart()` from `core--cart.js` (existing `core--request.js` serial queue, never aborted, reconcile via single GET on uncertain failure).
- Replaces only `[data-cart-region]` innerHTML on quantity/remove responses; hides `[data-cart-update-btn]`; keeps `[data-cart-accelerated]` untouched and toggles its `hidden` state from `cart.item_count`.
- Restores focus to the matching control (or neighbor remove link / fallback control when removed or empty).
- Dispatches `theme:cart:updated` and `theme:cart:error` through `core--events.js`.
- On any failed mutation, refreshes `[data-cart-region]` via Section Rendering GET (`?sections=`) and displays the error AFTER redraw.
- Syncs header cart badge and plural accessible label via `data-header-cart`, `data-header-cart-count`, `data-label-zero`, `data-label-one`, `data-label-other`.

---

## ironwood-cart-drawer

**File:** `assets/component--cart-drawer.js`  
**CSS:** `assets/section--cart-drawer.css` (reuses `snippets/cart-line.liquid`, `snippets/cart-summary.liquid`, and `<ironwood-cart-items>`)  
**Extends:** `IronwoodDrawer` (`assets/component--drawer.js`)  
**No-JS fallback:** Header cart link keeps `href="{{ routes.cart_url }}"` and navigates to `/cart`.

### Attributes

| Attribute | Target | Notes |
|---|---|---|
| `data-section-id` | `<ironwood-cart-drawer>` | Shopify section ID for Section Rendering updates |
| `data-cart-url` | `<ironwood-cart-drawer>` | Locale-aware `routes.cart_url` for Section Rendering GET fallback |
| `data-side` | `<ironwood-cart-drawer>` | Inherited from `IronwoodDrawer` (`end`) |
| `data-cart-drawer-upgraded` | `<ironwood-cart-drawer>` | Internal upgrade marker set after `init()` |
| `data-cart-drawer-count` | `<span>` | Drawer header item count `(N)` synced on `theme:cart:updated` |
| `data-cart-region` | `<div>` | Region replaced by Section Rendering HTML |
| `data-cart-count` | `<div>` | Numeric count read from `[data-cart-region]` during Section Rendering swaps |
| `data-cart-update-btn` | `<button>` | No-JS update button hidden after region swap |
| `data-cart-line` | `<li>` | Checked for `aria-busy="true"` to avoid racing with in-drawer mutations |
| `data-header-cart` | `<a>` | Header cart link intercepted to open drawer (preserves modified clicks) |
| `data-header-cart-count` | `<span>` | Header cart badge count updated on `theme:cart:updated` |
| `data-label-zero` | `<a>` | Accessible label when cart count is 0 |
| `data-label-one` | `<a>` | Accessible label when cart count is 1 |
| `data-label-other` | `<a>` | Accessible label template (`__COUNT__`) when cart count > 1 |

### Behavior

- Never calls `open()` on `theme:cart:updated` alone; opens only via an explicit trigger (`[data-header-cart]`, `[data-dialog-open]`) or successful add from `<ironwood-product-form>`.
- Uses `detail.sections` when present; otherwise performs a Section Rendering GET (`?sections=`) unless an in-drawer `[data-cart-line][aria-busy="true"]` mutation owns the redraw.

---

## ironwood-product-form

**File:** `assets/component--product-form.js`  
**No-JS fallback:** Native `<form>` POSTs directly to `/cart/add`. When `<ironwood-cart-drawer>` is absent, JS does not intercept submit.

### Attributes

| Attribute | Target | Notes |
|---|---|---|
| `data-cart-url` | `<ironwood-product-form>` | Locale-aware `routes.cart_url` |
| `data-cart-add-url` | `<ironwood-product-form>` | Locale-aware `routes.cart_add_url` |
| `data-cart-change-url` | `<ironwood-product-form>` | Locale-aware `routes.cart_change_url` |
| `data-cart-update-url` | `<ironwood-product-form>` | Locale-aware `routes.cart_update_url` |
| `data-label-error` | `<ironwood-product-form>` | Fallback error text when server returns no message |
| `data-label-unconfirmed` | `<ironwood-product-form>` | Customer text when add outcome is `unknown` after a lost response |
| `data-product-form-error` | `<p role="alert">` | Inline form-level error container |
| `data-pending` | `<button>` | Set by variant picker while an option GET is pending; blocks submit and prevents `finally` from re-enabling |
| `data-unavailable` | `<button>` | Keeps submit disabled after async completion when variant does not exist |
| `data-sold-out` | `<button>` | Keeps submit disabled after async completion when variant is sold out |
| `data-recipient-toggle` | `<input type="checkbox">` | Gift card "Send as a gift" checkbox (disabled/hidden label without JS; enabled/shown by JS) |
| `data-recipient-control` | `<input type="hidden">` | No-JS `properties[__shopify_send_gift_card_to_recipient]` `"if_present"` control (disabled by JS) |
| `data-recipient-fields` | `<div>` | Wrapper visible/enabled without JS; synced to checkbox by JS |
| `data-recipient-input` | `<input>/<textarea>` | Gift card recipient fields (`email`, `name`, `message`, `send_on`) enabled without JS; disabled when unchecked under JS |
| `data-recipient-offset` | `<input type="hidden">` | Timezone offset input (disabled without JS; enabled and populated with `new Date().getTimezoneOffset()` by JS) |
| `data-recipient-error` | `<p role="alert">` | Field-level error container (`email`, `send_on`) |

### Behavior

- Never intercepts dynamic checkout buttons inside `.shopify-payment-button`; `main-product` omits `payment_button` when the gift card recipient form is active.
- On init with a recipient toggle, reveals its label, enables the checkbox (preserving server-rendered `checked` on `form.errors`), disables `[data-recipient-control]`, enables `[data-recipient-offset]`, and calls `_syncRecipientFields(toggle)`.
- If the submit button has `data-pending` or `input[name="id"]` is empty, calls `preventDefault()` and returns before checking for the drawer.
- Disables submit button and sets `aria-busy="true"` while `cart.add(new FormData(form), [drawerSectionId])` is pending; `finally` does not re-enable a button with `data-pending`.
- Opens `<ironwood-cart-drawer>` only on success (`res.ok`); on `res.status === 'unknown'` displays `data-label-unconfirmed` inline with drawer closed; on other failures displays server error (or `data-label-error`) inline with `role="alert"`.

---

## ironwood-variant-picker

**File:** `assets/component--variant-picker.js`  
**CSS:** `assets/section--main-product.css` (`snippets/variant-picker.liquid`)  
**No-JS fallback:** Skipped for `product.has_only_default_variant`; native radio inputs remain focusable.

### Attributes

| Attribute | Target | Notes |
|---|---|---|
| `data-section-id` | `<ironwood-variant-picker>` | Shopify section ID for Section Rendering requests |
| `data-update-url` | `<ironwood-variant-picker>` | Set `"false"` to disable `window.history.replaceState` on variant or combined-listing changes |
| `data-product-url` | `<ironwood-variant-picker>` / `<input>` | Current product URL or alternate combined-listing `option_value.product_url` |
| `data-product-id` | `<ironwood-variant-picker>` | Product ID included in `theme:variant:changed` |
| `data-label-add` | `<ironwood-variant-picker>` | Localized "Add to cart" button label |
| `data-label-sold-out` | `<ironwood-variant-picker>` | Localized "Sold out" button label |
| `data-label-unavailable` | `<ironwood-variant-picker>` | Localized "Unavailable" button label |
| `data-label-error` | `<ironwood-variant-picker>` | Localized error message shown when an option fetch fails |
| `data-pending` | `<button>` | Set with `aria-busy="true"` on submit button while option GET is in flight; cleared on success or restored failure |
| `data-unavailable` | `<button>` | Applied when `buyState()` returns `'unavailable'` |
| `data-sold-out` | `<button>` | Applied when `buyState()` returns `'sold_out'` |
| `data-product-form-error` | `<p role="alert">` | Inline error element populated with `data-label-error` on non-OK/network failure |
| `data-option-value-id` | `<input type="radio">` | Shopify `option_value.id` sent in `option_values=` |
| `data-option-position` | `<input type="radio">` | 1-based option position used for focus restoration |
| `data-option-selected-value` | `<span>` | Legend text showing the active option value |
| `data-variant-picker` | `<div>` | Inner container swapped on same-product option changes |
| `data-variant-state` | `<div hidden>` | Server-rendered state carrier (no variant JSON, no variants loop) |
| `data-selected-variant-id` | `<div data-variant-state>` | Exact `product.selected_variant.id` (blank when combo does not exist) |
| `data-variant-available` | `<div data-variant-state>` | `"true"` or `"false"` for selected variant |
| `data-qty-min` | `<div data-variant-state>` | Quantity rule minimum |
| `data-qty-max` | `<div data-variant-state>` | Quantity rule maximum (empty if unbounded) |
| `data-qty-step` | `<div data-variant-state>` | Quantity rule increment |
| `data-featured-media-id` | `<div data-variant-state>` | Selected variant's featured media ID |
| `data-product-price` | `<div>` | Price container swapped on update; hidden when no matching variant |
| `data-product-sku-weight` | `<div>` | Ruled SKU/weight/vendor data-sheet table swapped on update |

### Behavior

- Uses `AbortController` + `createSequence()` so only the latest GET response renders; superseded requests do nothing.
- Before fetch, disables submit button, sets `data-pending` + `aria-busy="true"`, clears `input[name="id"]` to `""`, and dispatches `change`.
- On non-OK, network error (not `AbortError`), or OK response without `[data-variant-state]`, re-checks last committed radios, restores `input[name="id"]` and button via `buyState()`, and displays `data-label-error` in `[data-product-form-error]`.
- Never replaces `<ironwood-product-form>`; updates `input[name="id"]` and dispatches `change` so `payment_button` and `payment_terms` follow.
- Reads `form.getAttribute('id')` (never `form.id`), updates quantity `min`/`max`/`step`, clamps value with `clampCartQty`, dispatches `change`, and replaces URL with `replaceState ?variant=` unless `data-update-url="false"`.
- Dispatches `theme:variant:changed` with `{ sectionId, variantId, productId, available, featuredMediaId }`.
- Different `product_url`: replaces entire section content and updates URL via `replaceState` unless `data-update-url="false"`.

---

## ironwood-product-gallery

**File:** `assets/component--product-gallery.js`  
**CSS:** `assets/section--main-product.css` (`snippets/product-gallery.liquid`)  
**No-JS fallback:** Media items stack vertically; thumbnails and zoom dialog degrade cleanly.

### Attributes

| Attribute | Target | Notes |
|---|---|---|
| `data-section-id` | `<ironwood-product-gallery>` | Owning section ID matched against `theme:variant:changed` |
| `data-product-id` | `<ironwood-product-gallery>` | Product ID matched against `theme:variant:changed` |
| `data-zoom-dialog-id` | `<ironwood-product-gallery>` | Legacy attribute (replaced by PhotoSwipe in ADR-021) |
| `data-gallery-layout` | `<ironwood-product-gallery>` | Layout mode (`slideshow`, `grid`, `stacked`) |
| `data-thumb-position` | `<ironwood-product-gallery>` | Thumbnail placement (`left`, `bottom`, `none`) |
| `data-load-mode` | `<ironwood-product-gallery>` | Script loading mode (`visible`, `load`, `interaction`) |
| `data-zoom-enabled` | `<ironwood-product-gallery>` | `true` or `false` to toggle PhotoSwipe zoom |
| `data-zoom-trigger` | `<ironwood-product-gallery>` | `click` (image or button) or `button` (button only) |
| `data-pswp-css` | `<ironwood-product-gallery>` | Asset URL for lazy-loaded `vendor--photoswipe.css` |
| `data-label-close-zoom` | `<ironwood-product-gallery>` | Localized close button label for PhotoSwipe |
| `data-label-prev` | `<ironwood-product-gallery>` | Localized previous arrow label for PhotoSwipe |
| `data-label-next` | `<ironwood-product-gallery>` | Localized next arrow label for PhotoSwipe |
| `data-label-zoom` | `<ironwood-product-gallery>` | Localized zoom button label for PhotoSwipe |
| `data-label-slide-of` | `<ironwood-product-gallery>` | Localized slide counter template for live region |
| `data-compact` | `<ironwood-product-gallery>` | Boolean attribute for compact quick-view mode |
| `data-media-types` | `<ironwood-product-gallery>` | Comma-separated ordered media types |
| `data-pswp-width` | `<img>`, `<button>` | Real image width for PhotoSwipe |
| `data-pswp-height` | `<img>`, `<button>` | Real image height for PhotoSwipe |
| `data-swatch-img-src` | `<button>` (`component--card-swatches.js`) | Variant featured image URL for card swatch swap |
| `data-swatch-img-srcset` | `<button>` (`component--card-swatches.js`) | Responsive srcset for card swatch swap |
| `data-swatch-img-alt` | `<button>` (`component--card-swatches.js`) | Alt text for swapped card image |
| `data-swatch-variant-url` | `<button>` (`component--card-swatches.js`) | Variant URL applied to card link and quick view |
| `data-media-ids` | `<ironwood-product-gallery>` | Comma-separated ordered media IDs |
| `data-gallery-upgraded` | `<ironwood-product-gallery>` | Set after upgrade to enable horizontal scroll-snap carousel |
| `data-gallery-viewport` | `<div>` | Scroll-snap viewport element |
| `data-gallery-slide` | `<div>` | Individual media slide (`image`, `video`, `external_video`, `model`) |
| `data-media-id` | `<div>`, `<button>` | Shopify media ID |
| `data-media-index` | `<div>`, `<button>` | 0-based media index |
| `data-media-type` | `<div>` | Shopify `media.media_type` |
| `data-gallery-thumb` | `<button>` | Thumbnail button with `aria-current` |
| `data-gallery-zoom` | `<button>` | Opens zoom dialog with `data-zoom-src` and `data-zoom-alt` |
| `data-zoom-src` | `<button>` | High-res image URL loaded into zoom dialog |
| `data-zoom-alt` | `<button>` | Alt text for zoomed image |
| `data-zoom-body` | `<div>` | Mount container inside `<ironwood-dialog>` for zoomed `<img>` |

### Behavior

- Scrolls only the gallery viewport via `scrollBy({ left: delta, behavior })` where `delta = slide.getBoundingClientRect().left - viewport.getBoundingClientRect().left` (no `scrollIntoView`); respects `prefers-reduced-motion`.
- Jumps with `behavior: 'auto'` to the `aria-current="true"` slide on `init()`.
- Uses `IntersectionObserver` (`root = viewport`, `threshold = 0.6`) with `activeSlideIndex()` from `core--commerce-logic.js` to sync `aria-current` and pause inactive media on swipe without scrolling; disconnected in `disconnectedCallback()`.
| `data-zoom-image` | `<img>` | Dynamically created zoomed image element |

---

## ironwood-pickup-availability

**File:** `assets/component--pickup-availability.js`  
**CSS:** `assets/section--main-product.css` (`sections/pickup-availability.liquid`)  
**No-JS fallback:** Host starts `hidden` and degrades cleanly without JS.

### Attributes

| Attribute | Target | Notes |
|---|---|---|
| `data-section-id` | `<ironwood-pickup-availability>` | Owning section ID matched against `theme:variant:changed` |
| `data-root-url` | `<ironwood-pickup-availability>` | Locale-aware `routes.root_url` |
| `data-variant-id` | `<ironwood-pickup-availability>` | Initial selected variant ID |
| `data-pickup-content` | `<div>` | Inner container replaced by fetched pickup availability HTML |
| `data-pickup-location` | `<div>` | Presence marker confirming at least one pickup-enabled location |

### Behavior

- Fetches `{root}variants/{id}/?section_id=pickup-availability` on init and on matching `theme:variant:changed` events (`isMatchingSection`).
- Uses `AbortController` + `createSequence()` to discard stale responses.
- Hides host and clears content when variant ID is empty, response fails, or no `[data-pickup-location]` is returned.
- Dialog opens via existing delegated `[data-dialog-open]` on `<ironwood-dialog>`.

---

## ironwood-product-recommendations

**File:** `assets/component--product-recommendations.js`  
**CSS:** `assets/section--product-recommendations.css` (`sections/product-recommendations.liquid`, `sections/complementary-products.liquid`)  
**No-JS fallback:** Host renders unhidden (no padding, border, or heading box until `data-loaded="true"`) so `IntersectionObserver` can observe it; stays empty without JS unless server-rendered with `recommendations.performed?`.

### Attributes

| Attribute | Target | Notes |
|---|---|---|
| `data-section-id` | `<ironwood-product-recommendations>` | Owning section ID |
| `data-url` | `<ironwood-product-recommendations>` | Relative `routes.product_recommendations_url` with `section_id`, `product_id`, `limit`, `intent` |
| `data-loaded` | `<ironwood-product-recommendations>` | Set to `"true"` when items are present (server-rendered or injected); gates padding, border, and heading |
| `data-recommendations-content` | `<div>` | Inner container replaced by fetched recommendation HTML |
| `data-recommendations-item` | `<li>` | Presence marker confirming at least one recommendation product |

### Behavior

- Uses `shouldFetchRecommendations()` and `IntersectionObserver` (`rootMargin: '0px 0px 400px 0px'`) to fetch once when near the viewport.
- Uses `AbortController` cleaned up in `disconnectedCallback()`.
- Never renders `hidden` on server render (so `IntersectionObserver` fires); hides only after an empty or error response, removing `data-loaded`.
- Injected HTML emits no `<script>` tags; the host loads all component JS.

---

## ironwood-sticky-atc

**File:** `assets/component--sticky-atc.js`  
**CSS:** `assets/section--main-product.css` (`main-product` block `sticky_atc`)  
**No-JS fallback:** Renders with `inert` and stays hidden off-screen without JS.

### Attributes

| Attribute | Target | Notes |
|---|---|---|
| `data-section-id` | `<ironwood-sticky-atc>` | Owning product section ID |
| `data-sticky-visible` | `<ironwood-sticky-atc>` | Set when main add button has scrolled above viewport and no overlay is open |
| `data-sticky-price` | `<div>` | Mirror target synced from `[data-product-price]` |
| `data-sticky-submit` | `<button>` | Mirror button that triggers `mainForm.requestSubmit()` |

### Behavior

- Shows only when `shouldShowStickyAtc()` returns true (`targetBottom <= 0`, not intersecting, no drawer/dialog open).
- Sets `inert` when hidden and applies `scroll-padding-bottom` on `<html>` while visible (restored on hide/disconnect).
- Mirrors main button text/disabled state and price via `MutationObserver` and `theme:variant:changed`.
- Never creates a second `<form>`.

### Behavior

- RTL-aware arrow keys (`galleryKeyIndex()` from `core--commerce-logic.js`).
- Pauses inactive `<video>`, `<model-viewer>`, and embedded video iframes on switch.
- Switches active media on `theme:variant:changed` via `mediaIndexForId()`.
- Loads Shopify model viewer UI CSS/feature only when a `model` media item exists.

---

## ironwood-selling-plans

**File:** `assets/component--selling-plans.js`  
**CSS:** `assets/component--selling-plans.css` (`snippets/selling-plans.liquid`)  
**No-JS fallback:** Real `input[type="radio"][name="selling_plan"]` inputs inside the product `<form>` submit the selected plan ID (or empty value for one-time purchase).

### Attributes

| Attribute | Target | Notes |
|---|---|---|
| `data-section-id` | `<ironwood-selling-plans>` | Owning product section ID |
| `data-form-id` | `<ironwood-selling-plans>` | Owning `<form>` ID for `formdata` cleanup |
| `data-selling-plans-slot` | `<div>` | Inner container replaced by `ironwood-variant-picker` on variant change |
| `data-requires-selling-plan` | `<fieldset>` | `"true"` when `product.requires_selling_plan` is set |
| `data-selling-plan-input` | `<input type="radio">` | Radio input carrying formatted allocation/one-time price attributes |
| `data-price-formatted` | `<input type="radio">` | Money-formatted price for the chosen option |
| `data-compare-formatted` | `<input type="radio">` | Money-formatted compare-at price when greater than price |
| `data-label-regular` | `<input type="radio">` | Screen-reader regular price label |
| `data-label-sale` | `<input type="radio">` | Screen-reader sale price label |

### Behavior

- Rendered only when `product.selling_plan_groups.size > 0` and the active variant has `selling_plan_allocations`.
- Omits `"One-time purchase"` when `product.requires_selling_plan` is true.
- Deletes `selling_plan` from `FormData` via `formdata` event when `"One-time purchase"` is selected.
- Updates `[data-product-price]` via `textContent` on change and after `theme:variant:changed` scoped to `data-section-id`.

---

## ironwood-facets

**File:** `assets/component--facets.js`  
**CSS:** `assets/section--facets.css` (`snippets/facets.liquid`, `sections/main-collection.liquid`, `sections/main-search.liquid`)  
**No-JS fallback:** Real GET `<form>` with `<button type="submit">`, real remove/clear/pagination links.

### Attributes

| Attribute | Target | Notes |
|---|---|---|
| `data-section-id` | `<ironwood-facets>` | Owning section ID for Section Rendering requests |
| `data-facets-live` | `<div>` | `aria-live="polite"` announcement region for updated counts |
| `data-facets-form` | `<form>` | Intercepted GET filter/sort form |
| `data-facets-context` | `<form>` | Namespace (`desktop` or `mobile`) so both forms stay synced with unique IDs |
| `data-facets-results` | `<div>` | Results container swapped on fetch; receives `aria-busy="true"` while loading |
| `data-facets-active` | `<div>` | Active filter chips container |
| `data-facets-count` | `<p>` | Product/result count element |
| `data-facet-group` | `<details>` | Filter group key preserved across swaps |
| `data-facet-input` | `<input>` | Filter checkbox or price input triggering refresh on `change` |
| `data-facet-sort` | `<select>` | Sort selector triggering refresh on `change` |
| `data-facet-remove` | `<a>` | Active chip remove link |
| `data-facet-clear` | `<a>` | Clear-all filters link |
| `data-filter-layout` | `<div>` | Facet layout mode (`sidebar`, `horizontal`, or `drawer`) |
| `data-facets-list` | `<ul>` | Collapsible facet value list |
| `data-facets-limit` | `<ul>` | Maximum visible values before "Show N more" (default `8`) |
| `data-facet-item` | `<li>` | Individual facet value item |
| `data-facet-active` | `<li>` | Marks an active value so it stays visible when collapsed |
| `data-facets-toggle` | `<button>` | Expands or collapses overflow facet values |
| `data-label-more` | `<button>` | Template for collapsed count (`Show __COUNT__ more`) |
| `data-label-less` | `<button>` | Label shown when list is expanded |
| `data-facets-trigger-label` | `<span>` | Mobile filter button text (`Filter` / `Filter (N)`) swapped on AJAX |
| `data-facets-sort-form` | `<form>` | Mobile toolbar sort form swapped on AJAX |

### Behavior

- Uses `buildFacetUrls()` / `buildFacetFetchUrl()` and `createSequence()` from `core--commerce-logic.js`.
- Aborts stale GET requests with `AbortController` cleaned up in `disconnectedCallback()`.
- Updates URL with `history.pushState` and handles `popstate` without pushing.
- Preserves open `<details>` groups and restores focus; navigates normally on fetch error or missing results markup.

---

## ironwood-slideshow

**File:** `assets/component--slideshow.js`  
**CSS:** `assets/section--slideshow.css` (`sections/slideshow.liquid`)  
**No-JS fallback:** CSS scroll-snap swipeable track with all slides accessible.

### Attributes

| Attribute | Target | Notes |
|---|---|---|
| `data-autoplay` | `<ironwood-slideshow>` | `"true"` or `"false"` (default `"false"`) |
| `data-interval` | `<ironwood-slideshow>` | Autoplay interval in milliseconds |
| `data-label-pause` | `<ironwood-slideshow>` | Localized Pause button label |
| `data-label-play` | `<ironwood-slideshow>` | Localized Play button label |
| `data-slideshow-track` | `<div>` | Scroll-snap container |
| `data-slideshow-slide` | `<div>` | Individual slide item |
| `data-slideshow-prev` | `<button>` | Previous slide button |
| `data-slideshow-next` | `<button>` | Next slide button |
| `data-slideshow-dot` | `<button>` | Slide dot button (0-based index) |
| `data-slideshow-pause` | `<button>` | Pause/play toggle button |

---

## ironwood-deferred-media

**File:** `assets/component--deferred-media.js`  
**CSS:** `assets/section--video.css` (`sections/video.liquid`)  
**No-JS fallback:** Poster image remains visible cleanly with no autoplay.

### Attributes

| Attribute | Target | Notes |
|---|---|---|
| `data-media-deferred` | `<ironwood-deferred-media>` | Host wrapper marking deferred playback |
| `data-deferred-trigger` | `<button>` | Click button that mounts the template media |
| `data-deferred-template` | `<template>` | Holds `<video>` or `<iframe>` until click |
| `data-loaded` | `<ironwood-deferred-media>` | Set after media is mounted |

---

## ironwood-project-kit

**File:** `assets/component--project-kit.js`  
**CSS:** `assets/section--project-kit.css` (`sections/project-kit.liquid`)  
**No-JS fallback:** Direct product links remain navigable.

### Attributes

| Attribute | Target | Notes |
|---|---|---|
| `data-add-url` | `<ironwood-project-kit>` | `/cart/add.js` endpoint |
| `data-currency-code` | `<ironwood-project-kit>` | Cart ISO currency code for live total |
| `data-msg-empty` | `<ironwood-project-kit>` | Error when no available items are checked |
| `data-msg-added` | `<ironwood-project-kit>` | Success message after batch add |
| `data-msg-network` | `<ironwood-project-kit>` | Ambiguous response message (never re-POSTs) |
| `data-msg-error` | `<ironwood-project-kit>` | Fallback HTTP/422 error message |
| `data-kit-row` | `<li>` | Product row wrapper |
| `data-kit-check` | `<input>` | Selection checkbox |
| `data-kit-variant` | `<select>` / `<input>` | Selected variant ID source |
| `data-price-cents` | `<option>` / `<input>` | Variant price in minor units |
| `data-available` | `<option>` / `<input>` | Variant availability boolean string |
| `data-kit-qty` | `<input>` | Quantity input |
| `data-kit-total` | `<output>` | Live total display |
| `data-kit-submit` | `<button>` | Single batched add-to-cart button |
| `data-kit-status` | `<p>` | Accessible status/alert feedback |

---

## ironwood-coverage-calculator

**File:** `assets/component--coverage-calculator.js`  
**CSS:** `assets/section--coverage-calculator.css` (`sections/main-product.liquid`)  
**No-JS fallback:** Hidden when no coverage data is set; quantity input stays directly usable.

### Attributes

| Attribute | Target | Notes |
|---|---|---|
| `data-coverage-per-unit` | `<ironwood-coverage-calculator>` | Coverage per unit from dynamic source |
| `data-coverage-unit` | `<ironwood-coverage-calculator>` | Source unit (`m2` or `ft2`) |
| `data-form-id` | `<ironwood-coverage-calculator>` | Owning product form ID to fill quantity |
| `data-label-one` | `<ironwood-coverage-calculator>` | Singular result template (`__COUNT__`) |
| `data-label-other` | `<ironwood-coverage-calculator>` | Plural result template (`__COUNT__`) |
| `data-coverage-area` | `<input>` | Target area input |
| `data-coverage-unit-select` | `<select>` | Target area unit (`m2` / `ft2`) |
| `data-coverage-waste` | `<input>` | Extra waste percentage |
| `data-coverage-result` | `<output>` | Rounded-up unit count display |
| `data-coverage-apply` | `<button>` | Writes rounded-up units into quantity input |
- Injected product cards upgrade `<ironwood-product-form>` automatically via host-loaded `component--product-form.js`.

---

## ironwood-predictive-search

**File:** `assets/component--predictive-search.js`  
**CSS:** `assets/component--predictive-search.css` (`sections/header.liquid`, `sections/predictive-search.liquid`)  
**No-JS fallback:** Header search icon stays a real `<a href="{{ routes.search_url }}">` link; dialog form is a real GET form to `routes.search_url`.

### Attributes

| Attribute | Target | Notes |
|---|---|---|
| `data-predictive-search-open` | `<a>` | Header search trigger intercepted to open `#predictive-search-dialog` |
| `data-predictive-url` | `<ironwood-predictive-search>` | Locale-aware `routes.predictive_search_url` |
| `data-search-url` | `<ironwood-predictive-search>` | Locale-aware `routes.search_url` for popular/recent term links |
| `data-popular-searches` | `<ironwood-predictive-search>` | Comma-separated merchant popular search terms |
| `data-label-popular` | `<ironwood-predictive-search>` | Localized popular group heading |
| `data-label-recent` | `<ironwood-predictive-search>` | Localized recent group heading |
| `data-label-clear-recent` | `<ironwood-predictive-search>` | Localized clear recent button label |
| `data-predictive-clear-recent` | `<button>` | Clears privacy-gated recent searches |
| `data-search-term` | `<a>` | Search term stored on click when preferences consent is granted |
| `data-results-label-one` | `<ironwood-predictive-search>` | Singular announcement template |
| `data-results-label-other` | `<ironwood-predictive-search>` | Plural announcement template with `__COUNT__` |
| `data-predictive-input` | `<input type="search">` | ARIA combobox input |
| `data-predictive-results` | `<div>` | Container for fetched `predictive-search` section HTML |
| `data-predictive-search-results` | `<div>` | Root marker inside `sections/predictive-search.liquid` |
| `data-results-count` | `<div>` | Total suggestion count across all resource groups |
| `data-predictive-live` | `<div>` | `aria-live="polite"` result count announcer |

### Behavior

- Debounces input (`250ms`), aborts stale GET requests with `AbortController` + `createSequence()`.
- Fetches `routes.predictive_search_url?q=...&section_id=predictive-search&resources[type]=product,collection,page,article,query`.
- Keyboard navigation: `ArrowDown`, `ArrowUp`, `Enter` (follows active option or submits form), `Escape` (clears open suggestions before dialog closes).
- On error, non-OK HTTP, or unsupported locale, clears suggestions silently so normal GET search remains usable.

---

## ironwood-quick-view

**File:** `assets/component--quick-view.js`  
**CSS:** `assets/component--quick-view.css` (`sections/quick-view.liquid`, `snippets/product-card.liquid`)  
**No-JS fallback:** `"Choose options"` remains a real `<a href="{{ product.url }}">` link to the PDP.

### Attributes

| Attribute | Target | Notes |
|---|---|---|
| `data-quick-view-trigger` | `<a>` | Card trigger intercepted on unmodified left click |
| `data-quick-view-url` | `<a>` | Relative product URL passed to `buildQuickViewUrl()` |
| `data-quick-view-root` | `<section>` | Root inside `sections/quick-view.liquid` (`id="{section.id}-root"`) |
| `data-quick-view-title` | `<section>` | Localized dialog heading text |
| `data-quick-view-heading` | `<h2>` | Dialog heading updated from fetched section |
| `data-quick-view-body` | `<div>` | Dialog content slot populated with fetched quick-view markup |

### Behavior

- Lazily mounts one singleton `<ironwood-quick-view>` containing `<ironwood-dialog id="quick-view-dialog">`.
- Fetches `{product.url}?section_id=quick-view` with `AbortController` + `createSequence()`; navigates to the PDP on error or missing markup.
- Reuses `snippets/product-block.liquid` with `data-update-url="false"` and IDs scoped to `section.id`; emits no `<script>` tags.
- `closeForCart()` closes the dialog with `{ restoreFocus: false }` and returns the card trigger to `ironwood-product-form` so closing the cart drawer restores focus to the card trigger.

---

## ironwood-recently-viewed

**File:** `assets/component--recently-viewed.js`  
**CSS:** `assets/section--recently-viewed.css` (`sections/recently-viewed.liquid`, `sections/recently-viewed-card.liquid`)  
**No-JS fallback:** Host starts `hidden` and stays hidden without JS or without preferences consent.

### Attributes

| Attribute | Target | Notes |
|---|---|---|
| `data-root-url` | `<ironwood-recently-viewed>` | Locale-aware `routes.root_url` |
| `data-current-handle` | `<ironwood-recently-viewed>` | Current product handle to record and exclude from display |
| `data-limit` | `<ironwood-recently-viewed>` | Maximum cards rendered (capped at 8) |
| `data-recent-list` | `<ul>` | Target list populated with fetched card HTML |
| `data-recent-clear` | `<button>` | Clears stored handles and hides section |
| `data-recent-card` | `<div>` | Marker inside `sections/recently-viewed-card.liquid` |

### Behavior

- Stores up to 8 handles via `core--storage` ONLY when `canPersistNonEssential()` from `core--privacy` returns true.
- Fetches `{root}products/{handle}?section_id=recently-viewed-card` with `AbortController`; drops failed/404/empty cards.
- Injected HTML contains no `<script>` tags.

---

## ironwood-project-guide

**File:** `assets/component--project-guide.js`  
**CSS:** `assets/section--project-guide.css` (`sections/project-guide.liquid`)  
**No-JS fallback:** Native `<form action="/cart/add" method="post">` submits selected items directly to cart.

### Attributes

| Attribute | Target | Notes |
|---|---|---|
| `data-add-url` | `<ironwood-project-guide>` | `/cart/add.js` endpoint |
| `data-currency-code` | `<ironwood-project-guide>` | Cart ISO currency code for live total |
| `data-msg-empty` | `<ironwood-project-guide>` | Error when no available items are checked |
| `data-msg-added` | `<ironwood-project-guide>` | Success message after batch add |
| `data-msg-network` | `<ironwood-project-guide>` | Ambiguous response message (never re-POSTs) |
| `data-msg-error` | `<ironwood-project-guide>` | Fallback HTTP/422 error message |
| `data-msg-calc-filled` | `<ironwood-project-guide>` | Status template after filling quantities from calculator (`__COUNT__`) |
| `data-guide-form` | `<form>` | Native `/cart/add` form intercepted for single AJAX batch add |
| `data-guide-row` | `<li>` | Material row wrapper |
| `data-guide-check` | `<input>` | Selection checkbox |
| `data-guide-variant` | `<select>` / `<input>` | Selected variant ID source |
| `data-guide-qty` | `<input>` | Quantity input clamped to `max` when set |
| `data-max-qty` | `<option>` / `<input>` | Real Shopify inventory limit when tracked and deny policy |
| `data-stock-note` | `<option>` | Localized remaining stock note for selected variant |
| `data-guide-stock` | `<p>` | Inline stock limit note element |
| `data-guide-total` | `<span>` | Live total display |
| `data-guide-submit` | `<button>` | Single batched add-to-cart button |
| `data-guide-status` | `<p>` | Accessible status/alert feedback |
| `data-guide-calc` | `<div>` | Optional coverage calculator container |
| `data-guide-calc-area` | `<input>` | Target area input |
| `data-guide-calc-unit` | `<select>` | Target area unit (`m2` / `ft2`) |
| `data-guide-calc-waste` | `<input>` | Waste percentage input |
| `data-guide-calc-apply` | `<button>` | Fills quantities for rows with `data-uses-coverage="true"` |
| `data-guide-calc-status` | `<p>` | Calculator fill feedback |
| `data-uses-coverage` | `<li>` | Marks material rows updated by calculator |
| `data-coverage-per-unit` | `<li>` | Coverage per unit in square meters |

---

## ironwood-before-after

**File:** `assets/component--before-after.js`  
**CSS:** `assets/section--before-after.css` (`sections/before-after.liquid`)  
**No-JS fallback:** Initial split displays at `start_position` with both labels visible.

### Attributes

| Attribute | Target | Notes |
|---|---|---|
| `data-ba-start` | `<ironwood-before-after>` | Initial split percentage (`10..90`) |
| `data-ba-range` | `<input type="range">` | Native range slider controlling `--ba-pos` (`0..100`) |

---

## ironwood-quick-order-list

**File:** `assets/component--quick-order-list.js`  
**CSS:** `assets/section--quick-order-list.css` (`sections/quick-order-list.liquid`)  
**No-JS fallback:** Native `<form action="/cart/add" method="post">` submits all rows directly.

### Attributes

| Attribute | Target | Notes |
|---|---|---|
| `data-qo-form` | `<form>` | Native cart add form intercepted for single batched POST |
| `data-qo-qty` | `<input type="number">` | Variant quantity input |
| `data-qo-variant-id` | `<input>` | Variant ID |
| `data-qo-price-cents` | `<input>` | Price in minor units |
| `data-qo-step` | `<input>` | Shopify `quantity_rule.increment` |
| `data-qo-max` | `<input>` | Max allowed quantity from rule or tracked inventory |
| `data-qo-total` | `<span>` | Live total output |
| `data-qo-submit` | `<button>` | Single batched add button |
| `data-qo-status` | `<p>` | Status or alert message |

---

## ironwood-product-tabs

**File:** `assets/component--product-tabs.js`  
**CSS:** `assets/section--product-tabs.css` (`sections/product-tabs.liquid`)  
**No-JS fallback:** Tab links point to real collection URLs; first tab renders server-side.

### Attributes

| Attribute | Target | Notes |
|---|---|---|
| `data-tab-trigger` | `<a role="tab">` | Tab trigger index |
| `data-tab-panel` | `<div role="tabpanel">` | Panel index |
| `data-tab-template` | `<template>` | Deferred panel markup cloned on first activation |

---

## ironwood-image-gallery

**File:** `assets/component--image-gallery.js`  
**CSS:** `assets/section--image-gallery.css` (`sections/image-gallery.liquid`)  
**No-JS fallback:** Direct anchor links to full-resolution images.

### Attributes

| Attribute | Target | Notes |
|---|---|---|
| `data-gallery-zoom-enabled` | `<ironwood-image-gallery>` | `"true"` or `"false"` |
| `data-pswp-css` | `<ironwood-image-gallery>` | Asset URL for lazy-loaded `vendor--photoswipe.css` |
| `data-gallery-item-link` | `<a>` | Gallery image link opening PhotoSwipe lightbox |

---

## ironwood-scrolling-text

**File:** `assets/component--scrolling-text.js`  
**CSS:** `assets/section--scrolling-text.css` (`sections/scrolling-text.liquid`)  
**No-JS fallback:** CSS marquee runs cleanly; static wrapped row under `prefers-reduced-motion: reduce`.

### Attributes

| Attribute | Target | Notes |
|---|---|---|
| `data-marquee-toggle` | `<button>` | Pause/play toggle button |
| `data-marquee-track` | `<div>` | Animated track wrapper |

---

## core--events.js — Extended Event Table

| Constant | Event name | Phase | Detail payload |
|----------|-----------|-------|----------------|
| `CART_UPDATED` | `theme:cart:updated` | 4 | `{ cart }` |
| `CART_ERROR` | `theme:cart:error` | 4 | `{ message, status }` |
| `DRAWER_OPENED` | `theme:drawer:opened` | 2c | `{ id, kind: 'drawer', trigger }` |
| `DRAWER_CLOSED` | `theme:drawer:closed` | 2c | `{ id, kind: 'drawer', trigger: null }` |
| `DIALOG_OPENED` | `theme:dialog:opened` | 2c | `{ id, kind: 'dialog', trigger }` |
| `DIALOG_CLOSED` | `theme:dialog:closed` | 2c | `{ id, kind: 'dialog', trigger: null }` |
| `VARIANT_CHANGED` | `theme:variant:changed` | 4 | `{ sectionId, variantId, productId, available, featuredMediaId }` |
| `SEARCH_OPENED` | `theme:search:opened` | 3 | `{}` |
| `SEARCH_CLOSED` | `theme:search:closed` | 3 | `{}` |
| `SECTION_REINIT` | `theme:section:reinit` | 2a | `{ sectionId }` |
| `QUANTITY_CHANGED` | `theme:quantity:changed` | 2d | `{ id, value, previous, min, max }` |
| `BUSY_CHANGED` | `theme:busy:changed` | 2d | `{ element, busy: boolean }` |
