import path from 'node:path';
import { chromium, firefox, webkit } from 'playwright-core';

export const BASE = (process.env.BASE || 'http://127.0.0.1:9292').replace(/\/+$/, '');
export const SHOTS_DIR = path.resolve(import.meta.dirname, '..', 'shots');

export async function ensureServer(base = BASE) {
  let res;
  try {
    res = await fetch(`${base}/`, { redirect: 'manual', signal: AbortSignal.timeout(8000) });
  } catch (err) {
    throw new Error(
      `E2E server unreachable at ${base} (${err.message}). Start "shopify theme dev" yourself and retry.`
    );
  }

  const location = res.headers.get('location') || '';
  if ((res.status >= 300 && res.status < 400) && /\/password(\b|\/|\?)/i.test(location)) {
    throw new Error(
      `E2E server at ${base} redirected to /password (${location}). Unlock the storefront preview first.`
    );
  }

  const finalUrl = res.url || '';
  if (/\/password(\b|\/|\?)/i.test(finalUrl)) {
    throw new Error(
      `E2E server at ${base} landed on /password (${finalUrl}). Unlock the storefront preview first.`
    );
  }

  if (res.status >= 400) {
    throw new Error(`E2E server at ${base} returned HTTP ${res.status}.`);
  }

  return { status: res.status, base };
}

export async function launchBrowser() {
  const requested = (process.env.BROWSER || 'chromium').toLowerCase();
  if (requested === 'firefox') {
    const browser = await firefox.launch({ headless: true });
    return { browser, channel: 'firefox' };
  }
  if (requested === 'webkit') {
    const browser = await webkit.launch({ headless: true });
    return { browser, channel: 'webkit' };
  }

  const attempts = [
    { channel: 'msedge', headless: true },
    { channel: 'chrome', headless: true }
  ];
  const errors = [];
  for (const opts of attempts) {
    try {
      const browser = await chromium.launch(opts);
      return { browser, channel: opts.channel };
    } catch (err) {
      errors.push(`${opts.channel}: ${err.message.split('\n')[0]}`);
    }
  }
  throw new Error(`Failed to launch msedge or chrome via playwright-core:\n${errors.join('\n')}`);
}

export async function assertNotPasswordPage(page, base = BASE) {
  const url = page.url();
  if (/\/password(\b|\/|\?)/i.test(url) && !/\/password/i.test(base)) {
    throw new Error(`Redirected to /password (${url}). Check storefront password / dev preview.`);
  }
}
