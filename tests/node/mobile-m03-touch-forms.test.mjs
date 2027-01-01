import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('M03: base.css defines mobile input 48px/16px, primary button 52px, and visible active state', () => {
  const base = read('assets/base.css');
  assert.match(base, /min-block-size:\s*48px/);
  assert.match(base, /min-block-size:\s*52px/);
  assert.match(base, /font-size:\s*1rem/);
  assert.match(base, /:active/);
});

test('M03: search inputs declare inputmode="search" and enterkeyhint="search"', () => {
  for (const rel of [
    'sections/header.liquid',
    'sections/main-search.liquid',
    'sections/main-404.liquid'
  ]) {
    const src = read(rel);
    assert.match(src, /<input[^>]*type="search"[^>]*enterkeyhint="search"/, `${rel} missing enterkeyhint="search"`);
    assert.match(src, /<input[^>]*type="search"[^>]*inputmode="search"/, `${rel} missing inputmode="search"`);
  }
});

test('M03: email and phone inputs declare inputmode and autocomplete', () => {
  const contact = read('sections/contact-form.liquid');
  assert.match(contact, /type="email"[\s\S]{0,300}inputmode="email"/);
  assert.match(contact, /type="tel"[\s\S]{0,300}inputmode="tel"/);

  const footer = read('sections/footer.liquid');
  assert.match(footer, /type="email"[\s\S]{0,300}inputmode="email"/);

  const newsletter = read('sections/newsletter.liquid');
  assert.match(newsletter, /type="email"[\s\S]{0,300}inputmode="email"/);
});
