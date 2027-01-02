import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_PAGES,
  DEFAULT_RUNS,
  DEFAULT_THEME_ID,
  buildCookieHeader,
  buildLighthouseCommand,
  buildPreviewUrl,
  formatMarkdownReport,
  median,
  parseArgs,
  resolveLighthouseCli,
  summarizeRuns,
  validateLighthouseReport,
  writeExtraHeadersFile
} from '../../scripts/lighthouse.mjs';

test('L01 parseArgs: defaults', () => {
  const cfg = parseArgs([]);
  assert.deepEqual(cfg.pages, DEFAULT_PAGES);
  assert.deepEqual(cfg.devices, ['mobile', 'desktop']);
  assert.equal(cfg.runs, DEFAULT_RUNS);
  assert.equal(cfg.themeId, DEFAULT_THEME_ID);
});

test('L01 parseArgs: repeatable --page, comma list, --device, --runs, --theme-id', () => {
  const cfg = parseArgs([
    '--page', '/,collections/all',
    '--page=/cart',
    '--page', '/',
    '--device', 'mobile',
    '--runs', '5',
    '--theme-id=999111'
  ]);
  assert.deepEqual(cfg.pages, ['/', '/collections/all', '/cart']);
  assert.deepEqual(cfg.devices, ['mobile']);
  assert.equal(cfg.runs, 5);
  assert.equal(cfg.themeId, '999111');
});

test('L01 parseArgs: rejects invalid arguments', () => {
  assert.throws(() => parseArgs(['--device', 'tablet']), /Invalid --device/);
  assert.throws(() => parseArgs(['--runs', '0']), /Invalid --runs/);
  assert.throws(() => parseArgs(['--runs', 'abc']), /Invalid --runs/);
  assert.throws(() => parseArgs(['--theme-id', 'not-a-number']), /Invalid --theme-id/);
  assert.throws(() => parseArgs(['--bogus']), /Unknown argument/);
  assert.throws(() => parseArgs(['--runs']), /Missing value/);
});

test('L01 median: odd, even, unsorted, non-finite, empty', () => {
  assert.equal(median([9, 1, 5]), 5);
  assert.equal(median([10, 2, 8, 4]), 6);
  assert.equal(median([3, NaN, Infinity, 7, null]), 5);
  assert.equal(median([]), null);
  assert.equal(median([42]), 42);
});

test('L01 buildPreviewUrl: sets preview_theme_id and pb=0', () => {
  const url = buildPreviewUrl('https://theme-dev-frptbhox.myshopify.com/', 'collections/all', '182271410369');
  assert.equal(url, 'https://theme-dev-frptbhox.myshopify.com/collections/all?preview_theme_id=182271410369&pb=0');
});

test('L01 summarizeRuns + formatMarkdownReport', () => {
  const mk = (perf, lcp, cls, bytes) => ({
    categories: {
      performance: { score: perf / 100 },
      accessibility: { score: 0.98 },
      'best-practices': { score: 0.95 },
      seo: { score: 1 }
    },
    audits: {
      'largest-contentful-paint': { numericValue: lcp },
      'first-contentful-paint': { numericValue: lcp / 2 },
      'total-blocking-time': { numericValue: 120 },
      'cumulative-layout-shift': { numericValue: cls },
      'total-byte-weight': { numericValue: bytes }
    }
  });
  const summary = summarizeRuns([mk(72, 2600, 0.01, 512000), mk(80, 2100, 0.0, 491520), mk(76, 2400, 0.02, 501760)]);
  assert.equal(summary.validRuns, 3);
  assert.equal(summary.performance, 76);
  assert.equal(summary.accessibility, 98);
  assert.equal(summary.lcpMs, 2400);
  assert.equal(summary.cls, 0.01);
  assert.equal(summary.totalKb, 490);

  const md = formatMarkdownReport({
    storeUrl: 'https://example.myshopify.com',
    themeId: '182271410369',
    date: '2027-01-02',
    rows: [{ page: '/', device: 'mobile', summary }]
  });
  assert.match(md, /pb=0/);
  assert.match(md, /76 \(72, 80, 76\)/);
  assert.match(md, /Shopify min: \*\*60\*\*/);
  assert.match(md, /Shopify min: \*\*90\*\*/);
});

