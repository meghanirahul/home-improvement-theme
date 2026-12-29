import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');

function read(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

test('D1: contact-form uses native form contact with required email/body, labels, autocomplete, status focus, and error links', () => {
  const liquid = read('sections/contact-form.liquid');
  assert.match(liquid, /form 'contact'/);
  assert.match(liquid, /name="contact\[name\]"/);
  assert.match(liquid, /name="contact\[email\]"/);
  assert.match(liquid, /name="contact\[phone\]"/);
  assert.match(liquid, /name="contact\[body\]"/);
  assert.match(liquid, /autocomplete="name"/);
  assert.match(liquid, /autocomplete="email"/);
  assert.match(liquid, /autocomplete="tel"/);
  assert.match(liquid, /<label[^>]*for="\{\{\s*name_id\s*\}\}"/);
  assert.match(liquid, /<label[^>]*for="\{\{\s*email_id\s*\}\}"/);
  assert.match(liquid, /<label[^>]*for="\{\{\s*phone_id\s*\}\}"/);
  assert.match(liquid, /<label[^>]*for="\{\{\s*body_id\s*\}\}"/);
  assert.match(liquid, /role="status"[\s\S]*?tabindex="-1"[\s\S]*?autofocus/);
  assert.match(liquid, /role="alert"[\s\S]*?tabindex="-1"[\s\S]*?autofocus/);
  assert.match(liquid, /href="#\{\{\s*error_target\s*\}\}"/);
  assert.match(liquid, /aria-invalid="true"/);
});

test('D1: page.contact.json includes contact-form', () => {
  const tpl = JSON.parse(read('templates/page.contact.json'));
  assert.equal(tpl.sections['contact-form'].type, 'contact-form');
  assert.ok(tpl.order.includes('contact-form'));
});
