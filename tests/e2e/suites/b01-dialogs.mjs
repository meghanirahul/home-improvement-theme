import { assertNotPasswordPage } from '../lib/env.mjs';

async function testDialogLifecycle(page, helpers, { name, triggerSel, dialogHostSel, panelSel, closeMethod }) {
  const trigger = page.locator(triggerSel).first();
  if ((await trigger.count()) === 0) {
    return { status: 'skip', reason: `trigger not present (${triggerSel})` };
  }

  await trigger.scrollIntoViewIfNeeded();
  await trigger.focus();
  await trigger.click();

  const dialogHost = page.locator(dialogHostSel).first();
  const dialog = dialogHost.locator('dialog').first();
  await dialog.waitFor({ state: 'attached', timeout: 10000 });
  await page.waitForFunction(
    (sel) => {
      const h = document.querySelector(sel);
      return h && h.dataset.state === 'open';
    },
    dialogHostSel,
    { timeout: 10000 }
  );
  try {
    // Let any CSS transition finish
    await page.waitForTimeout(450);

    const vis = await helpers.visible(page, `${dialogHostSel} ${panelSel}`);
    if (!vis.ok) {
      return { status: 'fail', reason: `${name} panel NOT visible: ${vis.reasons.join('; ')} ${JSON.stringify(vis.details)}` };
    }

    // Body must not scroll behind open dialog (check overflow hidden / scroll lock)
    const scrollLocked = await page.evaluate(() => {
      const htmlOverflow = getComputedStyle(document.documentElement).overflowY;
      const bodyOverflow = getComputedStyle(document.body).overflowY;
      const bodyPos = getComputedStyle(document.body).position;
      return htmlOverflow === 'hidden' || bodyOverflow === 'hidden' || bodyPos === 'fixed';
    });
    if (!scrollLocked) {
      return { status: 'fail', reason: `${name} body scroll is NOT locked while dialog open` };
    }

    // Verify Escape or backdrop closes
    if (closeMethod === 'escape') {
      await page.keyboard.press('Escape');
    } else {
      // Click outside the panel on the dialog backdrop (top-left corner inside viewport)
      const box = await page.locator(`${dialogHostSel} ${panelSel}`).first().boundingBox();
      const clickX = box && box.x > 12 ? 6 : 6;
      const clickY = box && box.y > 12 ? 6 : (box ? Math.min(page.viewportSize().height - 6, box.y + box.height + 12) : 6);
      await page.mouse.click(clickX, clickY);
    }

    await page.waitForFunction(
      (sel) => {
        const h = document.querySelector(sel);
        return h && !h.querySelector('dialog')?.open && !h.dataset.state;
      },
      dialogHostSel,
      { timeout: 10000 }
    );

    // Focus should return to trigger (unless trigger was detached)
    const focusReturned = await trigger.evaluate((t) => Boolean(t && document.activeElement === t));
    if (!focusReturned) {
      return { status: 'fail', reason: `${name} focus did not return to trigger after ${closeMethod} close` };
    }

    return { status: 'pass', details: vis.details };
  } finally {
    // Ensure dialog never stays stuck open and blocks subsequent checks
    const stillOpen = await page.evaluate((sel) => {
      const h = document.querySelector(sel);
      return Boolean(h && (h.querySelector('dialog')?.open || h.dataset.state));
    }, dialogHostSel);
    if (stillOpen) {
      await page.keyboard.press('Escape').catch(() => {});
      await page.waitForTimeout(400);
    }
  }
}

async function testPhotoSwipeLifecycle(page, helpers, { name, triggerSel, closeMethod }) {
  const trigger = page.locator(triggerSel).first();
  if ((await trigger.count()) === 0) {
    return { status: 'skip', reason: `trigger not present (${triggerSel})` };
  }

  await trigger.scrollIntoViewIfNeeded();
  await trigger.focus();
  await trigger.click();

  const pswp = page.locator('.pswp.pswp--open').first();
  await pswp.waitFor({ state: 'visible', timeout: 10000 });
  try {
    // Let PhotoSwipe open animation settle
    await page.waitForTimeout(450);

    const activeImg = '.pswp.pswp--open .pswp__item[aria-hidden="false"] .pswp__img:not(.pswp__img--placeholder)';
    const vis = await helpers.visible(page, activeImg);
    if (!vis.ok) {
      return { status: 'fail', reason: `${name} active PhotoSwipe image NOT visible: ${vis.reasons.join('; ')} ${JSON.stringify(vis.details)}` };
    }

    const hasDialogRole = await pswp.evaluate((el) => el.getAttribute('role') === 'dialog');
    if (!hasDialogRole) {
      return { status: 'fail', reason: `${name} PhotoSwipe root missing role="dialog"` };
    }

    if (closeMethod === 'escape') {
      await page.keyboard.press('Escape');
    } else {
      // Click on the PhotoSwipe backdrop outside the centered image and toolbar
      const box = await page.locator(activeImg).first().boundingBox();
      const clickX = box && box.x > 24 ? 12 : 12;
      const clickY = box && box.y > 80 ? 72 : Math.min(page.viewportSize().height - 16, (box?.y ?? 0) + (box?.height ?? 0) - 16);
      await page.mouse.click(clickX, clickY);
    }

    await page.waitForFunction(
      () => !document.querySelector('.pswp.pswp--open'),
      null,
      { timeout: 10000 }
    );
    await page.waitForTimeout(150);

    const focusReturned = await trigger.evaluate((t) => Boolean(t && document.activeElement === t));
    if (!focusReturned) {
      return { status: 'fail', reason: `${name} focus did not return to trigger after ${closeMethod} close` };
    }

    return { status: 'pass', details: vis.details };
  } finally {
    const stillOpen = await page.evaluate(() => Boolean(document.querySelector('.pswp.pswp--open')));
    if (stillOpen) {
      await page.keyboard.press('Escape').catch(() => {});
      await page.waitForTimeout(400);
    }
  }
}

