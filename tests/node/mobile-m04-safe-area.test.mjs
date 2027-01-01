import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('M04: theme.liquid sets viewport-fit=cover', () => {
  const layout = read('layout/theme.liquid');
  assert.match(layout, /name="viewport"[^>]*viewport-fit=cover/);
});

test('M04: no bare 100vh in theme CSS (excluding vendor)', () => {
  const assetsDir = path.join(ROOT, 'assets');
  const offenders = [];
  for (const f of fs.readdirSync(assetsDir)) {
    if (!f.endsWith('.css') || f.startsWith('vendor--')) continue;
    const src = read(path.join('assets', f));
    if (/\b100vh\b/.test(src)) offenders.push(f);
  }
  assert.deepEqual(offenders, []);
});

test('M04: header, drawer, cart-drawer, and footer include safe-area-inset padding', () => {
  assert.match(read('assets/section--header.css'), /safe-area-inset-top/);
  assert.match(read('assets/component--drawer.css'), /safe-area-inset-bottom/);
  assert.match(read('assets/section--cart-drawer.css'), /safe-area-inset-bottom/);
  assert.match(read('assets/section--footer.css'), /safe-area-inset-bottom/);
});
