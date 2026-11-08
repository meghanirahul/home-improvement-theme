/**
 * batch-2a-check.js
 * Phase 2 Batch 2A — Browser QA check for Ironwood theme
 *
 * Checks:
 *   1. No console errors on homepage
 *   2. window.__ironwoodInitialised === true
 *   3. typeof window.themeI18n === 'object'
 *   4. window.themeI18n?.accessibility?.close === 'Close'
 *   5. No "already defined" custom element registration errors
 *
 * Store: https://theme-dev-frptbhox.myshopify.com
 * Puppeteer: C:\Users\Ashirvad\AppData\Local\Temp\pup-qa
 */

const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const STORE_URL = 'https://theme-dev-frptbhox.myshopify.com';
const SCREENSHOT_DIR = path.join(__dirname);

async function run() {
  const results = {
    url: STORE_URL,
    timestamp: new Date().toISOString(),
    passwordProtected: false,
    consoleErrors: [],
    customElementErrors: [],
    ironwoodInitialised: null,
    themeI18nType: null,
    themeI18nAccessibilityClose: null,
    screenshotSaved: null,
    passed: false,
  };

  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900 });

    // Collect console errors
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        const text = msg.text();
        results.consoleErrors.push(text);
        if (text.toLowerCase().includes('already defined') || text.toLowerCase().includes('customelements')) {
          results.customElementErrors.push(text);
        }
      }
    });

    // Collect page errors (uncaught exceptions)
    page.on('pageerror', (err) => {
      results.consoleErrors.push(`[pageerror] ${err.message}`);
    });

    console.log(`Navigating to: ${STORE_URL}`);
    const response = await page.goto(STORE_URL, {
      waitUntil: 'networkidle2',
      timeout: 30000,
    });

    const finalUrl = page.url();
    console.log(`Final URL: ${finalUrl}`);

    // Check if password-protected (Shopify password page has /password in URL or specific title)
    const title = await page.title();
    console.log(`Page title: ${title}`);

    if (finalUrl.includes('/password') || title.toLowerCase().includes('password')) {
      results.passwordProtected = true;
      console.log('⚠️  Store is password-protected.');

      const screenshotPath = path.join(SCREENSHOT_DIR, 'password-page.png');
      await page.screenshot({ path: screenshotPath, fullPage: false });
      results.screenshotSaved = screenshotPath;
    } else {
      // Wait a bit for JS to initialise
      await new Promise(r => setTimeout(r, 2000));

      // Evaluate globals
      results.ironwoodInitialised = await page.evaluate(() => window.__ironwoodInitialised);
      results.themeI18nType = await page.evaluate(() => typeof window.themeI18n);
      results.themeI18nAccessibilityClose = await page.evaluate(
        () => (window.themeI18n && window.themeI18n.accessibility && window.themeI18n.accessibility.close) || null
      );

      // Screenshot
      const screenshotPath = path.join(SCREENSHOT_DIR, 'homepage-1440x900.png');
      await page.screenshot({ path: screenshotPath, fullPage: false });
      results.screenshotSaved = screenshotPath;
      console.log(`Screenshot saved: ${screenshotPath}`);
    }

    // Determine pass/fail
    results.passed =
      !results.passwordProtected &&
      results.consoleErrors.length === 0 &&
      results.ironwoodInitialised === true &&
      results.themeI18nType === 'object' &&
      results.themeI18nAccessibilityClose === 'Close';

  } finally {
    await browser.close();
  }

  // Print report
  console.log('\n========== IRONWOOD QA REPORT — Phase 2 Batch 2A ==========');
  console.log(`URL:               ${results.url}`);
  console.log(`Timestamp:         ${results.timestamp}`);
  console.log(`Password protected: ${results.passwordProtected}`);
  console.log(`\nConsole errors (${results.consoleErrors.length}):`);
  if (results.consoleErrors.length === 0) {
    console.log('  ✅  None');
  } else {
    results.consoleErrors.forEach((e, i) => console.log(`  ❌  [${i + 1}] ${e}`));
  }
  console.log(`\nCustom element "already defined" errors (${results.customElementErrors.length}):`);
  if (results.customElementErrors.length === 0) {
    console.log('  ✅  None');
  } else {
    results.customElementErrors.forEach((e, i) => console.log(`  ❌  [${i + 1}] ${e}`));
  }
  console.log(`\nwindow.__ironwoodInitialised: ${results.ironwoodInitialised}  ${results.ironwoodInitialised === true ? '✅' : '❌'}`);
  console.log(`typeof window.themeI18n:     ${results.themeI18nType}  ${results.themeI18nType === 'object' ? '✅' : '❌'}`);
  console.log(`themeI18n.accessibility.close: "${results.themeI18nAccessibilityClose}"  ${results.themeI18nAccessibilityClose === 'Close' ? '✅' : '❌'}`);
  console.log(`\nScreenshot: ${results.screenshotSaved || 'none'}`);
  console.log(`\nOVERALL: ${results.passed ? '✅  PASS' : '❌  FAIL'}`);
  console.log('=============================================================\n');

  // Save JSON results
  const jsonPath = path.join(SCREENSHOT_DIR, 'batch-2a-results.json');
  fs.writeFileSync(jsonPath, JSON.stringify(results, null, 2));
  console.log(`Full results JSON: ${jsonPath}`);

  process.exit(results.passed ? 0 : 1);
}

run().catch((err) => {
  console.error('Fatal error running QA check:', err);
  process.exit(2);
});
