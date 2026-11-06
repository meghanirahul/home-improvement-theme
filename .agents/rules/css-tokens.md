---
trigger: glob
globs: ["assets/*.css"]
description: "CSS custom properties, BEM naming, token scoping, specificity rules for any .css file."
---

# CSS Tokens & Architecture Checklist

**Full spec:** `docs/specs/04-css-design-tokens.md`

## Token System
- All global settings reflected as CSS variables (no repeated hard-coded values) [CSS-001–002]
- Global tokens and component-specific variables clearly separated [CSS-002]
- Variable defaults prevent broken rendering when a setting is empty [CSS-003/7]
- Colour schemes expose their own scoped variables [CSS-015]
- Responsive tokens support mobile, tablet, desktop [CSS-017]

## File Naming (flat assets/)
- Globals: `base.css`, `tokens.css`, `layout.css`, `typography.css`, `utilities.css`, `animations.css`, `responsive.css` [CSS-004]
- Section-specific: `section--{name}.css` [CSS-004]

## Naming Convention
- Use tokens: `--color-*`, `--font-*`, `--page-width`, `--content-width`, `--section-spacing`, `--grid-gap`, `--button-radius`, `--card-radius`, `--motion-duration`, `--motion-easing` [CSS-005–009]
- Semantic tokens for: backgrounds, surfaces, text, borders, accents, interactive states, overlays, statuses [CSS-010]

## Engineering Standards
- BEM-inspired or consistent component naming [CSS-011]
- Scope component styles; no uncontrolled global selectors [CSS-011]
- No `!important` except documented exceptional case [CSS-011]
- No duplicated declarations; no unnecessary specificity [CSS-011]
- No conflicting breakpoint definitions [CSS-011]
- Use logical properties where appropriate [CSS-012]
- Use container queries where beneficial [CSS-012]
- Clear layer boundaries: tokens → base/reset → layout → components → section-specific → animations → responsive [CSS-013]
- One section must not break styling of another [CSS-014]
