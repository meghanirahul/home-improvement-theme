#!/usr/bin/env node
/**
 * On-demand Lighthouse runner for the real Shopify preview theme (never dev proxy).
 * NOT called by npm test / npm run test:e2e / batch gates.
 *
 * Usage:
 *   $env:STORE_PASSWORD = "..."
 *   node scripts/lighthouse.mjs --page / --page /collections/all --device both --runs 3
 *
 * Env:
 *   STORE_PASSWORD  Required to authenticate against password-protected preview store.
 *                   Never printed, logged, or saved to disk.
 *   STORE_URL       Optional store origin (default: https://theme-dev-frptbhox.myshopify.com).
 *   THEME_ID        Optional synced theme ID (default: 182271410369).
 *   EDGE_PATH       Optional path to Microsoft Edge executable.
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const require = createRequire(import.meta.url);

export const DEFAULT_STORE_URL = 'https://theme-dev-frptbhox.myshopify.com';
export const DEFAULT_THEME_ID = '182271410369';
export const DEFAULT_PAGES = ['/', '/collections/all', '/products/cabinet-handle-set-6-pieces'];
export const DEFAULT_RUNS = 3;
export const DEFAULT_OUT = 'docs/qa-evidence/LIGHTHOUSE.md';

/**
 * Parse CLI arguments into a normalized config object.
 * Throws on invalid flags or values.
 */
