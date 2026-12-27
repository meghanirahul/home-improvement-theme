# 10 — Phased Roadmap

**Purpose:** Canonical 13-phase implementation sequence (Phases 0–12) from S3, phase gates, governance rules, and cross-source requirement→phase assignment. Read at the start of every session to identify the current and next tasks.
**Sources:** S3 (Phased Implementation Roadmap), S1§14, requirement assignments from S1–S5
**ID prefix:** RDM

---

## Phase Overview

| Phase | Name | Key Objective |
|---|---|---|
| 0 | Project Audit | Foundation, research, environment verification |
| 1 | Core Architecture & Global Config | Design system, settings, CSS tokens, locales |
| 2 | JS Engine & Reusable Components | Request layer, Web Components, state utils, caches |
| 3 | Global Shell & Navigation | Header, mega menu, footer, search entry points |
| 4 | Commerce Engine | Variants, ATC, cart drawer/page, accelerated checkout, selling plans |
| 5 | Product Discovery | Collections, product cards, filters, sorting, quick add, search results |
| 6 | Industry-Specific | Technical specs, metafields, downloads, project discovery, industry sections |
| 7 | Page Templates | All required page templates + homepage demo preset |
| 8 | Motion Engine | GSAP (if approved), scroll-triggered animations, pointer effects, SVG animations |
| 9 | Merchant Customisation | Complete settings audit, locale completion, editor UX |
| 10 | Perf / A11y / SEO / Privacy Audit | Real tests, fix issues, retest |
| 11 | Functional & Cross-Browser Testing | Full journey testing, real data, all browsers |
| 12 | Theme Store Submission Prep | Audit, packaging, demo store, documentation |

---

## Phase 0 — Project Audit and Technical Research

**Objective:** Establish a reliable foundation.

- [RDM-001] [S3§P0] Tasks: inspect workspace, identify/preserve valid existing work, verify Shopify CLI and dev environment, verify Skeleton Theme requirements or original-code eligibility, review current Theme Store requirements, research Liquid/theme settings/section/block/Web Component docs, establish browser compat and perf requirements, document implementation architecture and decisions.
- [RDM-002] [S3§P0] Deliverables: project audit, technical implementation plan, initial file architecture, Shopify compliance checklist.
- [RDM-003] [S3§P0] Gate: architecture and implementation approach approved internally before code development.

---

## Phase 1 — Core Theme Architecture and Global Configuration

**Objective:** Entire theme's reusable foundation.

- [RDM-004] [S3§P1] Implement: Shopify directory architecture, layout and template foundations, global settings schema, global settings defaults, locale structure, global CSS architecture, CSS design tokens, responsive breakpoints, typography system, colour scheme architecture, global spacing/layout variables, button/form/input design foundations, global configuration hierarchy.
- [RDM-005] [S3§P1] Create complete global customisation through `settings_schema.json`, `settings_data.json`, and locale files. All foundational CSS variables connected to merchant settings.
- [RDM-006] [S3§P1] Deliverables: complete initial configuration architecture, global design system, working Theme Editor global settings, global responsive styling foundation, localisation foundation.
- [RDM-007] [S3§P1] Gate: changing global settings must visibly update relevant storefront styles without manual CSS edits.
- **Requirements assigned:** CSS-001–019, DSN-007–021, SHP-011–021, JS-001 (base only), QA-015 (SEO metadata structure)

---

## Phase 2 — JavaScript Engine and Reusable Component System

**Objective:** Reusable interaction architecture before complex storefront features.

- [RDM-008] [S3§P2] Implement: JS module structure, Web Component base conventions, custom element registration strategy, component lifecycle management, event handling architecture, custom event conventions, DOM utilities, accessibility utilities, animation utilities, Shopify Theme Editor event handling, component cleanup strategy, error handling and safe initialisation.
- [RDM-009] [S3§P2] Also build core infrastructure here (share foundations early): request layer, caches, storage namespaces, state utilities, privacy utilities.
- [RDM-010] [S3§P2] Build foundational reusable components: buttons, drawers, dialogs, accordions, tabs, quantity selectors, product badges, form controls, loading indicators, notification components, responsive media components.
- [RDM-011] [S3§P2] Deliverables: working modular JS architecture, reusable Web Components, component interaction standards, documented event and lifecycle architecture.
- [RDM-012] [S3§P2] Gate: components must initialise safely, clean up correctly, survive Theme Editor section reloads without duplicate listeners or registration errors.
- **Requirements assigned:** JS-001–019, API-001–033 (core layer), QA-019–021 (privacy utilities), QA-022–024 (failure resilience — request layer must handle all realistic failures), QA-025–026 (security/dependency governance — applies to any dependency added in Phase 2)
- **[RDM-012a] [S5§9] Added by Phase 2 reconciliation (2026-11-08):** Every request-layer function and Web Component must implement QA-022 failure coverage: network interruptions, invalid HTTP, timeouts, AbortError, invalid JSON, missing properties, empty results, rate limiting. Provide customer-friendly error messages; never expose raw server errors; include dev-only diagnostics.
- **[RDM-012b] [S5§10] Added by Phase 2 reconciliation (2026-11-08):** Before adding any utility library to the Phase 2 JS engine: satisfy all 8 QA-025 evaluation steps (need rationale, native-browser check, licence, Theme Store compat, maintenance, payload, browser compat, documented usage). No new external dependencies without user approval.

