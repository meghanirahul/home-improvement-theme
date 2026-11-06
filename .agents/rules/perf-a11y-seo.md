---
trigger: model_decision
description: "Apply when setting performance budgets, optimising images/CSS/JS, implementing accessibility, writing SEO metadata, or running Lighthouse/theme-check audits."
---

# Performance, Accessibility, SEO Checklist

**Full spec:** `docs/specs/08-performance-accessibility-seo-privacy.md`

## Performance Targets [QA-001–002]
- Lighthouse Performance: 80+ where practical
- Lighthouse Accessibility: 95+ where practical
- Strong LCP, low CLS, excellent INP, minimal JS execution, no render-blocking resources
- Shopify mandatory Theme Store benchmarks: UNVERIFIED — check from official docs at Phase 0 (ADR-007)
- Never fabricate Lighthouse or test results [QA-028]

## Images [QA-004]
- `srcset` + correct `sizes` attribute on all images; `width` + `height` attributes  
- Never lazy-load the LCP image; set `fetchpriority="high"` on actual LCP image
- Lazy-load all below-fold images
- Respect Shopify image focal points; use `image_url` + `image_tag`

## CSS [QA-005] · JS [QA-006]
- No render-blocking CSS; split styles logically; no unnecessary specificity
- Defer non-critical scripts; passive event listeners; debounce/throttle; rAF for animation
- No long-running main-thread work

## Accessibility — WCAG 2.2 AA [QA-007–009]
- Semantic HTML; correct heading hierarchy; keyboard navigation; visible focus states
- Accessible dropdowns, dialogs, product galleries, forms, cart interactions
- Screen-reader announcements (live regions); correct ARIA; proper alt text
- Never use ARIA as a substitute for semantic HTML [QA-009]
- All shopping functionality usable without mouse [QA-009]
- Contrast ratios meet AA minimums

## SEO [QA-015–016]
- Title + description metadata; canonical URLs; structured product data (JSON-LD)
- Product availability + pricing in structured data; social sharing metadata (OG/Twitter)
- Semantic content structure; proper `alt` text; correct pagination; accessible navigation

## Device & Browser [QA-013–014]
- Test: Safari, Chrome, Firefox, Edge, Chrome Android, Safari iOS, Samsung Internet, social webviews
- Use Shopify's current supported browser version list as baseline
