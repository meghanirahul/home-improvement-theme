import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..', '..');
const gallery = fs.readFileSync(path.join(ROOT, 'snippets/product-gallery.liquid'), 'utf8');
const galleryJs = fs.readFileSync(path.join(ROOT, 'assets/component--product-gallery.js'), 'utf8');
const qv = fs.readFileSync(path.join(ROOT, 'sections/quick-view.liquid'), 'utf8');
const qvJs = fs.readFileSync(path.join(ROOT, 'assets/component--quick-view.js'), 'utf8');

test('R11: product gallery and quick view render all media types and pause on switch/close', () => {
  for (const src of [gallery, qv]) {
    assert.match(src, /when 'video'/);
    assert.match(src, /when 'external_video'/);
    assert.match(src, /when 'model'/);
    assert.match(src, /video_tag/);
    assert.match(src, /external_video_tag/);
    assert.match(src, /model_viewer_tag/);
  }
  assert.match(qv, /for media in product\.media/);
  assert.match(galleryJs, /_pauseOtherMedia/);
  assert.match(qvJs, /_pauseMedia/);
  assert.match(qvJs, /DIALOG_CLOSED/);
});
