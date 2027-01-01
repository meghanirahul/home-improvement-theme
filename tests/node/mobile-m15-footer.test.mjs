import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('M15: footer menu columns render as accordions', () => {
  const src = read('sections/footer.liquid');
  assert.match(src, /<details[^>]*class="[^"]*footer__accordion/);
  assert.match(src, /footer__accordion-summary/);
});

test('L03: footer accordions follow matchMedia changes and shopify:section:load', () => {
  const src = read('sections/footer.liquid');
  assert.match(src, /addEventListener\(\s*['"]change['"]/);
  assert.match(src, /shopify:section:load/);
  assert.match(src, /setAttribute\(\s*['"]open['"]/);
  assert.match(src, /removeAttribute\(\s*['"]open['"]/);
});

test('M15: mobile footer stacks newsletter full width, side-by-side selectors, centered payments, >=24px links', () => {
  const css = read('assets/section--footer.css');
  assert.match(css, /@media\s*\(\s*max-width:\s*749px\s*\)/);
  assert.match(css, /\.footer__newsletter-row[\s\S]*?flex-direction:\s*column/);
  assert.match(css, /\.footer__payment[\s\S]*?justify-content:\s*center/);
  assert.match(css, /min-block-size:\s*24px/);
});