test('L02 buildLighthouseCommand: uses process.execPath, shell:false, local CLI, and preserves full URL with &', () => {
  const cliPath = resolveLighthouseCli();
  assert.equal(fs.existsSync(cliPath), true);
  assert.match(cliPath.replace(/\\/g, '/'), /node_modules\/lighthouse\/cli\/index\.js$/);

  const url = buildPreviewUrl('https://theme-dev-frptbhox.myshopify.com', '/collections/all', '182271410369');
  assert.equal(url.includes('&pb=0'), true);

  const cmd = buildLighthouseCommand({
    cliPath,
    url,
    device: 'desktop',
    profileDir: 'C:\\tmp\\lh-profile',
    outJson: 'C:\\tmp\\out.json'
  });

  assert.equal(cmd.command, process.execPath);
  assert.equal(cmd.shell, false);
  assert.equal(cmd.args[0], cliPath);
  assert.equal(cmd.args[1], url);
  assert.equal(cmd.args.includes('--output=json'), true);
  assert.equal(cmd.args.includes('--output-path=C:\\tmp\\out.json'), true);
  assert.equal(cmd.args.includes('--preset=desktop'), true);
  assert.equal(cmd.args.includes('npx'), false);
  assert.equal(cmd.args.includes('--yes'), false);
});

test('L02 package.json pins exact lighthouse devDependency', () => {
  const pkg = JSON.parse(fs.readFileSync(new URL('../../package.json', import.meta.url), 'utf8'));
  assert.match(pkg.devDependencies?.lighthouse ?? '', /^\d+\.\d+\.\d+$/);
});

test('L03 buildCookieHeader filters to store domain and writeExtraHeadersFile writes Cookie JSON', () => {
  const header = buildCookieHeader([
    { name: 'storefront_digest', value: 'abc123', domain: 'theme-dev-frptbhox.myshopify.com' },
    { name: '_shopify_y', value: 'xyz', domain: '.myshopify.com' },
    { name: 'other', value: 'ignored', domain: 'example.com' }
  ], 'https://theme-dev-frptbhox.myshopify.com');
  assert.equal(header, 'storefront_digest=abc123; _shopify_y=xyz');

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'lh-hdr-test-'));
  try {
    const file = writeExtraHeadersFile(tmpDir, header);
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
    assert.deepEqual(parsed, { Cookie: header });

    const cmd = buildLighthouseCommand({
      cliPath: resolveLighthouseCli(),
      url: buildPreviewUrl('https://theme-dev-frptbhox.myshopify.com', '/', '182271410369'),
      device: 'mobile',
      profileDir: tmpDir,
      outJson: path.join(tmpDir, 'out.json'),
      extraHeadersPath: file
    });
    assert.equal(cmd.args.includes(`--extra-headers=${file}`), true);
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
});

test('L03 validateLighthouseReport passes valid preview report and fails /password or theme mismatch', () => {
  const ok = validateLighthouseReport(
    { finalDisplayedUrl: 'https://theme-dev-frptbhox.myshopify.com/collections/all?preview_theme_id=182271410369&pb=0' },
    { expectedThemeId: '182271410369', expectedUrl: 'https://theme-dev-frptbhox.myshopify.com/collections/all?preview_theme_id=182271410369&pb=0' }
  );
  assert.equal(ok.pathname, '/collections/all');

  assert.throws(
    () => validateLighthouseReport(
      { finalUrl: 'https://theme-dev-frptbhox.myshopify.com/password?preview_theme_id=182271410369' },
      { expectedThemeId: '182271410369' }
    ),
    /password page/
  );

  assert.throws(
    () => validateLighthouseReport(
      { finalDisplayedUrl: 'https://theme-dev-frptbhox.myshopify.com/?preview_theme_id=999999999999&pb=0' },
      { expectedThemeId: '182271410369' }
    ),
    /theme ID mismatch/
  );

  assert.throws(
    () => validateLighthouseReport({}, { expectedThemeId: '182271410369' }),
    /missing finalDisplayedUrl/
  );
});

test('L04 defaults cover home/collection/product and --quick sets mobile x 1', () => {
  assert.deepEqual(DEFAULT_PAGES, ['/', '/collections/all', '/products/cabinet-handle-set-6-pieces']);
  const quick = parseArgs(['--quick']);
  assert.deepEqual(quick.pages, DEFAULT_PAGES);
  assert.deepEqual(quick.devices, ['mobile']);
  assert.equal(quick.runs, 1);

  const src = fs.readFileSync(new URL('../../scripts/lighthouse.mjs', import.meta.url), 'utf8');
  assert.match(src, /Starting \$\{totalRuns\} Lighthouse run\(s\)/);
  assert.match(src, /Completed Lighthouse \$\{r\}\/\$\{config\.runs\}: \$\{device\} \$\{pagePath\} in \$\{elapsedSec\}s/);
});
