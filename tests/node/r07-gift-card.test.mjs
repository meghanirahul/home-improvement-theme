import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const tpl = fs.readFileSync(path.join(ROOT, 'templates/gift_card.liquid'), 'utf8');
const css = fs.readFileSync(path.join(ROOT, 'assets/section--gift-card.css'), 'utf8');

test('R07: gift_card has copy button, QR >= 120px, Apple Wallet, logo/shop name, print styles, expired/disabled', () => {
  assert.match(tpl, /data-gift-card-copy/);
  assert.match(tpl, /gift_card\.copy_code/);
  assert.match(tpl, /width:\s*(1[2-9]\d|[2-9]\d\d)/);
  assert.match(tpl, /gift_card\.pass_url/);
  assert.match(tpl, /shop\.brand\.logo/);
  assert.match(tpl, /shop\.name/);
  assert.match(tpl, /gift_card\.expired/);
  assert.match(tpl, /gift_card\.enabled == false/);
  assert.match(css, /@media print/);
});
