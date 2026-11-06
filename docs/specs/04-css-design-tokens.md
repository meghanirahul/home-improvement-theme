# 04 — CSS Design Tokens

**Purpose:** CSS custom property architecture, naming conventions, token categories, Shopify settings → CSS variable binding. Read before writing any CSS.
**Sources:** S1§10, S2§2–3, S4§1A
**ID prefix:** CSS

---

## Token Architecture Requirements

- [CSS-001] [S2§2] Create professional design-token system. Do not hard-code repeated visual values independently across sections.
- [CSS-002] [S2§2] Central CSS custom properties generated from Shopify global theme settings. Global tokens and component-specific variables clearly separated.
- [CSS-003] [S2§2] Token requirements: (1) Global settings reflected in CSS variables; (2) Components consume shared vars, not duplicated fixed values; (3) Colour schemes expose scoped variables; (4) Responsive tokens for mobile/tablet/desktop; (5) Interactive states follow consistent global rules; (6) Component-level overrides must not change unrelated components; (7) Variable defaults prevent broken rendering when setting is empty/unavailable.

## Flat Assets Naming (ADR-002)

- [CSS-004] [S2§2, ADR-002] `assets/` is flat — no subfolders. CSS files use descriptive names: `base.css`, `tokens.css`, `layout.css`, `typography.css`, `utilities.css`, `components.css`, `animations.css`, `responsive.css`. JS files use prefix `component--`, `feature--`, `util--`, `core--` as appropriate. Exact prefix scheme recorded in ADR-002.

## Core Token Naming Convention

- [CSS-005] [S2§2] Colour tokens: `--color-background`, `--color-foreground`, `--color-primary`, `--color-secondary`, `--color-accent`, `--color-border`, `--color-muted`. (Illustrative; establish complete convention for actual theme.)
- [CSS-006] [S2§2] Typography tokens: `--font-heading`, `--font-body`, `--font-size-base`.
- [CSS-007] [S2§2] Layout tokens: `--page-width`, `--content-width`, `--section-spacing`, `--grid-gap`.
- [CSS-008] [S2§2] Component tokens: `--button-radius`, `--card-radius`.
- [CSS-009] [S2§2] Motion tokens: `--motion-duration`, `--motion-easing`.
- [CSS-010] [S4§1A] Semantic design tokens: backgrounds, surfaces, text, borders, accents, interactive states, overlays, statuses.

## CSS Engineering Standards

- [CSS-011] [S2§3] Use CSS custom properties extensively. Use BEM-inspired or consistent component naming. Scope component styles. Avoid uncontrolled global selectors. Avoid `!important` except documented exceptional case. Avoid duplicated declarations. Avoid unnecessary specificity. Avoid conflicting breakpoint definitions.
- [CSS-012] [S2§3] Use logical properties where appropriate. Use modern responsive CSS. Support container queries where beneficial. Support touch/hover/focus states appropriately. Maintain consistent spacing and typography scale.
- [CSS-013] [S2§3] Clear boundaries: (1) global design tokens, (2) base/reset styles, (3) layout primitives, (4) reusable UI components, (5) section-specific styles, (6) animation styles, (7) responsive adjustments.
- [CSS-014] [S2§3] Never use same generic CSS class names across unrelated components. One section cannot break styling of another section.

## Colour Scheme Scoping

- [CSS-015] [S1§4, S2§1A] Colour schemes must expose their own scoped variables. Merchant can switch between light/dark/editorial/promotional etc. section treatments without manual CSS edits.
- [CSS-016] [S2§1A] Global light/dark colour schemes. Section background schemes. Global opacity/overlay settings.

## Responsive Tokens

- [CSS-017] [S2§2] Responsive tokens must support min 3 breakpoints: mobile, tablet, desktop. Match viewport sizes from S5§2 (360px, 390px, 430px, 768px, 1024px, 1440px, 1920px).

## Performance CSS

- [CSS-018] [S1§10] Use modern native CSS. Avoid unnecessary specificity. Avoid duplication. Split styles logically. Minimise render-blocking CSS. Avoid oversized global selectors. Use responsive container queries where appropriate.

## Token → Settings Binding

- [CSS-019] [S2§1A–1F] All global theme settings must be reflected as CSS variables, applied to the `:root` (or scheme-scoped element) via Liquid in the layout or a dedicated snippet. Changing a global setting must visibly update relevant storefront styles without manual CSS edits (Phase 1 gate).
