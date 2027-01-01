import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('M10: breadcrumbs stay on one scrollable line on phones', () => {
  const css = read('assets/component--breadcrumbs.css');
  assert.match(css, /@media\s*\(\s*max-width:\s*749px\s*\)/);
  assert.match(css, /flex-wrap:\s*nowrap/);
  assert.match(css, /white-space:\s*nowrap/);
  assert.match(css, /min-block-size:\s*24px/);
});

test('M10: collection header is compact, banner capped at 180px, sticky bar at 56px on phones', () => {
  const css = read('assets/section--facets.css');
  assert.match(css, /max-block-size:\s*180px/);
  assert.match(css, /inset-block-start:\s*56px/);
  assert.match(css, /\.facets__toolbar[\s\S]*?position:\s*sticky/);
});
