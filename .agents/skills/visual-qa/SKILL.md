---
name: visual-qa
description: "Conduct visual QA using screenshots at required viewports — mark UNVERIFIED if no browser tool is available."
---

# Visual QA Skill

## Required Viewports [DSN-029]
- 360×800 (small mobile)
- 390×844 (modern iPhone)
- 430×932 (large phone)
- 768×1024 (tablet portrait)
- 1024×768 (laptop/tablet landscape)
- 1440×900 (desktop)
- 1920×1080 (large desktop)

## What to Inspect
- Initial viewport (above fold)
- Full-page composition (scroll)
- Navigation + mega menu
- Product pages + product cards
- Drawers (cart, filter, mobile nav)
- Modals + quick view
- Search suggestions
- Filters + active chip states
- Cart drawer + cart page
- Responsive transitions between breakpoints

## What to Check For [DSN-031]
- Visual collisions or overlapping elements
- Broken alignments or unintended offsets
- Text overflow out of containers
- Unbalanced whitespace
- Inconsistent spacing
- Improper image crops (focal points missing?)
- Horizontal scrolling at any viewport
- Unreadable text (contrast, size, wrapping)
- Incorrect sticky positioning
- Inconsistent interactive states (hover, focus, active)

## Reporting
- **Pass:** List viewport sizes confirmed and items checked
- **Fail:** List exact issue, viewport, and element. Fix before marking VISUALLY_VERIFIED
- **UNVERIFIED:** If no browser automation available, explicitly note in `docs/IMPLEMENTATION-STATUS.md` as `UNVERIFIED(no browser tool — visual QA pending)` [DSN-032]
