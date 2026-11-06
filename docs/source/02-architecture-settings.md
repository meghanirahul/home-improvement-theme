# ADDITIONAL MASTER REQUIREMENT — ADVANCED THEME ARCHITECTURE, GLOBAL SETTINGS & DESIGN SYSTEM

This requirement is mandatory and applies to the entire theme, not just individual sections.

Act as a principal Shopify theme architect responsible for building a commercially competitive, award-winning premium Shopify theme comparable in architectural quality, customisation depth and maintainability to leading professional Shopify Theme Store products.

Do not build this theme as a collection of independent Liquid sections with duplicated CSS and JavaScript.

Build a unified, configurable, modular theme ecosystem with a proper global design system, reusable components, configuration architecture, localisation framework and component-based JavaScript.

## 1. PROFESSIONAL GLOBAL THEME SETTINGS

Implement a comprehensive global theme settings system through:

`config/settings_schema.json`

`config/settings_data.json`

`locales/en.default.json`

The Theme Editor must provide premium-level global customisation, not just basic colour pickers and typography controls.

Organise settings into meaningful categories and professional configuration groups.

### A. Global design settings

Include configurable options for:

- Primary, secondary and accent colours.
- Background and surface colours.
- Heading and body text colours.
- Border and divider colours.
- Interactive and hover colours.
- Success, warning and error colours.
- Global light and dark colour schemes.
- Section background schemes.
- Global opacity and overlay settings where appropriate.

Support Shopify colour schemes and make them reusable across sections.

### B. Typography settings

Provide global controls for:

- Heading font.
- Body font.
- Navigation font where appropriate.
- Button font.
- Heading scale.
- Body text scale.
- Product title scale.
- Display typography.
- Font weight.
- Letter spacing.
- Line height.
- Text transformation.
- Responsive typography behaviour.

Use Shopify's native font picker and font objects wherever applicable.

Avoid unnecessary custom font dependencies.

### C. Layout and spacing settings

Provide global controls for:

- Maximum page width.
- Main content width.
- Desktop grid width.
- Mobile content padding.
- Desktop content padding.
- Section spacing.
- Container spacing.
- Grid gap.
- Product grid gap.
- Border radius.
- Component spacing.
- Header height.
- Footer spacing.

Create consistent responsive behaviour from these settings.

### D. Global component appearance

Include theme-wide settings for:

- Primary and secondary buttons.
- Button height and padding.
- Button radius.
- Button border.
- Button hover behaviour.
- Input fields.
- Form controls.
- Product cards.
- Collection cards.
- Image treatments.
- Product badges.
- Navigation appearance.
- Drawers.
- Modals.
- Search overlays.
- Cart drawer.
- Pagination.
- Breadcrumbs.

These global settings must establish the default component appearance, while allowing individual sections to override relevant settings where appropriate.

### E. Global animation and motion settings

Provide controls for:

- Global animation enable/disable.
- Animation intensity.
- Entrance animation preference.
- Scroll reveal behaviour.
- Hover interaction intensity.
- Transition duration.
- Motion preferences.
- Parallax enable/disable.

Respect the operating-system reduced-motion setting.

Ensure the global animation configuration is consistently consumed by every relevant component.

### F. Header, navigation, cart and product settings

Create a logical collection of global controls for:

- Header behaviour.
- Sticky header.
- Transparent header.
- Navigation layout.
- Mega menu behaviour.
- Search interface.
- Cart behaviour.
- Quick add behaviour.
- Product card presentation.
- Product image ratios.
- Variant swatches.
- Product badges.
- Product information display.
- Collection presentation.

Do not place unrelated settings into one enormous configuration group.

## 2. GLOBAL DESIGN TOKEN AND VARIABLE ARCHITECTURE

Create a professional design-token system.

Do not hard-code repeated visual values independently across sections.

Establish central CSS custom properties generated from Shopify global theme settings.

Use consistent naming conventions, for example:

