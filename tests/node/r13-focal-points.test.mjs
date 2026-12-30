import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('R13: responsive-image and image-banner respect image.presentation.focal_point', () => {
  assert.match(read('snippets/responsive-image.liquid'), /image\.presentation\.focal_point/);
  assert.match(read('assets/component--media.css'), /object-position:\s*var\(--media-focal-point/);
  assert.match(read('sections/image-banner.liquid'), /image\.presentation\.focal_point/);
  assert.match(read('assets/section--image-banner.css'), /object-position:\s*var\(--media-focal-point/);
});
