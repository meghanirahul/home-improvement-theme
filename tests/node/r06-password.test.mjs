import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const src = fs.readFileSync(path.join(ROOT, 'sections/main-password.liquid'), 'utf8');

test('R06: main-password has logo or shop name, password_message, and storefront_password form with errors', () => {
  assert.match(src, /section\.settings\.logo/);
  assert.match(src, /shop\.name/);
  assert.match(src, /shop\.password_message/);
  assert.match(src, /form\s+'storefront_password'/);
  assert.match(src, /form\.errors/);
  assert.match(src, /role="alert"/);
});