- `--color-background`
- `--color-foreground`
- `--color-primary`
- `--color-secondary`
- `--color-accent`
- `--color-border`
- `--color-muted`
- `--font-heading`
- `--font-body`
- `--font-size-base`
- `--page-width`
- `--content-width`
- `--section-spacing`
- `--grid-gap`
- `--button-radius`
- `--card-radius`
- `--motion-duration`
- `--motion-easing`

These are illustrative names; establish a complete naming convention for the actual theme.

### Token requirements

1. Global theme settings must be reflected in CSS variables.
2. Components must consume shared variables rather than duplicate fixed values.
3. Colour schemes must expose their own scoped variables.
4. Responsive tokens must support mobile, tablet and desktop.
5. Interactive states must follow consistent global styling rules.
6. Component-level overrides must not unexpectedly change unrelated components.
7. Variable defaults must prevent broken rendering when a setting is empty or unavailable.

Use a maintainable architecture where global tokens and component-specific variables are clearly separated.

Avoid excessive inline styling and repeated hard-coded pixel values.

## 3. ADVANCED CSS ARCHITECTURE

Create a dedicated and maintainable global CSS architecture.

Suggested organisation:

`assets/`
- `base.css`
- `tokens.css`
- `layout.css`
- `typography.css`
- `utilities.css`
- `components.css`
- `animations.css`
- `responsive.css`
- `theme.css`

Organise or adapt this structure according to the actual theme requirements.

### CSS engineering standards

- Use CSS custom properties extensively.
- Use BEM-inspired or another consistent component naming convention.
- Scope component styles.
- Avoid uncontrolled global selectors.
- Avoid `!important` except for a documented exceptional case.
- Avoid duplicated declarations.
- Avoid unnecessary CSS specificity.
- Avoid conflicting breakpoint definitions.
- Use logical properties where appropriate.
- Use modern responsive CSS.
- Support container queries where beneficial.
- Support touch, hover and focus states appropriately.
- Maintain a consistent spacing and typography scale.

Create clear boundaries between:

1. Global design tokens.
2. Base/reset styles.
3. Layout primitives.
4. Reusable UI components.
5. Section-specific styles.
6. Animation styles.
7. Responsive adjustments.

Never use the same generic CSS class names across unrelated components.

Ensure one section cannot accidentally break the styling of another section.

## 4. PROFESSIONAL JAVASCRIPT WEB COMPONENT ARCHITECTURE

This requirement is particularly important.

Build JavaScript using native Web Components and class-based architecture.

Avoid writing a theme that depends on global functions, loosely organised DOM manipulation and massive event-listener scripts.

Prefer:

`class ComponentName extends HTMLElement`

Each functional component should own its behaviour, lifecycle, events and cleanup.

### Suggested architecture

`assets/js/`
- `theme.js`
- `core/`
- `components/`
- `features/`
- `modules/`
- `utils/`

Example component separation:

`header-drawer.js`

`mega-menu.js`

`predictive-search.js`

`product-gallery.js`

`product-form.js`

`variant-picker.js`

`quantity-selector.js`

`cart-drawer.js`

`cart-items.js`

`quick-add.js`

`filter-drawer.js`

`sort-control.js`

`modal-dialog.js`

`accordion-component.js`

`media-gallery.js`

`scroll-reveal.js`

These are architectural examples. Determine the final component boundaries based on actual functionality.

### Web Component implementation standards

Each component must:

- Extend `HTMLElement` where appropriate.
- Have a unique and meaningful custom element tag.
- Use `connectedCallback()` for initialisation.
- Use `disconnectedCallback()` for cleanup.
- Use `attributeChangedCallback()` only where observed attributes are needed.
- Use encapsulated class methods.
- Manage component-specific event listeners.
- Avoid attaching duplicate listeners.
- Support safe repeated initialisation.
- Clean up timers, observers and animations.
- Avoid leaking references after removal from the DOM.
- Use `AbortController` where appropriate for event-listener cleanup.
- Support dynamic Shopify section rendering.
- Handle missing optional elements safely.
- Avoid unnecessary DOM queries and repeated operations.

