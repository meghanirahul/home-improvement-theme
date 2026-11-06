# 08 — Performance, Accessibility, SEO & Privacy

**Purpose:** Performance budgets, Core Web Vitals, image/CSS/JS rules, WCAG 2.2 AA, SEO requirements, privacy/consent engineering, failure resilience. Read before Phase 10 audit and whenever implementing any media, scripts or forms.
**Sources:** S1§10–13, S4§16, S5§8–12
**ID prefix:** QA

---

## Performance Targets

- [QA-001] [S1§10] Targets: Lighthouse Performance 80+ where practical; Lighthouse Accessibility 95+ where practical; strong LCP; low CLS; excellent INP; minimal JS execution; minimal render-blocking resources; no major console errors.
- [QA-002] [S1§10] Shopify mandatory minimum average Theme Store benchmarks must remain satisfied. UNVERIFIED — verify current numeric thresholds from official docs before implementation. See ADR-007.
- [QA-003] [S5§11] Establish measurable performance budgets (after initial measurement): initial JS payload, CSS payload, third-party dependencies, image transfer size, font loading, API requests, main-thread execution, layout shifts. Performance budgets = actual measured values, not estimates.

## Images & Video

- [QA-004] [S1§10] Shopify CDN. Responsive images with `srcset` and appropriate `sizes`. Width and height attributes. Correct image dimensions. Respect focal points. Lazy-load below-the-fold images. Never lazy-load main LCP image. High fetch priority for actual LCP image. Prefer `<picture>` for responsive desktop/mobile images. Video posters. Avoid loading heavy videos unnecessarily.

## CSS Performance

- [QA-005] [S1§10] Modern native CSS. Avoid unnecessary specificity/duplication. Split styles logically. Minimise render-blocking CSS. Avoid oversized global selectors. Container queries where appropriate.

## JavaScript Performance

- [QA-006] [S1§10] Defer non-critical scripts. Load functionality only when needed. Avoid long-running main-thread work. Event delegation. Passive listeners. Debounce and throttle. requestAnimationFrame. Avoid excessive DOM manipulation. GSAP only where justified and approved (see ADR-004).

## Accessibility — WCAG 2.2 AA

- [QA-007] [S1§11] Target WCAG 2.2 AA while satisfying current Shopify Theme Store accessibility requirements (UNVERIFIED — verify current thresholds, see ADR-007).
- [QA-008] [S1§11] Implement: semantic HTML, correct heading hierarchy, keyboard navigation, visible focus states, accessible dropdowns, accessible dialogs, screen-reader announcements, correct ARIA attributes, accessible forms/error messages, alternative text, appropriate contrast ratios, accessible product galleries, keyboard-compatible variant selectors, accessible cart interactions, touch-friendly controls, reduced-motion support.
- [QA-009] [S1§11] Never use ARIA as replacement for proper semantic HTML. All shopping functionality usable without a mouse.

## Motion & Reduced Motion

- [QA-010] [S1§5D] Respect `prefers-reduced-motion`. Provide configurable global animation preference. Disable/reduce non-essential effects on low-powered devices where appropriate.
- [QA-011] [S1§5D] Do not: hide primary content until JS completes; delay LCP through entrance animation; continuously animate large layout dimensions; use scroll hijacking; block scrolling; prevent keyboard navigation; make hover interaction essential to functionality; add unnecessary continuous animations.
- [QA-012] [S1§5D] Use transforms and opacity for the majority of motion. Animations must never interfere with purchasing actions.

## Device & Browser Compatibility

- [QA-013] [S1§12] Devices: small mobile, modern large-screen phones, tablets, tablet landscape, small laptops, standard desktops, large desktops, high-resolution displays. Browsers: Safari, Chrome, Firefox, Edge, Chrome Android, Safari iOS, Samsung Internet. Also test Instagram/Facebook/Pinterest in-app webviews.
- [QA-014] [S1§12] Use Shopify's current supported browser versions as compatibility baseline. Test: navigation, mega menus, search, product galleries, variant selection, ATC, cart drawer, checkout, forms, filtering, sorting, sticky elements, animations, responsive images.

## SEO

- [QA-015] [S1§13] Implement: correct title/description metadata, canonical URLs, structured product data, product availability/pricing data, social sharing metadata, semantic content structure, proper image alt text, logical internal linking, accessible navigation, correct pagination behaviour.
- [QA-016] [S1§13] Do not generate duplicate structured data or inaccurate product claims. SEO fundamentals must remain functional when merchants change products and collections.

## Privacy & Consent

- [QA-017] [S5§8] Treat customer privacy as core engineering requirement. Use Shopify Customer Privacy API wherever relevant to theme-controlled processing.
- [QA-018] [S5§8] Never read/manipulate Shopify's private cookies directly. Never record consent automatically on behalf of customers. Before implementing analytics/marketing tracking/preference persistence/other non-essential data processing, verify relevant permissions.
- [QA-019] [S5§8] Implement appropriate behaviour for: analytics consent, marketing consent, preference processing, data sale/sharing opt-out where applicable.
- [QA-020] [S5§8] Evaluate recently viewed tracking, localStorage, sessionStorage for applicable privacy requirements. Do not collect unnecessary customer info. Do not expose personal info in URLs/logs/browser storage. Do not implement separate consent system conflicting with Shopify native privacy.
- [QA-021] [S5§3] Do not store submitted customer personal information in localStorage or sessionStorage. Do not create custom authentication systems imitating Shopify Customer Accounts.

## Failure Resilience

- [QA-022] [S5§9] Handle all realistic storefront failures: network interruptions, invalid requests, missing images, unavailable variants, deleted products, empty collections, failed search requests, cart API errors, invalid section responses, third-party app rendering issues, browser storage restrictions, missing metafields, missing translations, JS loading failures.
- [QA-023] [S5§9] Every important component must have a fallback. Essential navigation/purchasing functionality must not depend on elaborate JS interactions. Use progressive enhancement. Non-essential animation failure must not affect purchasing. Avoid silent failures. Customer-friendly error messages and useful dev diagnostics.
- [QA-024] [S5§3] Forms: protection against accidental double submission. Screen-reader announcements. Never implement fake form submissions.

## Security & Dependency Governance

- [QA-025] [S5§10] Before adding any package/library: (1) explain why required; (2) evaluate native browser capabilities; (3) verify licence; (4) verify Theme Store compatibility; (5) check maintenance/security status; (6) evaluate payload size; (7) evaluate browser compatibility; (8) document its usage. Do not add unnecessary frameworks/dependencies.
- [QA-026] [S5§10] Never expose secrets or private credentials. Avoid unsafe HTML insertion and untrusted content execution. Sanitise merchant-provided HTML/dynamic content. Avoid unsafe URL handling. No unnecessary third-party network requests.

## Ongoing QA Tools

- [QA-027] [S5§11] Use: Shopify Theme Check, Shopify CLI, Lighthouse, Shopify Lighthouse CI where feasible, accessibility testing, browser automation, functional regression tests, JS error checks. Test against official Theme Store benchmark data and review assets. Do not claim passing result without an actual test report.

## Performance — Never Fabricate

- [QA-028] [S1§10] Never manipulate Lighthouse or provide artificial performance results.
- [QA-029] [S1§10] Official reference: https://shopify.dev/docs/storefronts/themes/best-practices/performance
