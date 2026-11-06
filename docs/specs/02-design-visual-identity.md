# 02 — Design & Visual Identity

**Purpose:** All visual design, colour, typography, layout, motion language and art direction requirements. Read before implementing any visual section or design token.
**Sources:** S1§4–5, S2§1–3, S4§1, S5§1–2
**ID prefix:** DSN

---

## Design Philosophy

- [DSN-001] [S4§1] Balance: modern visual language (sophisticated layouts, editorial compositions, beautiful typography, distinctive colours, refined motion, elegant transitions) + classic ecommerce usability (familiar nav, predictable search, clear product info, convenient cart, fast quick shopping, obvious purchase actions, minimal cognitive load).
- [DSN-002] [S1§4] Quality standard: premium international ecommerce brand. Experienced digital product design studio, not a template marketplace theme.
- [DSN-003] [S4§1] Objective: make familiar ecommerce experiences feel substantially more premium and delightful. Not visually complicated at the expense of usability.

## Visual Language / Aesthetic

- [DSN-004] [S1§4] Refined industrial and architectural aesthetic. Communicates: quality, reliability, precision, professionalism, innovation, strong product craftsmanship, modern home and lifestyle appeal.
- [DSN-005] [S1§4] Avoid: excessive gradients, generic glassmorphism, excessive rounded cards, giant empty sections, predictable template layouts, unnecessary decorative elements.
- [DSN-006] [S1§4] Each section: clear purpose and distinct layout composition. Not every section centred-heading + paragraph + card grid.

## Colour System

- [DSN-007] [S1§4] Starting palette directions (configurable): warm mineral white, architectural off-white, deep graphite, charcoal, muted steel, deep forest or slate accents, controlled industrial amber or copper accents.
- [DSN-008] [S4§1A] Explore combinations: warm architectural ivory, mineral/limestone, deep forest green, charcoal/graphite, muted industrial blue, sandstone, brushed brass, copper and warm metallic accents, natural wood tones.
- [DSN-009] [S4§1A] Do not use every colour simultaneously. Sophisticated primary palette + supporting palette + carefully controlled accent palette.
- [DSN-010] [S4§1A] Multiple coordinated colour schemes for: light editorial sections, dark premium sections, product discovery sections, promotional sections, technical information sections, interactive shopping components, footer/navigation.
- [DSN-011] [S4§1A] Define semantic design tokens for: backgrounds, surfaces, text, borders, accents, interactive states, overlays, statuses. Sufficient contrast; work across different product photography.
- [DSN-012] [S1§4] Use Shopify global colour schemes; merchant-configurable without CSS editing. Support both light and dark section treatments with visual consistency.
- [DSN-013] [S2§1A] Settings: primary/secondary/accent colours, background/surface colours, heading/body text colours, border/divider colours, interactive/hover colours, success/warning/error colours, light/dark global schemes, section background schemes, global opacity/overlay settings.
- [DSN-014] [S2§1A] Support Shopify colour schemes; make reusable across sections.

## Typography

- [DSN-015] [S1§4] Deliberate hierarchy: large editorial display headings, strong section headings, highly readable product titles, clear technical specification typography, small well-spaced utility labels, accessible body text.
- [DSN-016] [S1§4] Use typography to establish brand identity, not merely increase text size.
- [DSN-017] [S2§1B] Settings: heading font, body font, navigation font where appropriate, button font, heading scale, body text scale, product title scale, display typography, font weight, letter spacing, line height, text transformation, responsive typography.
- [DSN-018] [S2§1B] Use Shopify native font picker and font objects. Avoid unnecessary custom font dependencies.
- [DSN-019] [S1§4] Use Shopify native font picker and configurable typography settings.

## Layout System

- [DSN-020] [S1§4] Consistent responsive grid. Use: asymmetric editorial compositions, large professionally composed product imagery, carefully controlled whitespace, distinctive category layouts, consistent content alignment, strong visual hierarchy, editorial split sections, layered media treatments, carefully designed dark/light transitions.
- [DSN-021] [S2§1C] Settings: max page width, main content width, desktop grid width, mobile/desktop content padding, section spacing, container spacing, grid gap, product grid gap, border radius, component spacing, header height, footer spacing.

## Visual Consistency

- [DSN-022] [S4§1B] Every component shares cohesive visual language. Pay attention to: buttons, inputs, product cards, product gallery, search dropdown, quick view, quick shop, filter drawer, cart drawer, navigation, mega menu, modals, toast notifications, product badges, recently viewed, recommendations.
- [DSN-023] [S4§1B] Consistent: spacing, radii, typography, borders, shadows, transitions, icons, interaction feedback.

## Global Component Appearance (Settings)

- [DSN-024] [S2§1D] Theme-wide settings for: primary/secondary buttons (height, padding, radius, border, hover), input fields, form controls, product cards, collection cards, image treatments, product badges, navigation appearance, drawers, modals, search overlays, cart drawer, pagination, breadcrumbs.
- [DSN-025] [S2§1D] Global settings establish default appearance; individual sections can override where appropriate.

## Art Direction Responsibilities

- [DSN-026] [S5§1] Research: contemporary architectural, industrial, interiors and ecommerce design patterns. Study leading Shopify themes for benchmarking. Identify opportunities for distinct visual identity.
- [DSN-027] [S5§1] Define: consistent colour strategy, typography pairings, iconography system, consistent motion language, image compositions/photography requirements, layout/responsive design principles.
- [DSN-028] [S5§1] Design critique questions: commercially premium? Recognisable brand? Strong visual hierarchy? Intentional composition? Unnecessary noise? Harmonious colours/typography? Animations improve experience? Product info easy? Purchasing straightforward? Mobile independently designed not just compressed?

## Visual QA Requirements

- [DSN-029] [S5§2] Required viewport test sizes: 360×800, 390×844, 430×932, 768×1024, 1024×768, 1440×900, 1920×1080.
- [DSN-030] [S5§2] Inspect: initial viewport, full-page composition, navigation, product pages, product cards, drawers, modals, search suggestions, filters, cart, responsive transitions.
- [DSN-031] [S5§2] Check for: visual collisions, broken alignments, text overflow, unbalanced whitespace, inconsistent spacing, improper image crops, horizontal scrolling, unreadable text, incorrect sticky positioning, inconsistent interactive states.
- [DSN-032] [S5§2] Use actual screenshots, not assumptions. If browser automation unavailable → explicitly report visual verification as UNVERIFIED.

## Visual Assets

- [DSN-033] [S1§4] High-quality properly licensed imagery. No random Unsplash indiscriminately, no low-quality stock, no fake logos, no copied commercial theme demo assets.
- [DSN-034] [S1§4] Real-looking hardware, tools, garden machinery, home interiors, architectural product imagery. All image settings support Shopify focal points, responsive crops, mobile-specific presentation.
- [DSN-035] [S1§4] Document image sources and licensing.

## Design Evaluation Process

- [DSN-036] [S4§1C] Evaluate all major pages as senior UI/UX designer. For each component: visual hierarchy, readability, discoverability, affordance, interaction feedback, accessibility, responsive layout, information density, loading behaviour, empty states, error states, conversion impact. Improve weak compositions.