Use a consistent custom element registration strategy.

Guard registrations with `customElements.get()` to prevent duplicate registration errors.

Do not create separate components for every minor markup element unnecessarily.

### Communication between components

Create predictable communication patterns.

Use:

- Native browser events.
- Custom events.
- Well-defined event names.
- Event delegation where appropriate.
- Clearly documented event payloads.

Avoid uncontrolled global event buses and tightly coupled components.

For example, an add-to-cart component should communicate with the cart system through a documented event or shared integration layer rather than directly depending on internal implementation details of the cart drawer.

### Shopify Theme Editor lifecycle

Ensure Web Components work correctly when Shopify dynamically loads, unloads, reorders or re-renders sections.

Handle relevant Shopify editor events, including:

- `shopify:section:load`
- `shopify:section:unload`
- `shopify:section:reorder`
- `shopify:block:select`
- `shopify:block:deselect`

Avoid duplicate listeners and duplicate initialisation when the editor reloads a section.

Implement correct cleanup when elements are removed.

### JavaScript loading strategy

- Use modular files.
- Use ES modules where appropriate.
- Avoid loading unnecessary functionality globally.
- Load expensive features only when required.
- Keep critical storefront interactions lightweight.
- Avoid depending on third-party libraries for basic interactions.
- Ensure missing optional components do not break the entire theme.
- Provide sensible fallbacks when JavaScript is unavailable.

Use GSAP or another permitted library only for interactions that genuinely justify it.

## 5. CONFIGURATION AND LOCALISATION ARCHITECTURE

All merchant-editable and customer-visible functionality must follow Shopify conventions.

### Configuration

Use:

- `config/settings_schema.json` for global theme configuration.
- `config/settings_data.json` for theme configuration defaults and stored settings.
- Section schemas for section-level settings.
- Block schemas for reusable content blocks.
- Dynamic sources for compatible merchant data.
- Shopify metafields and metaobjects for structured product information.

Separate global settings from local section settings.

Do not duplicate global design options in every section.

Do not hard-code values that should be merchant configurable.

Use sensible defaults and validate all configuration structures.

### Locales

Implement a complete localisation framework using:

`locales/en.default.json`

Create organised translation keys for:

- Global interface.
- Header.
- Navigation.
- Search.
- Product.
- Product variants.
- Cart.
- Collection.
- Filters.
- Sorting.
- Forms.
- Accessibility.
- Notifications.
- Errors.
- Pagination.
- Footer.
- Theme settings and schema labels.

Use Shopify's translation filter consistently.

Examples:

`{{ 'products.product.add_to_cart' | t }}`

`{{ 'cart.general.title' | t }}`

Use translation references in section and block schemas wherever Shopify supports them.

Do not hard-code customer-facing text inside Liquid or JavaScript when it should be localised.

For JavaScript, expose translated strings through a controlled configuration mechanism, such as `data-*` attributes or a dedicated theme translation object rendered from locale keys.

Support pluralisation and interpolation correctly where required.

Ensure JSON files remain valid.

## 6. REUSABLE ARCHITECTURAL COMPONENTS

Create reusable primitives and components rather than rebuilding similar functionality across multiple sections.

Examples:

- Product card.
- Collection card.
- Image component.
- Responsive media component.
- Button.
- Icon system.
- Badge.
- Price display.
- Rating presentation.
- Breadcrumb.
- Heading.
- Section header.
- Product specifications.
- Download list.
- Accordion.
- Modal.
- Drawer.
- Loading indicator.
- Form field.
- Empty state.
- Pagination.

Each reusable component must have a clearly defined responsibility and a consistent interface.

Use Liquid snippets for reusable markup and JavaScript Web Components for interactive behaviour.

