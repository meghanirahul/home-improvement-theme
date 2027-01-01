import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('M14: cart-summary collapses order note in a <details> disclosure', () => {
  const src = read('snippets/cart-summary.liquid');
  assert.match(src, /<details[^>]*class="[^"]*cart-summary__note-disclosure/);
  assert.match(src, /cart\.note_label/);
});

test('M14: cart drawer & page enforce 80px thumbs, 44px qty/remove button, sticky footer on phones', () => {
  const drawerCss = read('assets/section--cart-drawer.css');
  assert.match(drawerCss, /80px/);
  assert.match(drawerCss, /inline-size:\s*100%/);
  const cartCss = read('assets/section--main-cart.css');
  assert.match(cartCss, /@media\s*\(\s*max-width:\s*749px\s*\)/);
  assert.match(cartCss, /80px/);
  assert.match(cartCss, /position:\s*sticky/);
  assert.match(cartCss, /\.cart-line__remove[\s\S]*?min-block-size:\s*44px/);
  assert.match(cartCss, /\.cart-line__title[\s\S]*?min-block-size:\s*24px/);
});
