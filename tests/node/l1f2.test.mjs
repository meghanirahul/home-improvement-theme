import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { activeSlideIndex } from '../../assets/core--commerce-logic.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

// ─── F2.1 Gallery ────────────────────────────────────────────────────────────

test('F2.1: activeSlideIndex picks highest intersecting ratio >= 0.6', () => {
  assert.equal(
    activeSlideIndex(
      [
        { index: 0, intersectionRatio: 0.3, isIntersecting: true },
        { index: 1, intersectionRatio: 0.65, isIntersecting: true },
        { index: 2, intersectionRatio: 0.85, isIntersecting: true },
      ],
      0
    ),
    2
  );
  assert.equal(
    activeSlideIndex(
      [{ index: 1, intersectionRatio: 0.6, isIntersecting: true }],
      0
    ),
    1
  );
});

test('F2.1: activeSlideIndex falls back to current when none meet threshold or entries invalid', () => {
  assert.equal(
    activeSlideIndex(
      [
        { index: 0, intersectionRatio: 0.59, isIntersecting: true },
        { index: 1, intersectionRatio: 0.9, isIntersecting: false },
      ],
      2
    ),
    2
  );
  assert.equal(activeSlideIndex([], 1), 1);
  assert.equal(activeSlideIndex(null, 0), 0);
  assert.equal(activeSlideIndex([{ index: -1, intersectionRatio: 1, isIntersecting: true }], 'bad'), -1);
});

test('F2.1: product-gallery avoids scrollIntoView and uses viewport scrollBy + IntersectionObserver', () => {
  const src = read('assets/component--product-gallery.js');
  assert.equal(src.includes('scrollIntoView'), false, 'gallery JS must not contain scrollIntoView');
  assert.match(src, /getBoundingClientRect\(\)\.left\s*-\s*this\._viewport\.getBoundingClientRect\(\)\.left/);
  assert.match(src, /this\._viewport\.scrollBy\(\{\s*left:\s*delta,\s*behavior/);
  assert.match(src, /prefers-reduced-motion:\s*reduce/);
  assert.match(src, /_scrollToSlide\(currentThumbIdx,\s*'auto'\)/);
  assert.match(src, /new IntersectionObserver\(/);
  assert.match(src, /root:\s*this\._viewport,\s*threshold:\s*0\.6/);
  assert.match(src, /activeSlideIndex\(/);
  assert.match(src, /this\._setActive\(nextIdx,\s*false\)/);
  assert.match(src, /disconnectedCallback\(\)[\s\S]*?_observer\?\.disconnect\(\)/);
});
