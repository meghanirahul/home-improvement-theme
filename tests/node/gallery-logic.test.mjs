import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

import {
  galleryCounterText,
  galleryRatioCss,
  imageSlideIndexForMedia,
  mediaIndexForImageSlide,
  shouldLoadGalleryNow
} from '../../assets/core--commerce-logic.js';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('G02: galleryCounterText formats 1-based "n / total" safely', () => {
  assert.equal(galleryCounterText(0, 5), '1 / 5');
  assert.equal(galleryCounterText(4, 5), '5 / 5');
  assert.equal(galleryCounterText(-1, 5), '1 / 5');
  assert.equal(galleryCounterText(9, 5), '5 / 5');
  assert.equal(galleryCounterText(0, 0), '');
  assert.equal(galleryCounterText(NaN, 3), '1 / 3');
});

test('G03: galleryRatioCss maps natural/square/portrait to valid aspect ratios', () => {
  assert.equal(galleryRatioCss('square', 1.5), '1 / 1');
  assert.equal(galleryRatioCss('portrait', 1.5), '4 / 5');
  assert.equal(galleryRatioCss('natural', 1.5), '1.5');
  assert.equal(galleryRatioCss('natural', 0), '4 / 5');
  assert.equal(galleryRatioCss('natural', null), '4 / 5');
  assert.equal(galleryRatioCss('unknown', 1.25), '1.25');
});

test('G03: shouldLoadGalleryNow handles load, visible, and interaction modes', () => {
  assert.equal(shouldLoadGalleryNow('load', { inView: false, interacted: false }), true);
  assert.equal(shouldLoadGalleryNow('visible', { inView: false, interacted: false }), false);
  assert.equal(shouldLoadGalleryNow('visible', { inView: true, interacted: false }), true);
  assert.equal(shouldLoadGalleryNow('visible', { inView: false, interacted: true }), true);
  assert.equal(shouldLoadGalleryNow('interaction', { inView: true, interacted: false }), false);
  assert.equal(shouldLoadGalleryNow('interaction', { inView: false, interacted: true }), true);
  assert.equal(shouldLoadGalleryNow('invalid', { inView: true, interacted: false }), true);
});

test('G04: imageSlideIndexForMedia and mediaIndexForImageSlide map mixed media accurately', () => {
  const types = ['video', 'image', 'model', 'image', 'external_video', 'image'];
  assert.equal(imageSlideIndexForMedia(types, 0), -1);
  assert.equal(imageSlideIndexForMedia(types, 1), 0);
  assert.equal(imageSlideIndexForMedia(types, 2), -1);
  assert.equal(imageSlideIndexForMedia(types, 3), 1);
  assert.equal(imageSlideIndexForMedia(types, 4), -1);
  assert.equal(imageSlideIndexForMedia(types, 5), 2);
  assert.equal(imageSlideIndexForMedia(types, 9), -1);

  assert.equal(mediaIndexForImageSlide(types, 0), 1);
  assert.equal(mediaIndexForImageSlide(types, 1), 3);
  assert.equal(mediaIndexForImageSlide(types, 2), 5);
  assert.equal(mediaIndexForImageSlide(types, 3), -1);
  assert.equal(mediaIndexForImageSlide([], 0), -1);
});

test('G02: product-gallery uses Embla dynamic import, synced thumbs, controls, live region, no native scrollbar', () => {
  const js = read('assets/component--product-gallery.js');
  const css = read('assets/section--main-product.css');
  const liquid = read('snippets/product-gallery.liquid');

  assert.match(js, /import\(['"]embla-carousel['"]\)/);
  assert.match(js, /_thumbEmbla/);
  assert.match(js, /_pauseOtherMedia/);
  assert.match(js, /VARIANT_CHANGED/);
  assert.match(js, /mediaIndexForId/);
  assert.match(js, /galleryKeyIndex/);
  assert.match(js, /prefers-reduced-motion/);
  assert.match(js, /disconnectedCallback/);
  assert.match(js, /destroy\(\)/);

  assert.match(liquid, /data-gallery-prev/);
  assert.match(liquid, /data-gallery-next/);
  assert.match(liquid, /data-gallery-dots/);
  assert.match(liquid, /data-gallery-counter/);
  assert.match(liquid, /aria-live="polite"/);

  assert.match(css, /scrollbar-width:\s*none/);
});

test('G04: zoom uses lazy PhotoSwipe import and removes old single-image dialog', () => {
  const js = read('assets/component--product-gallery.js');
  const liquid = read('snippets/product-gallery.liquid');
  const css = read('assets/section--main-product.css');

  assert.match(js, /import\(['"]photoswipe\/lightbox['"]\)/);
  assert.match(js, /import\(['"]photoswipe['"]\)/);
  assert.equal(liquid.includes('product-zoom-'), false, 'old zoom dialog id must be removed');
  assert.equal(liquid.includes('<ironwood-dialog'), false, 'old zoom ironwood-dialog must be removed');
  assert.match(liquid, /data-pswp-width=/);
  assert.match(liquid, /data-pswp-height=/);
  assert.equal(css.includes('.product-zoom__panel'), false, 'old .product-zoom__panel CSS must be removed');
});
