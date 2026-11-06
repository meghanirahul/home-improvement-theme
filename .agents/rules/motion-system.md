---
trigger: model_decision
description: "Apply when implementing animation systems, motion tokens, reduced-motion handling, GSAP integration, or reviewing animation code for Theme Store compliance."
---

# Motion System Checklist

**Full spec:** `docs/specs/02-design-visual-identity.md` (DSN-022–024); `docs/specs/09-theme-store-compliance.md` (TS-006–007)

## GSAP Policy (ADR-004 — UNVERIFIED)
- Default: native CSS transitions/animations + WAAPI + SVG animations ONLY
- GSAP allowed only AFTER Phase 0 confirms: (1) Theme Store policy permits it from official docs; (2) GreenSock licence verified for commercial distribution
- Until ADR-004 resolved: implement all motion natively

## If GSAP Approved
- Vendor as `vendor--gsap.js` / `vendor--scrolltrigger.js` in assets/ [ADR-002]
- Serve from Shopify CDN — no external CDN [TS-006]
- Load only where required — not a global bundle [TS-007]
- Kill and recreate ScrollTriggers on `shopify:section:unload/load` [TS-007]
- Avoid duplicate listeners; clean up on section unload [TS-007]

## Reduced Motion (mandatory all phases)
- Respect `prefers-reduced-motion` CSS media query in ALL animation CSS [QA-010]
- Provide configurable global animation toggle in theme settings [QA-010]
- Do not apply motion reduction only to GSAP — native CSS must also respect it [QA-010]

## Motion Prohibitions [QA-011]
- Do not hide primary content until JS completes
- Do not delay LCP through entrance animation
- No scroll hijacking; no blocking scroll; no blocking keyboard navigation
- No hover-only interaction essential to functionality
- No continuous large layout-dimension animations
- Animations must never prevent or delay purchasing actions [QA-012]

## Motion Tokens
- Use `--motion-duration` and `--motion-easing` CSS custom properties [CSS-009]
- All components consume same global motion tokens for timing and easing consistency
