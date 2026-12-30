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
  assert.doesNotMatch(headerCss, /\.header__account\s*\{[^}]*display:\s*none/s);

  const cssFiles = fs.readdirSync(path.join(ROOT, 'assets')).filter((f) => f.endsWith('.css'));
  for (const f of cssFiles) {
    const css = read(`assets/${f}`);
    const blocks = css.match(/\.(?:shopify-payment-button|shop-pay|additional-checkout)[^{]*\{[^}]*\}/g) || [];
    for (const block of blocks) {
      assert.doesNotMatch(block, /background(?:-color)?\s*:|(?<![-\w])color\s*:/, `${f} overrides branded button color: ${block}`);
    }
  }
});
