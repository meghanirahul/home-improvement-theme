/**
 * foundation-e02-editor.mjs -- Theme Editor simulation E2E (BATCH-FOUNDATION E02).
 * Simulates window.Shopify.designMode = true, dispatches shopify:section:load,
 * unload, reorder, select, deselect, and shopify:block:select/deselect, and
 * replaces section HTML twice to verify zero duplicate listeners and live DOM state.
 */
export default async function run({ browser, base }) {
  let passed = 0;
  let failed = 0;
  const failures = [];
  const check = (name, ok, detail = '') => {
    if (ok) {
      passed += 1;
      console.log(`  PASS: ${name}`);
    } else {
      failed += 1;
      const msg = detail ? `${name} (${detail})` : name;
      failures.push(msg);
      console.log(`  FAIL: ${msg}`);
    }
  };

  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', (e) => pageErrors.push(e.message));

  await page.addInitScript(() => {
    window.Shopify = window.Shopify || {};
    window.Shopify.designMode = true;
  });

  const doubleReload = async (selector) => page.evaluate((sel) => {
    const el = document.querySelector(sel);
    if (!el) return null;
    const sec = el.closest('.shopify-section[id^="shopify-section-"]') || el;
    const sectionId = sec.id.replace('shopify-section-', '');
    const html = sec.innerHTML;
    for (let i = 0; i < 2; i += 1) {
      sec.dispatchEvent(new CustomEvent('shopify:section:unload', { bubbles: true, detail: { sectionId } }));
      sec.innerHTML = html;
      sec.dispatchEvent(new CustomEvent('shopify:section:load', { bubbles: true, detail: { sectionId } }));
    }
    return sectionId;
  }, selector);

  try {
    // 1) Home page: editor bridge + section lifecycle events
    await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(250);

    const bridgeReady = await page.evaluate(() => Boolean(window.__ironwoodEditorBridgeInit));
    check('E02: editor bridge initializes under designMode', bridgeReady);

    const homeRes = await page.evaluate(() => {
      const sec = document.querySelector('main .shopify-section[id^="shopify-section-"]')
        || document.querySelector('.shopify-section[id^="shopify-section-"]');
      if (!sec) return { ok: false };
      const sectionId = sec.id.replace('shopify-section-', '');
      const html = sec.innerHTML;
      let reinitCount = 0;
      document.addEventListener('theme:section:reinit', () => { reinitCount += 1; });
      for (let i = 0; i < 2; i += 1) {
        sec.dispatchEvent(new CustomEvent('shopify:section:unload', { bubbles: true, detail: { sectionId } }));
        sec.innerHTML = html;
        sec.dispatchEvent(new CustomEvent('shopify:section:load', { bubbles: true, detail: { sectionId } }));
      }
      let reordered = false;
      sec.addEventListener('ironwood:section:reorder', () => { reordered = true; });
      sec.dispatchEvent(new CustomEvent('shopify:section:reorder', { bubbles: true, detail: { sectionId } }));
      sec.dispatchEvent(new CustomEvent('shopify:section:select', { bubbles: true, detail: { sectionId } }));
      const selectedOn = sec.hasAttribute('data-section-selected');
      sec.dispatchEvent(new CustomEvent('shopify:section:deselect', { bubbles: true, detail: { sectionId } }));
      const selectedOff = !sec.hasAttribute('data-section-selected');
      return { ok: true, reinitCount, reordered, selectedOn, selectedOff };
    });
    check(
      'E02: home double HTML reload fires load/unload/reorder/select/deselect',
      homeRes.ok && homeRes.reinitCount === 2 && homeRes.reordered && homeRes.selectedOn && homeRes.selectedOff,
      JSON.stringify(homeRes)
    );

    // 2) Scrolling text (qa-27): pauses on select, resumes on deselect, single toggle after double reload
    await page.goto(`${base}/pages/contact?view=qa-27`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(250);
    await doubleReload('ironwood-scrolling-text');
    const marqueeRes = await page.evaluate(() => {
      const el = document.querySelector('ironwood-scrolling-text');
      if (!el) return { found: false };
      const sec = el.closest('[id^="shopify-section-"]');
      const secId = sec.id.replace('shopify-section-', '');
      const track = el.querySelector('[data-marquee-track]');
      const btn = el.querySelector('[data-marquee-toggle]');
      sec.dispatchEvent(new CustomEvent('shopify:section:select', { bubbles: true, detail: { sectionId: secId } }));
      const pausedOnSelect = Boolean(track?.classList.contains('scrolling-text__track--paused'));
      sec.dispatchEvent(new CustomEvent('shopify:section:deselect', { bubbles: true, detail: { sectionId: secId } }));
      const resumedOnDeselect = Boolean(track && !track.classList.contains('scrolling-text__track--paused'));
      const before = btn?.getAttribute('aria-pressed');
      btn?.click();
      const after = btn?.getAttribute('aria-pressed');
      return { found: true, pausedOnSelect, resumedOnDeselect, toggledOnce: before !== after, before, after };
    });
    check(
      'E02: scrolling-text pauses on select, resumes on deselect, single toggle after double reload',
      marqueeRes.found && marqueeRes.pausedOnSelect && marqueeRes.resumedOnDeselect && marqueeRes.toggledOnce,
      JSON.stringify(marqueeRes)
    );

    // 3) FAQ collapsible-content (qa-4): opens on block:select and restores on block:deselect
    await page.goto(`${base}/pages/contact?view=qa-4`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(250);
    const faqRes = await page.evaluate(() => {
      const details = document.querySelector('.collapsible-content details');
      if (!details) return { found: false };
      details.setAttribute('data-shopify-editor-block', JSON.stringify({ id: 'faq-probe', type: 'item' }));
      const wasOpen = details.open;
      details.dispatchEvent(new CustomEvent('shopify:block:select', { bubbles: true, detail: { blockId: 'faq-probe' } }));
      const openedOnSelect = details.open === true;
      details.dispatchEvent(new CustomEvent('shopify:block:deselect', { bubbles: true, detail: { blockId: 'faq-probe' } }));
      const restoredOnDeselect = details.open === wasOpen;
      return { found: true, openedOnSelect, restoredOnDeselect };
    });
    check(
      'E02: FAQ details opens on block:select and restores on block:deselect',
      faqRes.found && faqRes.openedOnSelect && faqRes.restoredOnDeselect,
      JSON.stringify(faqRes)
    );

    // 4) Product tabs (qa-18): activates selected tab after double reload
    await page.goto(`${base}/pages/contact?view=qa-18`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(250);
    await doubleReload('ironwood-product-tabs');
    const tabsRes = await page.evaluate(() => {
      const tabs = document.querySelector('ironwood-product-tabs');
      if (!tabs) return { found: false };
      const triggers = tabs.querySelectorAll('[data-tab-trigger]');
      if (triggers.length < 2) return { found: true, count: triggers.length };
      triggers[1].dispatchEvent(new CustomEvent('shopify:block:select', { bubbles: true, detail: { blockId: 'tab-2' } }));
      return {
        found: true,
        selected: triggers[1].getAttribute('aria-selected') === 'true',
      };
    });
    check(
      'E02: product-tabs activates selected tab on block:select after double reload',
      tabsRes.found && tabsRes.selected === true,
      JSON.stringify(tabsRes)
    );

    // 5) Slideshow + Shop the room (qa-28): slide select/pause and hotspot highlight after double reload
    await page.goto(`${base}/pages/contact?view=qa-28`, { waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(250);
    await doubleReload('ironwood-slideshow');
    const slideAndHotspotRes = await page.evaluate(() => {
      const res = { slide: null, hotspot: null };
      const show = document.querySelector('ironwood-slideshow');
      if (show) {
        const slides = show.querySelectorAll('[data-slideshow-slide]');
        if (slides.length >= 2) {
          slides[1].dispatchEvent(new CustomEvent('shopify:block:select', { bubbles: true, detail: { blockId: 'slide-2' } }));
          const dot1 = show.querySelector('[data-slideshow-dot="1"]')?.getAttribute('aria-selected');
          const paused = show._editorPaused === true;
          slides[1].dispatchEvent(new CustomEvent('shopify:block:deselect', { bubbles: true, detail: { blockId: 'slide-2' } }));
          const resumed = show._editorPaused === false;
          res.slide = { found: true, dot1, paused, resumed };
        } else {
          res.slide = { found: true, count: slides.length };
        }
      } else {
        res.slide = { found: false };
      }

      const pin = document.querySelector('.shop-the-room__pin');
      if (pin) {
        const href = pin.getAttribute('href') || '';
        const id = href.startsWith('#room-item-') ? href.replace('#room-item-', '') : 'hotspot-probe';
        pin.setAttribute('data-shopify-editor-block', JSON.stringify({ id, type: 'hotspot' }));
        pin.dispatchEvent(new CustomEvent('shopify:block:select', { bubbles: true, detail: { blockId: id } }));
        const pinSelected = pin.hasAttribute('data-block-selected');
        const item = document.getElementById(`room-item-${id}`);
        const itemSelected = item ? item.hasAttribute('data-block-selected') : true;
        pin.dispatchEvent(new CustomEvent('shopify:block:deselect', { bubbles: true, detail: { blockId: id } }));
        const cleared = !pin.hasAttribute('data-block-selected');
        res.hotspot = { found: true, pinSelected, itemSelected, cleared };
      } else {
        res.hotspot = { found: false };
      }
      return res;
    });
    check(
      'E02: slideshow selects slide, pauses on block:select, clears on deselect after double reload',
      Boolean(slideAndHotspotRes.slide?.found && slideAndHotspotRes.slide?.dot1 === 'true' && slideAndHotspotRes.slide?.paused && slideAndHotspotRes.slide?.resumed),
      JSON.stringify(slideAndHotspotRes.slide)
    );
    check(
      'E02: shop-the-room hotspot highlights pin and list item on block:select',
      Boolean(slideAndHotspotRes.hotspot?.found && slideAndHotspotRes.hotspot?.pinSelected && slideAndHotspotRes.hotspot?.itemSelected && slideAndHotspotRes.hotspot?.cleared),
      JSON.stringify(slideAndHotspotRes.hotspot)
    );

    check('E02: zero uncaught page errors during editor simulation', pageErrors.length === 0, pageErrors.join('; '));
  } finally {
    await context.close();
  }

  return { passed, failed, failures };
}