export function parseArgs(argv = []) {
  const pages = [];
  let device = 'both';
  let runs = DEFAULT_RUNS;
  let storeUrl = process.env.STORE_URL || DEFAULT_STORE_URL;
  let themeId = process.env.THEME_ID || DEFAULT_THEME_ID;
  let out = DEFAULT_OUT;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    const [flag, inlineVal] = arg.includes('=') ? [arg.slice(0, arg.indexOf('=')), arg.slice(arg.indexOf('=') + 1)] : [arg, undefined];

    const readVal = () => {
      if (inlineVal !== undefined) return inlineVal;
      i += 1;
      if (i >= argv.length) throw new Error(`Missing value for ${flag}`);
      return argv[i];
    };

    if (flag === '--page') {
      const raw = readVal();
      for (const part of raw.split(',')) {
        const trimmed = part.trim();
        if (trimmed) pages.push(trimmed.startsWith('/') ? trimmed : `/${trimmed}`);
      }
    } else if (flag === '--device') {
      const raw = readVal().toLowerCase();
      if (!['mobile', 'desktop', 'both'].includes(raw)) {
        throw new Error(`Invalid --device "${raw}". Expected mobile, desktop, or both.`);
      }
      device = raw;
    } else if (flag === '--runs') {
      const raw = readVal();
      if (!/^\d+$/.test(raw) || Number(raw) < 1) {
        throw new Error(`Invalid --runs "${raw}". Expected a positive integer.`);
      }
      runs = Number(raw);
    } else if (flag === '--store') {
      storeUrl = readVal().replace(/\/+$/, '');
    } else if (flag === '--theme-id') {
      const raw = readVal();
      if (!/^\d+$/.test(raw)) {
        throw new Error(`Invalid --theme-id "${raw}". Expected a numeric theme ID.`);
      }
      themeId = raw;
    } else if (flag === '--quick') {
      device = 'mobile';
      runs = 1;
    } else if (flag === '--out') {
      out = readVal();
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return {
    pages: pages.length > 0 ? [...new Set(pages)] : [...DEFAULT_PAGES],
    devices: device === 'both' ? ['mobile', 'desktop'] : [device],
    runs,
    storeUrl: storeUrl.replace(/\/+$/, ''),
    themeId: String(themeId),
    out
  };
}

/**
 * Compute median of finite numeric values. Returns null when empty.
 */
export function median(values) {
  const nums = (Array.isArray(values) ? values : [])
    .filter((v) => typeof v === 'number' && Number.isFinite(v))
    .sort((a, b) => a - b);
  if (nums.length === 0) return null;
  const mid = Math.floor(nums.length / 2);
  if (nums.length % 2 === 1) return nums[mid];
  return (nums[mid - 1] + nums[mid]) / 2;
}

/**
 * Build a Shopify theme preview URL with preview bar disabled (pb=0).
 */
export function buildPreviewUrl(storeUrl, pagePath, themeId) {
  const base = String(storeUrl).replace(/\/+$/, '');
  const cleanPath = pagePath.startsWith('/') ? pagePath : `/${pagePath}`;
  const url = new URL(cleanPath, base);
  url.searchParams.set('preview_theme_id', String(themeId));
  url.searchParams.set('pb', '0');
  return url.toString();
}

/**
 * Summarize a list of Lighthouse JSON result objects into median metrics.
 */
export function summarizeRuns(runs) {
  const valid = runs.filter((r) => r && r.categories && r.audits);
  const score = (id) => valid.map((r) => {
    const s = r.categories[id]?.score;
    return typeof s === 'number' ? Math.round(s * 100) : NaN;
  });
  const auditNum = (id) => valid.map((r) => r.audits[id]?.numericValue);

  return {
    validRuns: valid.length,
    performance: median(score('performance')),
    accessibility: median(score('accessibility')),
    bestPractices: median(score('best-practices')),
    seo: median(score('seo')),
    lcpMs: median(auditNum('largest-contentful-paint')),
    fcpMs: median(auditNum('first-contentful-paint')),
    tbtMs: median(auditNum('total-blocking-time')),
    cls: median(auditNum('cumulative-layout-shift')),
    totalKb: (() => {
      const b = median(auditNum('total-byte-weight'));
      return b === null ? null : Math.round(b / 1024);
    })(),
    rawPerf: score('performance').filter(Number.isFinite)
  };
}

/**
 * Render markdown report matching docs/qa-evidence/LIGHTHOUSE.md conventions.
 */
export function formatMarkdownReport({ storeUrl, themeId, date, rows }) {
  const fmt = (v, suffix = '') => (v === null || v === undefined ? 'N/A' : `${v}${suffix}`);
  const fmtMs = (v) => (v === null || v === undefined ? 'N/A' : `${Math.round(v)} ms`);
  const fmtCls = (v) => (v === null || v === undefined ? 'N/A' : Number(v.toFixed(4)).toString());

  const perfScores = rows.map((r) => r.summary.performance).filter((v) => typeof v === 'number');
  const a11yScores = rows.map((r) => r.summary.accessibility).filter((v) => typeof v === 'number');
  const avg = (arr) => (arr.length ? (arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(1) : 'N/A');

  const lines = [
    '# Lighthouse Report (Real Preview)',
    '',
    `Date: ${date}`,
    'Browser: Microsoft Edge headless (persistent temp profile, storage reset disabled)',
    `Target: \`${storeUrl}\` (theme ID \`${themeId}\`, preview bar off \`pb=0\`)`,
    '',
    '## Medians',
    '',
    '| Page | Device | Valid runs | Perf (raw) | A11y | BP | SEO | LCP | FCP | TBT | CLS | Total KB |',
    '|---|---|---|---|---|---|---|---|---|---|---|---|'
  ];

  for (const row of rows) {
    const s = row.summary;
    const raw = s.rawPerf.length ? ` (${s.rawPerf.join(', ')})` : '';
    lines.push(
      `| \`${row.page}\` | ${row.device} | ${s.validRuns} | ${fmt(s.performance)}${raw} | ${fmt(s.accessibility)} | ${fmt(s.bestPractices)} | ${fmt(s.seo)} | ${fmtMs(s.lcpMs)} | ${fmtMs(s.fcpMs)} | ${fmtMs(s.tbtMs)} | ${fmtCls(s.cls)} | ${fmt(s.totalKb)} |`
    );
  }

  lines.push(
    '',
    '## Benchmark Check (ADR-007)',
    `- Average Performance across measured rows: **${avg(perfScores)}** (Shopify min: **60**, internal target: **80+**)`,
    `- Average Accessibility across measured rows: **${avg(a11yScores)}** (Shopify min: **90**, internal target: **95+**)`,
    ''
  );

  return lines.join('\n');
}

function findEdgeExecutable() {
  if (process.env.EDGE_PATH && fs.existsSync(process.env.EDGE_PATH)) {
    return process.env.EDGE_PATH;
  }
  const candidates = process.platform === 'win32'
    ? [
        'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
        'C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe'
      ]
    : process.platform === 'darwin'
      ? ['/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge']
      : ['/usr/bin/microsoft-edge', '/usr/bin/microsoft-edge-stable'];
  const found = candidates.find((p) => fs.existsSync(p));
  if (!found) {
    throw new Error('Microsoft Edge executable not found. Set EDGE_PATH env var.');
  }
  return found;
}

async function authenticateProfile({ profileDir, edgePath, storeUrl, themeId, password }) {
  const { chromium } = await import('playwright-core');
  const context = await chromium.launchPersistentContext(profileDir, {
    executablePath: edgePath,
    headless: true,
    args: ['--no-first-run', '--no-default-browser-check']
  });
  try {
    const page = context.pages()[0] || await context.newPage();
    const previewHome = buildPreviewUrl(storeUrl, '/', themeId);
    await page.goto(previewHome, { waitUntil: 'domcontentloaded', timeout: 60000 });

    const pwInput = page.locator('input[type="password"]');
    if (await pwInput.count() > 0) {
      await pwInput.first().fill(password);
      await Promise.all([
        page.waitForLoadState('domcontentloaded', { timeout: 60000 }),
        pwInput.first().press('Enter')
      ]);
      await page.goto(previewHome, { waitUntil: 'domcontentloaded', timeout: 60000 });
    }

    const activeThemeId = await page.evaluate(() => window.Shopify?.theme?.id ?? null);
    if (String(activeThemeId) !== String(themeId)) {
      throw new Error(`Theme ID mismatch: expected ${themeId}, got ${activeThemeId}`);
    }

    const cookies = await context.cookies();
    return buildCookieHeader(cookies, storeUrl);
  } finally {
    await context.close();
  }
}

export function resolveLighthouseCli() {
  return require.resolve('lighthouse/cli/index.js');
}

export function buildCookieHeader(cookies, storeUrl) {
  const host = new URL(storeUrl).hostname.toLowerCase();
  const pairs = [];
  for (const c of Array.isArray(cookies) ? cookies : []) {
    if (!c || typeof c.name !== 'string' || typeof c.value !== 'string' || !c.name) continue;
    const rawDomain = typeof c.domain === 'string' ? c.domain.toLowerCase().replace(/^\./, '') : '';
    if (rawDomain && host !== rawDomain && !host.endsWith(`.${rawDomain}`)) continue;
    pairs.push(`${c.name}=${c.value}`);
  }
  return pairs.join('; ');
}

export function writeExtraHeadersFile(dir, cookieHeader) {
  if (!cookieHeader) {
    throw new Error('Cannot write extra-headers file: no storefront cookies captured.');
  }
  const filePath = path.join(dir, 'extra-headers.json');
  fs.writeFileSync(filePath, JSON.stringify({ Cookie: cookieHeader }), { encoding: 'utf8', mode: 0o600 });
  return filePath;
}

export function validateLighthouseReport(report, { expectedThemeId, expectedUrl } = {}) {
  const finalUrlStr = report?.finalDisplayedUrl || report?.finalUrl;
  if (!finalUrlStr || typeof finalUrlStr !== 'string') {
    throw new Error('Lighthouse report missing finalDisplayedUrl/finalUrl.');
  }
  let finalUrl;
  try {
    finalUrl = new URL(finalUrlStr);
  } catch {
    throw new Error(`Lighthouse report has invalid final URL: ${finalUrlStr}`);
  }

  const normPath = finalUrl.pathname.replace(/\/+$/, '') || '/';
  if (normPath === '/password' || normPath.startsWith('/password/')) {
    throw new Error(`Lighthouse landed on password page (${finalUrl.pathname}) instead of ${expectedUrl || 'target page'}.`);
  }

  if (expectedThemeId !== undefined && expectedThemeId !== null && String(expectedThemeId) !== '') {
    const actualThemeId = finalUrl.searchParams.get('preview_theme_id');
    if (actualThemeId !== null && actualThemeId !== String(expectedThemeId)) {
      throw new Error(`Lighthouse theme ID mismatch: expected ${expectedThemeId}, got ${actualThemeId} (${finalUrlStr}).`);
    }
  }

  return { finalUrl: finalUrlStr, pathname: normPath };
}

export function buildLighthouseCommand({
  cliPath = resolveLighthouseCli(),
  url,
  device,
  profileDir,
  outJson,
  extraHeadersPath
}) {
  const chromeFlags = `--user-data-dir=${profileDir} --headless=new --no-first-run --no-default-browser-check`;
  const args = [
    cliPath,
    url,
    '--disable-storage-reset',
    '--output=json',
    `--output-path=${outJson}`,
    `--chrome-flags=${chromeFlags}`,
    '--quiet'
  ];
  if (extraHeadersPath) args.push(`--extra-headers=${extraHeadersPath}`);
  if (device === 'desktop') args.push('--preset=desktop');
  return {
    command: process.execPath,
    args,
    shell: false
  };
}

function runSingleLighthouse({ url, device, profileDir, edgePath, outJson, extraHeadersPath, themeId }) {
  const { command, args, shell } = buildLighthouseCommand({ url, device, profileDir, outJson, extraHeadersPath });
  const env = { ...process.env, CHROME_PATH: edgePath };
  delete env.STORE_PASSWORD;

  const res = spawnSync(command, args, { env, stdio: 'inherit', shell });
  if (res.error) {
    throw new Error(`Lighthouse spawn failed for ${device} ${url}: ${res.error.message}`);
  }
  if (res.status !== 0 || !fs.existsSync(outJson)) {
    throw new Error(`Lighthouse failed for ${device} ${url} (exit ${res.status})`);
  }
  const report = JSON.parse(fs.readFileSync(outJson, 'utf8'));
  validateLighthouseReport(report, { expectedThemeId: themeId, expectedUrl: url });
  return report;
}

async function main() {
  const password = process.env.STORE_PASSWORD;
  if (!password) {
    console.error('Error: STORE_PASSWORD environment variable is required.');
    process.exit(1);
  }

  const config = parseArgs(process.argv.slice(2));
  const edgePath = findEdgeExecutable();
  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ironwood-lh-profile-'));
  const outDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ironwood-lh-out-'));

  let extraHeadersPath = null;
  try {
    console.log(`Authenticating Edge profile against theme ${config.themeId}...`);
    const cookieHeader = await authenticateProfile({
      profileDir,
      edgePath,
      storeUrl: config.storeUrl,
      themeId: config.themeId,
      password
    });
    extraHeadersPath = writeExtraHeadersFile(outDir, cookieHeader);

    const totalRuns = config.pages.length * config.devices.length * config.runs;
    console.log(
      `Starting ${totalRuns} Lighthouse run(s): ${config.pages.length} page(s) x ${config.devices.length} device(s) x ${config.runs} run(s).`
    );

    const rows = [];
    for (const pagePath of config.pages) {
      const url = buildPreviewUrl(config.storeUrl, pagePath, config.themeId);
      for (const device of config.devices) {
        const results = [];
        for (let r = 1; r <= config.runs; r++) {
          console.log(`Running Lighthouse ${r}/${config.runs}: ${device} ${pagePath}`);
          const outJson = path.join(outDir, `run-${rows.length}-${device}-${r}.json`);
          const t0 = Date.now();
          results.push(runSingleLighthouse({
            url,
            device,
            profileDir,
            edgePath,
            outJson,
            extraHeadersPath,
            themeId: config.themeId
          }));
          const elapsedSec = ((Date.now() - t0) / 1000).toFixed(1);
          console.log(`Completed Lighthouse ${r}/${config.runs}: ${device} ${pagePath} in ${elapsedSec}s`);
        }
        rows.push({ page: pagePath, device, summary: summarizeRuns(results) });
      }
    }

    const md = formatMarkdownReport({
      storeUrl: config.storeUrl,
      themeId: config.themeId,
      date: new Date().toISOString().slice(0, 10),
      rows
    });
    fs.mkdirSync(path.dirname(config.out), { recursive: true });
    fs.writeFileSync(config.out, md, 'utf8');
    console.log(`Wrote ${config.out}`);
  } finally {
    if (extraHeadersPath) fs.rmSync(extraHeadersPath, { force: true });
    fs.rmSync(profileDir, { recursive: true, force: true });
    fs.rmSync(outDir, { recursive: true, force: true });
  }
}

const isEntrypoint = process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href;
if (isEntrypoint) {
  main().catch((err) => {
    console.error(err.message);
    process.exit(1);
  });
}