export default async function runB01({ browser, base, products, helpers }) {
  let passed = 0;
  let failed = 0;
  const failures = [];

  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  page.setDefaultTimeout(15000);

  const runCheck = async (name, fn) => {
    try {
      const res = await fn();
      if (res.status === 'pass') {
        passed += 1;
        console.log(`  PASS ${name}`);
      } else if (res.status === 'skip') {
        console.log(`  SKIP ${name}: ${res.reason}`);
      } else {
        failed += 1;
        failures.push(`${name}: ${res.reason}`);
        console.log(`  FAIL ${name}: ${res.reason}`);
      }
    } catch (err) {
      failed += 1;
      failures.push(`${name}: ${err.message}`);
      console.log(`  FAIL ${name}: ${err.message}`);
    }
  };

  try {
    // 1. Predictive search dialog (escape + backdrop)
    await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
    await assertNotPasswordPage(page, base);
    await runCheck('predictive-search (Escape)', () =>
      testDialogLifecycle(page, helpers, {
        name: 'predictive-search',
        triggerSel: '[data-predictive-search-open]',
        dialogHostSel: '#predictive-search-dialog',
        panelSel: '.predictive-search__panel-wrap',
        closeMethod: 'escape'
      })
    );
    await runCheck('predictive-search (Backdrop)', () =>
      testDialogLifecycle(page, helpers, {
        name: 'predictive-search',
        triggerSel: '[data-predictive-search-open]',
        dialogHostSel: '#predictive-search-dialog',
        panelSel: '.predictive-search__panel-wrap',
        closeMethod: 'backdrop'
      })
    );

    // 2. Quick view dialog on collection page (escape + backdrop)
    await page.goto(`${base}/collections/all`, { waitUntil: 'domcontentloaded' });
    await assertNotPasswordPage(page, base);
    await runCheck('quick-view (Escape)', () =>
      testDialogLifecycle(page, helpers, {
        name: 'quick-view',
        triggerSel: '[data-quick-view-trigger]:visible',
        dialogHostSel: '#quick-view-dialog',
        panelSel: '.quick-view-dialog__panel',
        closeMethod: 'escape'
      })
    );
    await runCheck('quick-view (Backdrop)', () =>
      testDialogLifecycle(page, helpers, {
        name: 'quick-view',
        triggerSel: '[data-quick-view-trigger]:visible',
        dialogHostSel: '#quick-view-dialog',
        panelSel: '.quick-view-dialog__panel',
        closeMethod: 'backdrop'
      })
    );

    // 3. Product image zoom dialog + pickup availability dialog (if available on PDP)
    const pdp = products.multiOption || products.all[0];
    if (pdp) {
      await page.goto(`${base}/products/${pdp.handle}`, { waitUntil: 'domcontentloaded' });
      await assertNotPasswordPage(page, base);
      await page.waitForTimeout(500);
      await runCheck('image-zoom (Escape)', () =>
        testPhotoSwipeLifecycle(page, helpers, {
          name: 'image-zoom',
          triggerSel: '[data-gallery-zoom]',
          closeMethod: 'escape'
        })
      );
      await runCheck('image-zoom (Backdrop)', () =>
        testPhotoSwipeLifecycle(page, helpers, {
          name: 'image-zoom',
          triggerSel: '[data-gallery-zoom]',
          closeMethod: 'backdrop'
        })
      );

      // Check pickup dialog on first product with pickup availability
      let testedPickup = false;
      const candidates = [pdp, ...products.all.slice(0, 8).filter((p) => p.handle !== pdp.handle)];
      for (const prod of candidates) {
        if (prod.handle !== pdp.handle) {
          await page.goto(`${base}/products/${prod.handle}`, { waitUntil: 'domcontentloaded' });
          await page.waitForTimeout(400);
        }
        const pickupTrigger = page.locator('.pickup-availability__trigger').first();
        if ((await pickupTrigger.count()) > 0) {
          testedPickup = true;
          await runCheck(`pickup-dialog:${prod.handle} (Escape)`, () =>
            testDialogLifecycle(page, helpers, {
              name: 'pickup-dialog',
              triggerSel: '.pickup-availability__trigger',
              dialogHostSel: 'ironwood-pickup-availability ironwood-dialog',
              panelSel: '.pickup-availability__panel',
              closeMethod: 'escape'
            })
          );
          await runCheck(`pickup-dialog:${prod.handle} (Backdrop)`, () =>
            testDialogLifecycle(page, helpers, {
              name: 'pickup-dialog',
              triggerSel: '.pickup-availability__trigger',
              dialogHostSel: 'ironwood-pickup-availability ironwood-dialog',
              panelSel: '.pickup-availability__panel',
              closeMethod: 'backdrop'
            })
          );
          break;
        }
      }
      if (!testedPickup) {
        console.log('  SKIP pickup-dialog: no store pickup availability rendered on sampled products');
      }
    }
  } finally {
    await context.close();
  }

  return { passed, failed, failures };
}
