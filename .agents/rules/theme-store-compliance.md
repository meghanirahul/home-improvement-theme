---
trigger: model_decision
description: "Apply when auditing Theme Store requirements, reviewing mandatory features, packaging the theme for submission, or assessing any platform restriction."
---

# Theme Store Compliance Checklist

**Full spec:** `docs/specs/09-theme-store-compliance.md`

## Mandatory Feature Checklist [TS-001]
Must implement AND verify all:
- [ ] Sections Everywhere / OS 2.0 compatibility
- [ ] Discount presentation
- [ ] Accelerated checkout on product page + cart page
- [ ] Native faceted search filtering
- [ ] Gift card template
- [ ] Image focal point support
- [ ] Social sharing image support
- [ ] Country/currency selection
- [ ] Language selection
- [ ] Multi-level navigation
- [ ] Newsletter forms
- [ ] Product pickup availability
- [ ] Related product recommendations
- [ ] Complementary product recommendations
- [ ] Rich product media (images + video + 3D)
- [ ] Predictive search
- [ ] Selling plans + cart display
- [ ] Shop Pay Installments (where applicable)
- [ ] Unit pricing
- [ ] Variant images
- [ ] Follow on Shop
- [ ] Customer account component

## Codebase Origin [TS-002, ADR-003]
- Shopify Skeleton Theme or fully original code only
- Do NOT derive from Dawn, Horizon, or any commercial theme

## Hard Prohibitions [TS-003–004]
- No paid-app dependency for core functionality
- No incomplete app-like features requiring external API
- No fake stock / countdowns / scarcity / visitor counters
- No checkout branding modification
- No `config/markets.json` in submission package
- No Admin API credentials in theme JS

## App Blocks [TS-008, SHP-025]
- Main product section and featured product section must support app blocks
- Missing app blocks must not break the page

## Submission Prep (Phase 12) [TS-009–011]
- Theme Check: zero errors (warnings documented)
- Performance test report (real results, not fabricated)
- Accessibility verification report
- Browser testing report
- Originality + licensing audit
- Do not claim Theme Store approval or acceptance
