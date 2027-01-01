import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('R16: Follow on Shop login_button, shopify-account in header, and no branded button color overrides', () => {
  assert.match(read('sections/footer.liquid'), /login_button:\s*action:\s*'follow'/);
  assert.match(read('sections/header.liquid'), /<shopify-account/);
  const headerCss = read('assets/section--header.css');
  // M05: account icon moves into mobile-nav-drawer below 750px; desktop stays visible.
  const desktopHeaderCss = headerCss.split('@media (max-width: 749px)')[0];
  assert.doesNotMatch(desktopHeaderCss, /\.header__account\s*\{[^}]*display:\s*none/s);
  assert.match(read('snippets/mobile-nav-drawer.liquid'), /routes\.account_url/);

  const cssFiles = fs.readdirSync(path.join(ROOT, 'assets')).filter((f) => f.endsWith('.css'));
  for (const f of cssFiles) {
    const css = read(`assets/${f}`);
    const blocks = css.match(/\.(?:shopify-payment-button|shop-pay|additional-checkout)[^{]*\{[^}]*\}/g) || [];
    for (const block of blocks) {
      assert.doesNotMatch(block, /background(?:-color)?\s*:|(?<![-\w])color\s*:/, `${f} overrides branded button color: ${block}`);
    }
  }
});
