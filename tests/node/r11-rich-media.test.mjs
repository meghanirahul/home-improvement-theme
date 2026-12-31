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
  assert.match(gallery, /when 'video'/);
  assert.match(gallery, /when 'external_video'/);
  assert.match(gallery, /when 'model'/);
  assert.match(gallery, /video_tag/);
  assert.match(gallery, /external_video_tag/);
  assert.match(gallery, /model_viewer_tag/);
  assert.match(qv, /render 'product-gallery'/);
  assert.match(galleryJs, /_pauseOtherMedia/);
  assert.match(qvJs, /_pauseMedia/);
  assert.match(qvJs, /DIALOG_CLOSED/);
});
