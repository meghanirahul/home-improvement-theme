---
trigger: glob
globs: ["assets/*.js"]
description: "Web Component lifecycle, registration guards, AbortController, event communication, editor events — for any .js file."
---

# Web Components & JS Architecture Checklist

**Full spec:** `docs/specs/05-javascript-web-components.md`

## File Naming (flat assets/)
- `component--{name}.js`, `feature--{name}.js`, `util--{name}.js`, `core--{name}.js`, `vendor--{lib}.js` [JS-004, ADR-002]

## Web Component Standards
- `class ComponentName extends HTMLElement` [JS-001]
- `connectedCallback()` for init; `disconnectedCallback()` for cleanup [JS-006]
- Guard registration: `if (!customElements.get('tag-name')) customElements.define('tag-name', Cls)` [JS-008]
- Encapsulated class methods; no duplicate event listeners [JS-006]
- Use `AbortController` for event-listener cleanup [JS-007]
- Clean up all timers, observers, and animations in `disconnectedCallback()` [JS-006]
- Handle missing optional elements safely [JS-007]
- Support safe repeated initialisation [JS-006]

## Shopify Editor Events
- Handle: `shopify:section:load`, `shopify:section:unload`, `shopify:section:reorder`, `shopify:block:select`, `shopify:block:deselect` [JS-011]
- Avoid duplicate listeners/init on editor reload [JS-011]

## Component Communication
- Native browser events or custom events with well-defined names [JS-009]
- No uncontrolled global event buses [JS-010]
- No direct internal coupling between components (e.g., ATC → cart via event, not direct call) [JS-010]

## Loading Strategy
- Defer non-critical scripts; load functionality only when needed [JS-012–013]
- Passive listeners; debounce/throttle appropriate events [JS-013]
- No React, Vue, or unnecessary frameworks [JS-019]
- No global self-executing functions that depend on DOM being present at load [JS-012]

## Prohibited
- One giant JS file containing all logic [JS-018]
- Global selectors damaging unrelated sections [JS-018]
- Fake interactive controls or dummy add-to-cart [JS-018]
- Unnecessary third-party dependencies [JS-018]
- Browser console errors [JS-018]