---

## Phase 3 — Global Storefront Shell and Navigation

**Objective:** Global storefront experience.

- [RDM-013] [S3§P3] Implement: theme layout/global wrappers, announcement bar, header, utility navigation, desktop navigation, advanced mega menu, mobile navigation drawer, search entry point (header search link + search page), account access, cart access, localization selectors, sticky header, footer, social/payment information.
- [RDM-014] [S3§P3] Gate: navigation, search entry points, mobile menu, and global layout work across all supported viewport sizes.
- **Requirements assigned:** PRD-008–010, DSN-022, SHP-033–035 (markets/localisation) (ECM-012–014 predictive search moved to Phase 5)

---

## Phase 4 — Commerce Engine and Product Data Architecture

**Objective:** Real Shopify purchasing functionality.

- [RDM-015] [S3§P4] Implement: product data presentation, variant selection, variant-linked media, price/compare-at price, unit pricing, quantity management, product availability, product forms, ATC, Ajax cart interactions, cart state synchronisation, cart drawer, cart page, cart error handling, accelerated checkout, selling plan support, pickup availability, product recommendations.
- [RDM-016] [S3§P4] Use actual Shopify objects, forms, APIs, platform functionality. No fake commerce.
- [RDM-017] [S3§P4] Gate: complete product-to-cart-to-checkout journey works with genuine Shopify data.
- **Requirements assigned:** PRD-017–022, ECM-001–005, API-012–015, SHP-031 (ATC/checkout/selling-plans subset)

---

## Phase 5 — Product Discovery and Collection Experience

**Objective:** Advanced product browsing.

- [RDM-018] [S3§P5] Implement: collection templates, collection banners, collection navigation, product card system, responsive product grid, native storefront filtering, sorting, active filter controls, filter drawer, pagination, collection promotional content, quick add, product card animation, empty states, search results and search filtering.
- [RDM-019] [S3§P5] Gate: test with real collections, multiple products, variants, active filters and large catalogues.
- **Requirements assigned:** PRD-013–016, ECM-010–011, ECM-012–014 (predictive search), ECM-015–017

---

## Phase 6 — Industry-Specific Home & Improvement System

**Objective:** Differentiating functionality.

- [RDM-020] [S3§P6] Implement reusable technical product information architecture: technical specs, dimensions, materials/finishes, product applications, compatibility info, installation info, documentation downloads, warranty info, care instructions, safety info, product comparison, related/complementary products, project discovery, product category navigation, product-specific educational content.
- [RDM-021] [S3§P6] Support merchant-defined metafields/metaobjects/dynamic sources. Flexible for tools, hardware, garden products, appliances, lighting, building supplies, furniture.
- [RDM-022] [S3§P6] Gate: demonstrate same theme with multiple different Home & Improvement product types without editing core Liquid or JS for each.
- **Requirements assigned:** PRD-019–020, SHP-039–041, ECM-018–022 (recently viewed/recommendations)

---

## Phase 7 — Complete Page Templates and Editorial Experience

**Objective:** All required page templates operational.

- [RDM-023] [S3§P7] Implement all required templates: homepage, product, collection, search, cart, standard content page, contact, blog, article, list collections, 404, password, gift card. Modular, reorderable, merchant-configurable sections.
- [RDM-024] [S3§P7] Create polished default Home & Improvement demo preset.
- [RDM-025] [S3§P7] Gate: every required page template functions independently and maintains consistent visual identity.
- **Requirements assigned:** PRD-007, PRD-011–012, PRD-026–027

---

## Phase 8 — Advanced Visual Design and Motion Engine

**Objective:** Complete premium visual and animation experience.

- [RDM-026] [S3§P8] Implement: global motion configuration, animation utilities, GSAP integration (if permitted/justified — see ADR-004), scroll-triggered animations, SVG stroke animations, pointer-reactive border effects, editorial image transitions, product card hover effects, navigation transitions, modal/drawer transitions, product gallery interactions, page-specific motion treatments, responsive animation, reduced-motion support.
- [RDM-027] [S3§P8] Consistent motion language with deliberate timing, easing, stagger and interaction feedback. Not one generic animation on all sections.
- [RDM-028] [S3§P8] Gate: all animations work across supported browsers, do not obstruct shopping functionality, do not introduce unacceptable perf or a11y regressions.
- **Requirements assigned:** DSN-026–032 (visual QA), ECM-023–024, QA-010–012

---

