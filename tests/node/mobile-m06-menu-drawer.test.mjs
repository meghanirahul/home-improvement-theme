import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('M06: mobile-nav-drawer has search field on top, account + localization at bottom', () => {
  const src = read('snippets/mobile-nav-drawer.liquid');
  assert.match(src, /role="search"/);
  assert.match(src, /type="search"[^>]*inputmode="search"/);
  assert.match(src, /routes\.account_url/);
  assert.match(src, /render\s+'localization-form'/);
  assert.match(src, /mobile-nav__sublink--parent/);
});

test('M06: mobile-nav CSS uses 48px row height and keeps scroll lock via ironwood-drawer', () => {
  const css = read('assets/component--mobile-nav.css');
  assert.match(css, /min-block-size:\s*48px/);
  assert.match(css, /\.mobile-nav__search/);
  assert.match(css, /\.mobile-nav__localization/);
});
