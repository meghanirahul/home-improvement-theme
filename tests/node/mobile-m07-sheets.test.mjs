import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('M07: component--dialog.css defines shared mobile bottom sheet style (16px radius, 92dvh, handle)', () => {
  const css = read('assets/component--dialog.css');
  assert.match(css, /@media\s*\(\s*max-width:\s*749px\s*\)/);
  assert.match(css, /border-radius:\s*16px\s+16px\s+0\s+0/);
  assert.match(css, /max-block-size:\s*92dvh/);
  assert.match(css, /quick-view-dialog__header/);
  assert.match(css, /facets-drawer__header/);
  assert.match(css, /predictive-search__header/);
  assert.match(css, /::before/);
});

test('M07: component--dialog.js supports swipe-down-to-close on sheet header only', () => {
  const js = read('assets/component--dialog.js');
  assert.match(js, /_bindSheetSwipe/);
  assert.match(js, /pointermove/);
  assert.match(js, /quick-view-dialog__header/);
  assert.match(js, /facets-drawer__header/);
  assert.match(js, /predictive-search__header/);
  assert.match(js, /max-width:\s*749px/);
});

test('M07: quick-view and facets drawers have sticky footers', () => {
  assert.match(read('assets/component--quick-view.css'), /position:\s*sticky/);
  assert.match(read('assets/section--facets.css'), /\.facets-drawer__panel\s+\.facets__actions/);
});
