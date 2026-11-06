# 05 — JavaScript & Web Components

**Purpose:** JS module architecture, Web Component conventions, lifecycle, registration, cleanup, editor events, loading strategy, component communication. Read before writing any JS file.
**Sources:** S1§8, S2§4, S3 (Phase 2)
**ID prefix:** JS

---

## Architecture

- [JS-001] [S2§4] Build JS using native Web Components and class-based architecture. `class ComponentName extends HTMLElement`. Avoid global functions, loosely organised DOM manipulation, massive event-listener scripts.
- [JS-002] [S2§4] Each functional component owns its behaviour, lifecycle, events and cleanup.
- [JS-003] [S1§8] Modular JS. Prefer small reusable Web Components. Predictable initialisation and cleanup. Prevent duplicate event listeners. Safe when sections dynamically loaded or re-rendered.

## File Naming (Flat Assets, ADR-002)

- [JS-004] [S2§4, ADR-002] `assets/` is flat. JS file naming: `component--{name}.js` for Web Components, `feature--{name}.js` for complex features, `util--{name}.js` for utilities, `core--{name}.js` for foundation modules (request layer, state, etc.). `theme.js` as global entry.
- [JS-005] [S2§4] Conceptual logical grouping: core/ (request layer, caches, storage, state, privacy utilities → Phase 2), components/ (product-card, quantity-selector, etc.), features/ (cart-drawer, predictive-search, etc.), utils/ (DOM, a11y, animation).

## Web Component Standards

- [JS-006] [S2§4] Each component must: extend `HTMLElement` where appropriate; unique meaningful custom element tag; use `connectedCallback()` for init; `disconnectedCallback()` for cleanup; `attributeChangedCallback()` only where observed attributes needed; encapsulated class methods; manage component-specific event listeners; avoid duplicate listeners; support safe repeated initialisation; clean up timers/observers/animations; avoid leaking references after DOM removal.
- [JS-007] [S2§4] Use `AbortController` where appropriate for event-listener cleanup. Support dynamic Shopify section rendering. Handle missing optional elements safely. Avoid unnecessary DOM queries and repeated operations.
- [JS-008] [S2§4] Registration guard: `if (!customElements.get('tag-name')) customElements.define('tag-name', ClassName)`. Do not create separate components for every minor markup element unnecessarily.

## Component Communication

- [JS-009] [S2§4] Predictable communication patterns: native browser events, custom events, well-defined event names, event delegation where appropriate, clearly documented event payloads.
- [JS-010] [S2§4] Avoid uncontrolled global event buses and tightly coupled components. Add-to-cart communicates with cart via documented event or shared integration layer, not direct internal coupling.

## Shopify Theme Editor Events

- [JS-011] [S2§4, SHP-022] Handle: `shopify:section:load`, `shopify:section:unload`, `shopify:section:reorder`, `shopify:block:select`, `shopify:block:deselect`. Avoid duplicate listeners/initialisation on section reload. Correct cleanup on element removal.

## Loading Strategy

- [JS-012] [S2§4] Use modular files. ES modules where appropriate. Avoid loading unnecessary functionality globally. Load expensive features only when required. Keep critical storefront interactions lightweight. Avoid depending on third-party libraries for basic interactions. Graceful degradation when optional components missing. Sensible fallbacks when JS unavailable.
- [JS-013] [S1§10] Defer non-critical scripts. Load functionality only when needed. Avoid long-running main-thread work. Use event delegation appropriately. Use passive listeners where applicable. Debounce and throttle appropriate events. Use requestAnimationFrame where suitable. Avoid excessive DOM manipulation.

## Required Component Examples

- [JS-014] [S2§4] Example components to build (not exhaustive): `header-drawer.js`, `mega-menu.js`, `predictive-search.js`, `product-gallery.js`, `product-form.js`, `variant-picker.js`, `quantity-selector.js`, `cart-drawer.js`, `cart-items.js`, `quick-add.js`, `filter-drawer.js`, `sort-control.js`, `modal-dialog.js`, `accordion-component.js`, `media-gallery.js`, `scroll-reveal.js`.

## Phase 2 Foundation Components

- [JS-015] [S3§Phase2] Phase 2 reusable components: buttons, drawers, dialogs, accordions, tabs, quantity selectors, product badges, form controls, loading indicators, notification components, responsive media components.
- [JS-016] [S3§Phase2] Phase 2 gate: components must initialise safely, clean up correctly, survive Shopify Theme Editor section reloads without duplicate event listeners or registration errors.

## Phase 2 Core Infrastructure (request layer → Phase 2, not later phases)

- [JS-017] [S3§Phase2, S4§10–12] Core infrastructure in Phase 2: JS module structure, Web Component base conventions, custom element registration strategy, component lifecycle management, event handling architecture, custom event conventions, DOM utilities, accessibility utilities, animation utilities, Theme Editor event handling, component cleanup strategy, error handling and safe initialisation. ALSO: request layer, caches, storage namespaces, state utilities, privacy utilities (shared foundations belong in earliest phase that depends on them).

## Prohibited JS Patterns

- [JS-018] [S1§8] Avoid: one giant JS file containing all logic; global selectors damaging unrelated sections; unnecessary third-party dependencies; deprecated Shopify APIs; unnecessary external requests; fake interactive controls; dummy ATC functionality; placeholder buttons with no functionality; browser console errors.
- [JS-019] [S1§8] Do not add React, Vue, or another frontend framework to a native Liquid theme. Do not create external app/database/backend unless explicitly required by Shopify platform functionality.
