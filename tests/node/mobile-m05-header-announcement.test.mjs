import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('M05: header on phones (<750px) is 56px tall, logo centered, account stays visible', () => {
  const css = read('assets/section--header.css');
  assert.match(css, /@media\s*\(\s*max-width:\s*749px\s*\)[\s\S]*?min-block-size:\s*56px/);
  assert.match(css, /grid-template-columns:\s*minmax\(44px,\s*1fr\)\s*auto\s*minmax\(44px,\s*1fr\)|grid-template-columns:\s*1fr\s*auto\s*1fr/);
  assert.doesNotMatch(css, /\.header__account\s*\{[^}]*display:\s*none/s);
  assert.match(css, /\.header__cart-count[\s\S]*?font-size:\s*0\.75rem/);
  assert.match(css, /\.header__shop-name[\s\S]*?min-block-size:\s*44px/);
});

test('M05: announcement bar on phones is 12px, 32px min height, wraps up to 2 lines cleanly', () => {
  const css = read('assets/section--announcement-bar.css');
  assert.match(css, /@media\s*\(\s*max-width:\s*749px\s*\)[\s\S]*?font-size:\s*0\.75rem/);
  assert.match(css, /@media\s*\(\s*max-width:\s*749px\s*\)[\s\S]*?min-block-size:\s*32px/);
  assert.match(css, /line-clamp:\s*2|-webkit-line-clamp:\s*2/);
});