Use theme blocks when merchant-managed nesting and reuse improve the editing experience.

Use section schemas for settings and blocks rather than hard-coding content.

Document the intended use of reusable components.

## 7. SHOPIFY THEME ARCHITECTURE AND FILE ORGANISATION

Use a professional Shopify Online Store 2.0 structure.

The exact structure should be determined by the actual project, but it should be organised logically.

Expected directories include:

- `assets/`
- `blocks/`
- `config/`
- `layout/`
- `locales/`
- `sections/`
- `snippets/`
- `templates/`

Organise assets and code by responsibility.

Maintain a clear separation between:

- Storefront rendering.
- Data presentation.
- Configuration.
- Interactive behaviour.
- Global styling.
- Component styling.
- Localisation.
- Theme settings.

Implement reusable section groups where appropriate.

Make all important components work with Shopify's Theme Editor.

Follow Shopify's current recommendations for LiquidDoc, schema structure, settings, blocks and reusable snippets.

Do not build a custom architecture that conflicts with the native Shopify theme system.

## 8. SETTINGS HIERARCHY AND CONFIGURATION PRIORITY

Establish a consistent configuration hierarchy.

Recommended priority:

1. Shopify native platform behaviour and required functionality.
2. Global theme settings.
3. Global colour schemes and design tokens.
4. Section-specific settings.
5. Block-specific settings.
6. Responsive component-specific configuration where necessary.

A local setting should override the corresponding global default only when explicitly configured.

If an option is unset, fall back gracefully to the global token or default.

Avoid contradictory settings and repeated controls that perform the same function.

## 9. ARCHITECTURAL QUALITY AND MAINTAINABILITY

The theme must be engineered as a long-term commercial product.

Before implementing a feature, identify:

- Its Liquid responsibility.
- Its data requirements.
- Its global and local settings.
- Its design token dependencies.
- Its styling ownership.
- Its JavaScript component.
- Its localisation keys.
- Its accessibility requirements.
- Its responsive behaviour.
- Its Shopify Theme Editor lifecycle.

Create a clear dependency structure and avoid circular dependencies.

Do not make all sections dependent on one enormous global JavaScript controller.

Do not create unnecessary abstractions or an over-engineered component system.

Use architectural consistency without sacrificing development simplicity.

Create and maintain:

- `docs/ARCHITECTURE.md`
- `docs/DESIGN-TOKENS.md`
- `docs/GLOBAL-SETTINGS.md`
- `docs/CSS-ARCHITECTURE.md`
- `docs/JAVASCRIPT-ARCHITECTURE.md`
- `docs/WEB-COMPONENTS.md`
- `docs/LOCALISATION.md`

Document actual implementation decisions, not hypothetical architecture.

## 10. FINAL ARCHITECTURE QUALITY GATE

Before completion, audit the whole theme.

Verify that:

- Global settings control the intended theme-wide properties.
- CSS variables are generated and consumed correctly.
- Colour schemes work consistently.
- Typography settings apply across components.
- Global spacing and layout settings function correctly.
- CSS is modular and collision-resistant.
- JavaScript is modular and class-based.
- Interactive components use appropriate custom elements.
- Components clean up correctly.
- Shopify Theme Editor lifecycle events are supported.
- Custom elements do not register twice.
- Locale keys are complete.
- Customer-facing text is translated.
- Schema labels use supported translations.
- Configuration defaults are valid.
- Sections and blocks are editable.
- Components are reusable.
- Responsive settings behave correctly.
- No duplicated or conflicting global settings exist.
- No major console errors occur.
- Shopify Theme Check passes or all remaining issues are documented and resolved where possible.

**Final instruction:**

Do not treat global settings, CSS architecture, Web Components, configuration and localisation as optional refinements.

They are foundational requirements of this premium theme.

The final result must have the architectural discipline of a professional commercial Shopify theme product: configurable, modular, maintainable, extensible, performant, accessible and visually consistent throughout the entire storefront.