## Phase 9 — Advanced Theme Customisation and Locale Completion

**Objective:** Professionally merchant-manageable experience.

- [RDM-029] [S3§P9] Audit and complete: global theme settings, colour schemes, typography, layout settings, component settings, section settings, block settings, responsive settings, animation settings, dynamic sources, app block compat, locale completeness, schema translations, Theme Editor previews, default settings/presets. Remove duplicated/contradictory/unnecessarily technical settings.
- [RDM-030] [S3§P9] Gate: non-technical merchant can configure entire storefront through Theme Editor without editing source files for normal design/merchandising tasks.
- **Requirements assigned:** PRD-024–025, SHP-024–026, CSS-015–016

---

## Phase 10 — Performance, Accessibility, SEO and Security Audit

**Objective:** Optimise the complete theme.

- [RDM-031] [S3§P10] Audit: Liquid rendering efficiency, CSS payload, JS payload, image optimisation, font loading, LCP, INP, CLS, accessibility, keyboard navigation, reduced motion, semantic HTML, SEO metadata, structured data, external dependencies, network requests, memory leaks, browser console errors.
- [RDM-032] [S3§P10] Run real tests, fix issues, retest.
- [RDM-033] [S3§P10] Gate: meet Shopify mandatory performance and accessibility benchmarks; aim for higher internal targets.
- **Requirements assigned:** QA-001–029

---

## Phase 11 — Complete Functional and Cross-Browser Testing

**Objective:** Verify entire user journey and merchant experience.

- [RDM-034] [S3§P11] Test: homepage, navigation, mega menu, search, collection filtering, sorting, product cards, variants, product galleries, quick add, cart drawer, cart page, checkout handoff, product recommendations, all forms, responsive layouts, Theme Editor customisation, section loading/unloading, animations, localisation.
- [RDM-035] [S3§P11] Test desktop, mobile, tablet and relevant browser/webview environments. Use real Shopify dev-store data wherever available.
- [RDM-036] [S3§P11] Gate: resolve critical bugs; document any remaining environment-dependent or unverified tests.
- **Requirements assigned:** PRD-029, QA-013–014, TS-015

---

## Phase 12 — Shopify Theme Store Submission Preparation

**Objective:** Prepare commercial product for genuine Theme Store evaluation.

- [RDM-037] [S3§P12] Complete: official Theme Store requirement audit, Theme Check validation, required templates/features verification, accessibility verification, performance test report, browser testing report, originality/licensing audit, demo store setup, demo content, documentation, merchant setup instructions, theme support documentation, final codebase audit.
- [RDM-038] [S3§P12] Final report separates: completed and verified; completed but not externally verified; incomplete; known limitations; outstanding submission requirements.
- [RDM-039] [S3§P12] Do not claim Theme Store approval or acceptance.
- **Requirements assigned:** TS-001–016, PRD-030–032

---

## Implementation Governance Rules

- [RDM-040] [S3§Governance] Rule 1: Dependency-first — complete foundations before features that depend on them.
- [RDM-041] [S3§Governance] Rule 2: Real file implementation — edit actual project files, do not replace with explanations.
- [RDM-042] [S3§Governance] Rule 3: Incremental validation — validate Liquid/JSON/CSS/JS as implementation progresses, not at end.
- [RDM-043] [S3§Governance] Rule 4: Integration discipline — every new component must integrate with global settings, design tokens, locales, and established JS architecture.
- [RDM-044] [S3§Governance] Rule 5: No visual shortcuts — properly composed layouts and custom components; no generic cards substituting for premium design.
- [RDM-045] [S3§Governance] Rule 6: No fake functionality — every visible interactive control performs its intended function or is clearly identified as unavailable.
- [RDM-046] [S3§Governance] Rule 7: Preserve consistency — no new naming/tokens/patterns without clear architectural reason.
- [RDM-047] [S3§Governance] Rule 8: Continuous progress records — maintain `docs/IMPLEMENTATION-STATUS.md`: current phase, completed tasks, files changed, tests executed, defects identified/resolved, remaining tasks, next actions. Update at end of each phase.
- [RDM-048] [S3§Governance] Rule 9: No false completion — do not mark tests as passed unless actually executed and verified.
- [RDM-049] [S3§Governance] Rule 10: Continue execution — do not stop after roadmap/initial files/homepage. Continue through all feasible phases.

## S1 vs S3 Phase Count (ADR-005)

- [RDM-050] [S3, ADR-005] S1 describes a 7-phase workflow. S3 describes 13 phases (0–12). S3 is canonical. S1's phases map approximately to S3 phases: S1§Phase1 → S3 Phases 0–1, S1§Phase2 → S3 Phase 3, S1§Phase3 → S3 Phase 6, S1§Phase4 → S3 Phase 8, S1§Phase5 → S3 Phase 9, S1§Phase6 → S3 Phase 10–11, S1§Phase7 → S3 Phase 12.
