/**
 * ui-logic-3k.test.mjs - unit tests for clampPanelOffset and choosePlacement
 * in assets/core--ui-logic.js (Batch 3K.3).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { clampPanelOffset, choosePlacement } from '../../assets/core--ui-logic.js';

// ── clampPanelOffset ──────────────────────────────────────────────────────────

test('clampPanelOffset: returns 0 when panel is already inside bounds', () => {
  assert.equal(clampPanelOffset({ left: 100, width: 224 }, 360, 8, 'ltr'), 0);
});

test('clampPanelOffset: returns 0 at exact min and max boundaries', () => {
  assert.equal(clampPanelOffset({ left: 8, width: 224 }, 360, 8, 'ltr'), 0);
  assert.equal(clampPanelOffset({ left: 128, width: 224 }, 360, 8, 'ltr'), 0);
});

test('clampPanelOffset: shifts right when overflowing left edge (negative left valid)', () => {
  assert.equal(clampPanelOffset({ left: -50, width: 224 }, 360, 8, 'ltr'), 58);
  assert.equal(clampPanelOffset({ left: 0, width: 224 }, 360, 8, 'ltr'), 8);
});

test('clampPanelOffset: shifts left when overflowing right edge', () => {
  assert.equal(clampPanelOffset({ left: 200, width: 224 }, 360, 8, 'ltr'), -72);
  assert.equal(clampPanelOffset({ left: 150, width: 224 }, 360, 8, 'rtl'), -22);
});

test('clampPanelOffset: wider than available width aligns start edge in LTR', () => {
  assert.equal(clampPanelOffset({ left: -20, width: 310 }, 320, 8, 'ltr'), 28);
  assert.equal(clampPanelOffset({ left: 40, width: 310 }, 320, 8, 'ltr'), -32);
});

test('clampPanelOffset: wider than available width aligns start edge (right) in RTL', () => {
  assert.equal(clampPanelOffset({ left: -20, width: 310 }, 320, 8, 'rtl'), 22);
  assert.equal(clampPanelOffset({ left: 40, width: 310 }, 320, 8, 'rtl'), -38);
});

test('clampPanelOffset: returns 0 for non-finite inputs without throwing', () => {
  assert.equal(clampPanelOffset({ left: NaN, width: 200 }, 360, 8, 'ltr'), 0);
  assert.equal(clampPanelOffset({ left: 10, width: Infinity }, 360, 8, 'ltr'), 0);
  assert.equal(clampPanelOffset({ left: 10, width: 200 }, NaN, 8, 'ltr'), 0);
  assert.equal(clampPanelOffset({ left: 10, width: 200 }, 360, -Infinity, 'ltr'), 0);
  assert.equal(clampPanelOffset(null, 360, 8, 'ltr'), 0);
  assert.equal(clampPanelOffset(undefined, 360, 8, 'ltr'), 0);
});

test('clampPanelOffset: returns 0 for width<=0, viewportWidth<=0, or margin<0', () => {
  assert.equal(clampPanelOffset({ left: -10, width: 0 }, 360, 8, 'ltr'), 0);
  assert.equal(clampPanelOffset({ left: -10, width: -50 }, 360, 8, 'ltr'), 0);
  assert.equal(clampPanelOffset({ left: -10, width: 200 }, 0, 8, 'ltr'), 0);
  assert.equal(clampPanelOffset({ left: -10, width: 200 }, -360, 8, 'ltr'), 0);
  assert.equal(clampPanelOffset({ left: -10, width: 200 }, 360, -1, 'ltr'), 0);
});

test('clampPanelOffset: supports zero margin', () => {
  assert.equal(clampPanelOffset({ left: -5, width: 200 }, 320, 0, 'ltr'), 5);
  assert.equal(clampPanelOffset({ left: 150, width: 200 }, 320, 0, 'ltr'), -30);
});

// ── choosePlacement ───────────────────────────────────────────────────────────

test('choosePlacement: keeps bottom when both sides fit or only bottom fits', () => {
  assert.equal(choosePlacement(300, 300, 200, 'bottom'), 'bottom');
  assert.equal(choosePlacement(100, 200, 200, 'bottom'), 'bottom');
});

test('choosePlacement: flips bottom to top only when bottom fails and top fits', () => {
  assert.equal(choosePlacement(250, 120, 200, 'bottom'), 'top');
  assert.equal(choosePlacement(200, 199, 200, 'bottom'), 'top');
});

test('choosePlacement: keeps bottom when neither side fits', () => {
  assert.equal(choosePlacement(100, 150, 200, 'bottom'), 'bottom');
});

test('choosePlacement: keeps top when both sides fit or only top fits', () => {
  assert.equal(choosePlacement(300, 300, 200, 'top'), 'top');
  assert.equal(choosePlacement(200, 100, 200, 'top'), 'top');
});

test('choosePlacement: flips top to bottom only when top fails and bottom fits', () => {
  assert.equal(choosePlacement(120, 250, 200, 'top'), 'bottom');
  assert.equal(choosePlacement(199, 200, 200, 'top'), 'bottom');
});

test('choosePlacement: keeps top when neither side fits', () => {
  assert.equal(choosePlacement(150, 100, 200, 'top'), 'top');
});

test('choosePlacement: returns preferred on non-finite input without throwing', () => {
  assert.equal(choosePlacement(NaN, 300, 200, 'top'), 'top');
  assert.equal(choosePlacement(300, Infinity, 200, 'bottom'), 'bottom');
  assert.equal(choosePlacement(300, 300, NaN, 'top'), 'top');
  assert.equal(choosePlacement(undefined, null, '200', 'top'), 'top');
});
