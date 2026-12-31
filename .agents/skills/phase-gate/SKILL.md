---
name: phase-gate
description: "Run the full phase gate — validates all status ladder requirements before marking a phase DONE."
---

# Phase Gate Skill

A phase is DONE only when ALL six ladder steps pass.

## Gate Checklist

### 1. CODE_WRITTEN
- [ ] All phase deliverables implemented (check `docs/specs/10-phased-roadmap.md` for the phase)
- [ ] `theme-check` passes with no errors
- [ ] All Liquid/JSON/JS files valid syntax

### 2. INTEGRATED
- [ ] New code consumes global CSS design tokens (no repeated hard-coded values)
- [ ] New code uses locale keys for all customer-facing strings
- [ ] New components handle Shopify Theme Editor lifecycle events
- [ ] Custom element registrations are guarded
- [ ] New sections have valid schemas, defaults, and presets

### 3. VISUALLY_VERIFIED
- [ ] E2E screenshot suite (`npm run test:e2e`) passes at 390 and 1440 (plus key viewports)
- [ ] No visual collisions, broken alignments, text overflow, horizontal scroll
- [ ] *(If no browser tool: mark as UNVERIFIED and note in IMPLEMENTATION-STATUS.md)*

### 4. FUNCTIONALLY_VERIFIED
- [ ] Real Shopify data used (dev store)
- [ ] All phase gate criteria from `10-phased-roadmap.md` pass
- [ ] No fake data, controls, reviews, or scarcity
- [ ] *(If no dev store: mark as UNVERIFIED)*

### 5. REGRESSION_VERIFIED
- [ ] `npm run test:node`, `shopify theme check`, and `npm run test:e2e` pass (`docs/QA-SMOKE.md`)
- [ ] Critical non-negotiables unchanged

### 6. DONE ✓
- [ ] `docs/IMPLEMENTATION-STATUS.md` updated with phase status = REGRESSION_VERIFIED (= DONE)
- [ ] New QA-SMOKE flows added for this phase
- [ ] Batch committed: `git commit -m "phaseN/gate: phase N complete"`
