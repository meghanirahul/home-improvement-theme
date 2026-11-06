---
name: web-component-author
description: "Author a Shopify-safe Web Component: lifecycle, registration guards, AbortController, editor events."
---

# Web Component Author Skill

## Before Writing

1. Read `docs/specs/05-javascript-web-components.md` (JS-001–019).
2. Read `.agents/rules/web-components.md` for the checklist.
3. Determine file name: `component--{name}.js` in `assets/`.

## Component Template Pattern

```js
class MyComponent extends HTMLElement {
  connectedCallback() {
    this.abortController = new AbortController();
    const signal = this.abortController.signal;
    // Add listeners with { signal } so they auto-clean
    this.addEventListener('click', this.handleClick.bind(this), { signal });
    // Handle Shopify editor events
    document.addEventListener('shopify:section:unload', this.onUnload.bind(this), { signal });
  }

  disconnectedCallback() {
    this.abortController?.abort();
  }

  onUnload() { this.abortController?.abort(); }
  handleClick(e) { /* ... */ }
}

if (!customElements.get('my-component')) {
  customElements.define('my-component', MyComponent);
}
```

## Checklist

- [ ] Extends `HTMLElement`; unique meaningful tag name
- [ ] `connectedCallback()` for init; `disconnectedCallback()` for cleanup
- [ ] `AbortController` used for all event listener cleanup
- [ ] Handles `shopify:section:load` and `shopify:section:unload`
- [ ] `customElements.get()` guard before `define()`
- [ ] Handles missing optional elements safely (null checks)
- [ ] No duplicate event listeners possible on repeated `connectedCallback()`
- [ ] All timers/observers/animations cleaned up in `disconnectedCallback()`
- [ ] No global state mutations that survive component removal
- [ ] Custom events have well-defined names and documented payloads
