---
trigger: model_decision
description: "Apply when running validation, conducting visual QA, writing test evidence, managing semver/changelog, or completing a phase gate."
---

# Testing, QA & Release Checklist

**Full spec:** `docs/specs/09-theme-store-compliance.md` (TS-012–015); `docs/QA-SMOKE.md`

## Batch Validation (every batch, per AGENTS.md Batch Protocol)
- `shopify theme check` — zero offenses
- `npm run test:node` — zero failures
- `npm run test:e2e` — zero failures (against `http://127.0.0.1:9292`; headless terminal scripts allowed, IDE browser off unless batch says `BROWSER`)
- Lighthouse — only when the owner asks (never in batch gates)
- Re-run `docs/QA-SMOKE.md` regression flows

## Visual QA [DSN-029–032]
- Required viewports: 360×800 · 390×844 · 430×932 · 768×1024 · 1024×768 · 1440×900 · 1920×1080
- Inspect: initial viewport, full-page, navigation, product pages, cards, drawers, modals, search, filters, cart
- Check: visual collisions, broken alignments, text overflow, unbalanced whitespace, horizontal scrolling, unreadable text
- No browser tool → mark UNVERIFIED explicitly [DSN-032]

## Honesty Rules [AGENTS.md]
- Never mark incomplete or unverified work as complete
- Never fabricate Lighthouse, browser, or test results
- Never claim Theme Store approval

## Phase Gate Ladder
Phase is DONE only when: `CODE_WRITTEN → INTEGRATED → VISUALLY_VERIFIED → FUNCTIONALLY_VERIFIED → REGRESSION_VERIFIED`
- VISUALLY_VERIFIED requires actual screenshots at required viewports
- FUNCTIONALLY_VERIFIED requires real Shopify data (dev store)
- REGRESSION_VERIFIED requires re-running QA-SMOKE.md

## Release Engineering [TS-012–014]
- Semantic versioning (vMAJOR.MINOR.PATCH)
- Commit convention: `phaseN/batch: summary`
- Maintain CHANGELOG.md (Phase 12)
- Do not rename existing setting IDs without migration plan
- Do not publish to a live theme without explicit user approval

## Status Tracking
- Update `docs/IMPLEMENTATION-STATUS.md` every batch (INTENT before editing; results after)
- Update `docs/PROJECT-HANDOFF.md` at the end of every batch
