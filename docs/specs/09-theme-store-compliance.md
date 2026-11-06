# 09 — Theme Store Compliance

**Purpose:** Shopify Theme Store submission requirements, mandatory features, prohibited practices, packaging restrictions, release engineering. Read before Phase 12 and whenever assessing compliance.
**Sources:** S1§9, S3 (Phase 12), S5§4, S5§12
**ID prefix:** TS

---

## Mandatory Features Checklist

- [TS-001] [S1§9] Must implement and verify: Sections Everywhere/OS 2.0 compat, discount presentation, accelerated checkout on product page + cart page, native faceted search filtering, gift card template, image focal point support, social sharing image support, country/currency selection, language selection, multi-level navigation, newsletter forms, product pickup availability, related product recommendations, complementary product recommendations, rich product media, predictive search, selling plans/cart display, Shop Pay Installments where applicable, unit pricing, variant images, Follow on Shop, required customer account component.

## Codebase Origin

- [TS-002] [S1§3, SHP-003] Use Shopify Skeleton Theme as starting point OR fully original code. Do not derive from Dawn, Horizon, or any commercial theme. Do not copy another commercial theme's source code, layouts, interactions, or design identity. Verify current Theme Store policy. See ADR-003.

## Strict Restrictions

- [TS-003] [S5§4] Do not: modify checkout via unsupported theme code; recreate Shopify Admin features; interfere with Theme Editor; use unsupported private APIs; embed Admin API credentials; implement external-backend-dependent features without approval; depend on third-party apps for core theme functionality; create incomplete app-like functionality that Theme Store rules prohibit; include `config/markets.json` in Theme Store submission package.
- [TS-004] [S1§9] Do not: make functionality dependent on paid apps; create incomplete app-like functionality requiring external API; add fake stock/countdowns/scarcity/visitor counters; modify native checkout branding; interfere with Theme Editor/Admin; include external designer marketing/affiliate links.

## Third-Party Libraries

- [TS-005] [S1§5C, S5§10] Obtain appropriate rights for all third-party libraries/assets. Before adding: explain requirement, evaluate native browser capability, verify licence, verify Theme Store compatibility, check maintenance/security, evaluate payload, evaluate browser compatibility, document. Ask before global installs or config changes.
- [TS-006] [S1§5C] No external CDN dependencies. Serve all theme assets from Shopify's CDN. No new dependency without checking licence and Theme Store policy and asking user.

## GSAP Policy (ADR-004)

- [TS-007] [S1§5C, ADR-004] Default = native CSS/WAAPI/SVG for animations. GSAP allowed only if: (1) Theme Store policy verified as permitting it from official docs; (2) licence verified from official source. Never decide based on memory. If GSAP approved: vendor appropriately, serve from Shopify CDN, load only where required, kill/recreate ScrollTriggers, avoid duplicate listeners, clean up on section unload, avoid large global animation bundles.

## App Integration

- [TS-008] [S5§5] App blocks/embeds/theme blocks must: render without breaking surrounding design; work even if missing (no page breakage); be visually consistent; be merchant-rearrangeable in Theme Editor. Never hard-code integration with paid app unless explicitly requested.

## Packaging & Submission

- [TS-009] [S3§Phase12] Phase 12 submission preparation: Theme Store requirement audit, Theme Check validation, required templates/features verification, accessibility verification, performance test report, browser testing report, originality/licensing audit, demo store setup, demo content, documentation, merchant setup instructions, theme support documentation, final codebase audit.
- [TS-010] [S3§Phase12] Final report clearly separates: completed and verified; completed but not externally verified; incomplete; known limitations; outstanding submission requirements.
- [TS-011] [S3§Phase12] Do not claim Theme Store approval or acceptance.

## Release Engineering

- [TS-012] [S5§12] Semantic versioning. Git-based source control. Meaningful commit history. Release notes. Change tracking. Dependency tracking. Configuration migration notes. Backward compatibility considerations. Regression tests.
- [TS-013] [S5§12] Maintain compatibility with previously saved Theme Editor settings. Avoid renaming existing setting IDs, removing config keys, or changing stored data structures without migration considerations. Maintain changelog.
- [TS-014] [S5§12] Prepare release-ready package excluding development-only tooling and prohibited files. Never publish directly to a merchant's live theme without explicit approval. Create proper preview and validation workflow.

## Performance Benchmarks (UNVERIFIED)

- [TS-015] [S1§10, ADR-007] Shopify mandatory minimum average Theme Store benchmarks must be satisfied. Exact current numeric targets = UNVERIFIED until accessed from official docs. See ADR-007. Internal targets: Lighthouse Performance 80+, Accessibility 95+. Never fabricate Lighthouse or test results.

## Originality

- [TS-016] [S1§19, S5§1] Original design only. No copied layouts, interactions, or design identity from any commercial theme. Do not claim award-winning or Shopify-approved status based solely on building to these standards.
