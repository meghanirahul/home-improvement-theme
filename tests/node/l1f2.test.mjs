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

// ─── F2.3 Gift card recipient without JS ─────────────────────────────────────

test('F2.3: gift-card-recipient renders fields enabled/visible with if_present control and disabled checkbox/offset', () => {
  const liquid = read('snippets/gift-card-recipient.liquid');
  assert.match(liquid, /<label[^>]*class="gift-card-recipient__toggle"[^>]*\bhidden\b/);
  assert.match(liquid, /data-recipient-toggle[\s\S]*?\bdisabled\b/);
  assert.match(liquid, /name="properties\[__shopify_send_gift_card_to_recipient\]"\s*\r?\n\s*value="if_present"\s*\r?\n\s*data-recipient-control/);
  assert.match(liquid, /data-recipient-offset[\s\S]*?\bdisabled\b/);
  assert.match(liquid, /class="gift-card-recipient__fields" data-recipient-fields>/);
  assert.equal(liquid.includes('{% unless has_errors %}disabled{% endunless %}'), false);
  assert.match(liquid, /\{% if has_errors %\}checked\{% endif %\}/);
});

test('F2.3: CSS hides .gift-card-recipient__toggle[hidden]', () => {
  const css = read('assets/section--main-product.css');
  assert.match(css, /\.gift-card-recipient__toggle\[hidden\]\s*\{\s*display:\s*none;\s*\}/);
});

test('F2.3: product-form init shows/enables checkbox, disables if_present control, enables offset, and syncs fields', () => {
  const src = read('assets/component--product-form.js');
  assert.match(src, /this\._initRecipientForm\(\)/);
  assert.match(src, /label\.hidden\s*=\s*false/);
  assert.match(src, /toggle\.disabled\s*=\s*false/);
  assert.match(src, /\[data-recipient-control\]/);
  assert.match(src, /control\.disabled\s*=\s*true/);
  assert.match(src, /offset\.disabled\s*=\s*false/);
  assert.match(src, /this\._syncRecipientFields\(toggle\)/);
});

test('F2.3: main-product omits payment_button when gift card recipient form is active', () => {
  const liquid = read('snippets/product-block.liquid');
  assert.match(liquid, /show_recipient = block\.settings\.show_gift_card_recipient/);
  assert.match(liquid, /show_dyn_checkout = block\.settings\.show_dynamic_checkout/);
  assert.match(
    liquid,
    /if show_dyn_checkout[\s\S]*?unless product\.gift_card\? and show_recipient[\s\S]*?form \| payment_button[\s\S]*?endunless/
  );
});
