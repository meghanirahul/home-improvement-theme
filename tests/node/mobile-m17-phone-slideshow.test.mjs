import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('M17: featured-collection and collection-list expose mobile_layout (grid | slideshow)', () => {
  for (const rel of ['sections/featured-collection.liquid', 'sections/collection-list.liquid']) {
    const src = read(rel);
    assert.match(src, /"id":\s*"mobile_layout"/, `${rel} missing mobile_layout setting`);
    assert.match(src, /"value":\s*"slideshow"/, `${rel} missing slideshow option`);
    assert.match(src, /data-mobile-layout=/, `${rel} missing data-mobile-layout attr`);
  }
});

test('M17: CSS implements scroll-snap peek slideshow with zero JS below 750px', () => {
  const css = read('assets/section--homepage-grids.css');
  assert.match(css, /\[data-mobile-layout="slideshow"\]/);
  assert.match(css, /scroll-snap-type:\s*x\s+mandatory/);
  assert.match(css, /scroll-snap-align:\s*start/);
  assert.match(css, /grid-auto-columns:\s*\d+%/);
});
