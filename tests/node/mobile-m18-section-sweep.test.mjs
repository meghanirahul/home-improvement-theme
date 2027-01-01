import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('M18: hotspot pins meet 44x44 touch target on phones', () => {
  const css = read('assets/section--shop-the-room.css');
  assert.match(css, /@media\s*\(\s*max-width:\s*749px\s*\)[\s\S]*?inline-size:\s*44px/);
  assert.match(css, /@media\s*\(\s*max-width:\s*749px\s*\)[\s\S]*?block-size:\s*44px/);
});

test('M18: newsletter, coverage-calc, testimonials, logo-list, featured-blog follow phone rhythm', () => {
  assert.match(read('assets/section--newsletter.css'), /@media\s*\(\s*max-width:\s*749px\s*\)/);
  assert.match(read('assets/section--coverage-calculator.css'), /min-block-size:\s*48px/);
  assert.match(read('assets/section--testimonials.css'), /@media\s*\(\s*max-width:\s*749px\s*\)/);
  assert.match(read('assets/section--logo-list.css'), /@media\s*\(\s*max-width:\s*749px\s*\)/);
  assert.match(read('assets/section--featured-blog.css'), /--spacing-heading-content/);
});
