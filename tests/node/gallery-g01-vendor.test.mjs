import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');

const PINNED_VENDORS = {
  'vendor--embla-carousel.js': '07a80a91c1834772c8435fc4a234ba6f811daa7ade991903a8a75885d603e077',
  'vendor--photoswipe-lightbox.js': 'b82c385604f90cc77082d8e1bd4f5ef7c9d3da62d95dcc3ff1691a4eb0dddd12',
  'vendor--photoswipe.js': '542069771beb34dc461cdb9374da8af643c591ebf65d8ec36331dd9a0681ebd4',
  'vendor--photoswipe.css': 'b0eaaae0b9de064d25e2f18517b9011a526d9b2142376e1c0febd096cebab9f3'
};

test('G01: exactly the four pinned MIT vendor files exist with matching SHA-256', () => {
  const assetsDir = path.join(ROOT, 'assets');
  const vendorFiles = fs.readdirSync(assetsDir).filter((f) => f.startsWith('vendor--')).sort();
  assert.deepEqual(vendorFiles, Object.keys(PINNED_VENDORS).sort());

  for (const [name, expected] of Object.entries(PINNED_VENDORS)) {
    const buf = fs.readFileSync(path.join(assetsDir, name));
    const hash = crypto.createHash('sha256').update(buf).digest('hex');
    assert.equal(hash, expected, `checksum mismatch for ${name}`);
  }
});

test('G01: layout/theme.liquid importmap exposes embla-carousel and photoswipe modules', () => {
  const theme = fs.readFileSync(path.join(ROOT, 'layout/theme.liquid'), 'utf8');
  assert.match(theme, /"embla-carousel"\s*:\s*"\{\{\s*'vendor--embla-carousel\.js'\s*\|\s*asset_url\s*\}\}"/);
  assert.match(theme, /"photoswipe"\s*:\s*"\{\{\s*'vendor--photoswipe\.js'\s*\|\s*asset_url\s*\}\}"/);
  assert.match(theme, /"photoswipe\/lightbox"\s*:\s*"\{\{\s*'vendor--photoswipe-lightbox\.js'\s*\|\s*asset_url\s*\}\}"/);
});

test('G01: THIRD-PARTY-LICENSES.md documents both versions and MIT license', () => {
  const lic = fs.readFileSync(path.join(ROOT, 'docs/THIRD-PARTY-LICENSES.md'), 'utf8');
  assert.match(lic, /embla-carousel 8\.6\.0/);
  assert.match(lic, /photoswipe 5\.4\.4/);
  assert.match(lic, /MIT License/);
  assert.match(lic, /lightGallery/i);
});

test('G01: package-theme.mjs includes assets directory', () => {
  const pkg = fs.readFileSync(path.join(ROOT, 'scripts/package-theme.mjs'), 'utf8');
  assert.match(pkg, /'assets'/);
});
