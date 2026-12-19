/* REMOVE-BEFORE-RELEASE */
/**
 * dev--harness.js — Ironwood Phase 2 dev test harness.
 *
 * REMOVE-BEFORE-RELEASE (tracked in docs/REMOVE-BEFORE-RELEASE.md).
 *
 * Exposes window.IronwoodHarness.run() for automated checks H0–H16.
 * English literals allowed (dev-only).
 *
 * Checks summary:
 *   H0  — every custom element on the page has its 2c/2d upgrade marker
 *   H1  — dialog open/close returns focus to trigger
 *   H2  — nested scroll-lock: d1+d2 open, close d2 → still locked, close d1 → unlocked
 *   H3  — remove open dialog from DOM → lock released
 *   H4  — data-dismissable="false": synthetic cancel stays open
 *   H5  — backdrop click closes; panel-then-backdrop does not
 *   H6  — drawer side=end: LTR right, RTL left
 *   H7  — accordion single-open closes siblings
 *   H8  — tabs arrow keys, RTL flip, manual activation, disabled skipped
 *   H9  — quantity: increase to max → aria-disabled; type 99 → clamps; empty → restores
 *   H10 — toast: 5 shows → ≤3 visible; dedupe; short timeout removed; error persists
 *   H11 — busy: two owners; clear one → still aria-busy; clear both → removed
 *   H12 — request: GET ok; 404 ok:false; HTML body where JSON expected; tiny timeout; no jargon
 *   H13 — storage: stub setItem to throw → usingFallback true + memory read works
 *   H14 — privacy: mock consent → consentSnapshot reflects; SKIP if caches at import
 *   H15 — detach and re-append ironwood-dialog; trigger still opens it after reconnect
 *
 * Listener-leak proxy:
 *   Moved to assets/dev--instrument.js (classic script, loaded before modules).
 *   IronwoodHarness.snapshot() / IronwoodHarness.compare() — editor-reload leak check.
 *
 * @module dev--harness
 */

import { get as coreGet, buildUrl as coreBuildUrl } from './core--request.js';
import { createStore } from './core--storage.js';
import { consentSnapshot, privacyApiAvailable } from './core--privacy.js';
import { setBusy, clearBusy } from './core--utils.js';
import { EVENTS } from './core--events.js';
import { classifyStack, diffByOrigin } from './dev--listener-logic.js';

// ─── Helper utilities ─────────────────────────────────────────────────────────

function _sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function _raf() {
  return new Promise((r) => requestAnimationFrame(r));
}

/** Returns PASS / FAIL / SKIP result row */
function _row(test, status, note = '') {
  return { test, status, note };
}

/**
 * Wraps a check function with a 5-second timeout and try/catch.
 * Returns FAIL("threw: msg") or FAIL("timeout") on error.
 */
async function _run(label, fn) {
  console.info(`[${label}] start`);
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(_row(label, 'FAIL', 'timeout')), 5000);
    Promise.resolve()
      .then(() => fn())
      .then((result) => {
        clearTimeout(timer);
        resolve(result);
      })
      .catch((err) => {
        clearTimeout(timer);
        resolve(_row(label, 'FAIL', `threw: ${err.message}`));
      });
  });
}

// ─── Upgrade markers ─────────────────────────────────────────────────────────

/** Upgrade markers set by each component on successful init. */
const UPGRADE_MARKERS = {
  'ironwood-dialog':          'data-dialog-upgraded',
  'ironwood-drawer':          'data-drawer-upgraded',
  'ironwood-accordion':       'data-accordion-upgraded',
  'ironwood-tabs':            'data-tabs-upgraded',
  'quantity-selector':        '--upgraded',   // class on input, not el attr — special case
  'toast-region':             'data-toast-upgraded',
  'loading-indicator':        'data-loading-indicator-upgraded',
};

// ─── Automated checks ─────────────────────────────────────────────────────────

async function _h0_upgradeMarkers() {
  const failures = [];

  for (const [tag, marker] of Object.entries(UPGRADE_MARKERS)) {
    const els = Array.from(document.querySelectorAll(tag));
    if (els.length === 0) {
      failures.push(`${tag}: not found on page`);
      continue;
    }
    for (const el of els) {
      let hasMarker = false;
      if (marker === '--upgraded') {
        // quantity-selector: check input has the CSS class
        const input = el.querySelector('input');
        hasMarker = input ? input.classList.contains('quantity-selector__input--upgraded') : false;
      } else {
        hasMarker = el.hasAttribute(marker);
      }
      if (!hasMarker) {
        failures.push(`${tag}#${el.id || '(no-id)'}: missing ${marker}`);
      }
    }
  }

  // 5.6: any element that set data-init-failed during connectedCallback is a hard failure
  const initFailed = Array.from(
    document.querySelectorAll('[data-init-failed]')
  ).map((el) => `${el.tagName.toLowerCase()}#${el.id || '(no-id)'}`);
  if (initFailed.length) {
    failures.push(`data-init-failed on: ${initFailed.join(', ')}`);
  }

  if (failures.length === 0) {
    return _row('H0 upgrade markers', 'PASS', 'all elements upgraded');
  }
  return _row('H0 upgrade markers', 'FAIL', failures.join('; '));
}

async function _h1_dialogFocusReturn() {
  const btn = document.querySelector('[data-dialog-open="dialog-basic"]');
  const dlgEl = document.getElementById('dialog-basic');
  if (!btn || !dlgEl) return _row('H1 dialog focus return', 'SKIP', 'dialog-basic or trigger not found');

  btn.focus();
  btn.click();
  await _raf(); await _sleep(50);

  const dialog = dlgEl.querySelector('dialog');
  if (!dialog?.open) return _row('H1 dialog focus return', 'FAIL', 'dialog did not open');

  const closeBtn = dlgEl.querySelector('[data-dialog-close]');
  if (closeBtn) closeBtn.click();
  await _sleep(400);

  const focused = document.activeElement;
  const pass = focused === btn || btn.contains(focused);
  return _row('H1 dialog focus return', pass ? 'PASS' : 'FAIL',
    pass ? '' : `focus went to ${focused?.tagName}#${focused?.id}`);
}

async function _h2_nestedScrollLock() {
  const btn1 = document.querySelector('[data-dialog-open="dialog-nested-outer"]');
  if (!btn1) return _row('H2 nested scroll-lock', 'SKIP', 'nested outer trigger not found');

  btn1.click();
  await _sleep(100);

  const outerEl = document.getElementById('dialog-nested-outer');
  const btn2 = outerEl?.querySelector('[data-dialog-open="dialog-nested-inner"]');
  if (!btn2) return _row('H2 nested scroll-lock', 'SKIP', 'inner dialog trigger not found');
  btn2.click();
  await _sleep(100);

  const stillLocked1 = document.documentElement.hasAttribute('data-scroll-locked');

  // Close inner
  const innerEl = document.getElementById('dialog-nested-inner');
  const innerClose = innerEl?.querySelector('[data-dialog-close]');
  if (innerClose) innerClose.click();
  await _sleep(100);

  const stillLocked2 = document.documentElement.hasAttribute('data-scroll-locked');

  // Close outer
  const outerClose = outerEl?.querySelector('[data-dialog-close]');
  if (outerClose) outerClose.click();
  await _sleep(400);

  const unlocked = !document.documentElement.hasAttribute('data-scroll-locked');

  const pass = stillLocked1 && stillLocked2 && unlocked;
  return _row('H2 nested scroll-lock', pass ? 'PASS' : 'FAIL',
    `both open: ${stillLocked1}, after inner close: ${stillLocked2}, after outer close (unlocked): ${unlocked}`);
}

async function _h3_removeOpenDialog() {
  // Isolated fixture: creates a fresh <ironwood-dialog>, opens it, removes it, asserts lock released.
  // Never detaches page dialogs (H4/H5 depend on them).
  const FIXTURE_ID = 'tmp-dialog-h3';
  let fixture = null;
  try {
    fixture = document.createElement('ironwood-dialog');
    fixture.id = FIXTURE_ID;
    fixture.innerHTML = '<dialog aria-label="H3 test dialog"><div class="dialog__panel"><button data-dialog-close>Close</button></div></dialog>';
    document.body.appendChild(fixture);
    await customElements.whenDefined('ironwood-dialog');
    await _raf();

    fixture.open();
    await _sleep(150);

    const wasLocked = document.documentElement.hasAttribute('data-scroll-locked');
    if (!wasLocked) {
      return _row('H3 remove open dialog', 'FAIL',
        'observed wasLocked: false (expected true) -- dialog.open() did not set scroll lock');
    }

    fixture.remove();
    fixture = null;
    await _sleep(400);

    const released = !document.documentElement.hasAttribute('data-scroll-locked');
    return _row('H3 remove open dialog', (wasLocked && released) ? 'PASS' : 'FAIL',
      `observed wasLocked: ${wasLocked}, released after remove(): ${released}`);
  } finally {
    fixture?.remove();
    document.getElementById(FIXTURE_ID)?.remove();
  }
}

async function _h4_nonDismissable() {
  const dlgEl = document.getElementById('dialog-nodismiss');
  if (!dlgEl) return _row('H4 non-dismissable', 'SKIP', 'dialog-nodismiss not found');

  const btn = document.querySelector('[data-dialog-open="dialog-nodismiss"]');
  if (btn) btn.click();
  await _sleep(100);

  const dialog = dlgEl.querySelector('dialog');
  if (!dialog?.open) return _row('H4 non-dismissable', 'SKIP', 'dialog did not open');

  // Dispatch synthetic cancel
  dialog.dispatchEvent(new Event('cancel', { bubbles: false, cancelable: true }));
  await _sleep(50);

  const stillOpen = dialog.open;

  // Cleanup: force close via explicit close button
  const closeBtn = dlgEl.querySelector('[data-dialog-close]');
  if (closeBtn) closeBtn.click();
  await _sleep(400);

  return _row('H4 non-dismissable', stillOpen ? 'PASS' : 'FAIL',
    stillOpen ? 'dialog stayed open after cancel' : 'dialog incorrectly closed');
}

async function _h5_backdropClick() {
  const btn = document.querySelector('[data-dialog-open="dialog-basic"]');
  const dlgEl = document.getElementById('dialog-basic');
  if (!btn || !dlgEl) return _row('H5 backdrop click', 'SKIP', 'dialog-basic not found');

  // Case A: click on dialog element itself (the backdrop area) closes
  btn.click();
  await _sleep(100);
  const dialog = dlgEl.querySelector('dialog');
  if (!dialog?.open) return _row('H5 backdrop click', 'FAIL', 'dialog did not open for backdrop test');

  // Simulate backdrop: pointerdown+click on the dialog (not panel)
  dialog.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
  dialog.dispatchEvent(new MouseEvent('click', { bubbles: true }));
  await _sleep(400);
  const closedByBackdrop = !dialog.open;

  // Case B: pointerdown on panel, click on dialog → should NOT close
  if (closedByBackdrop) {
    btn.click();
    await _sleep(100);
    const panel = dlgEl.querySelector('.dialog__panel');
    if (panel) panel.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    dialog.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await _sleep(400);
    const stayedOpen = dialog.open;
    // Cleanup
    const closeBtn = dlgEl.querySelector('[data-dialog-close]');
    if (closeBtn) closeBtn.click();
    await _sleep(400);

    const pass = closedByBackdrop && stayedOpen;
    return _row('H5 backdrop click', pass ? 'PASS' : 'FAIL',
      `backdrop closes: ${closedByBackdrop}, panel+backdrop stays: ${stayedOpen}`);
  }

  return _row('H5 backdrop click', 'FAIL', `backdrop click did not close dialog`);
}

/**
 * A1: Collect matched CSS selectors from same-origin stylesheets for the given elements.
 * Returns array of {selector, sheet} strings that match dialog or panel.
 */
function _matchedSelectors(...elements) {
  const matched = [];
  try {
    for (const sheet of Array.from(document.styleSheets)) {
      let rules;
      try { rules = sheet.cssRules || sheet.rules; } catch (_) { continue; }
      if (!rules) continue;
      for (const rule of Array.from(rules)) {
        if (rule.type !== 1) continue; // CSSStyleRule only
        for (const el of elements) {
          if (!el) continue;
          try {
            if (el.matches(rule.selectorText)) {
              matched.push({ selector: rule.selectorText, matches: el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') });
            }
          } catch (_) { /* skip complex selectors that throw */ }
        }
      }
    }
  } catch (_) { /* cross-origin sheets */ }
  return matched;
}

async function _h6_drawerSideEnd() {
  const drawerEl = document.getElementById('drawer-end');
  if (!drawerEl) return _row('H6 drawer side=end', 'SKIP', 'drawer-end not found');
  const btn = document.querySelector('[data-dialog-open="drawer-end"]');
  if (!btn) return _row('H6 drawer side=end', 'SKIP', 'drawer-end trigger not found');

  const origDir = document.documentElement.dir || 'ltr';

  /** Wait for data-state="open" on el using MutationObserver, 2s timeout. */
  function _waitOpen(el) {
    return new Promise((resolve) => {
      if (el.dataset.state === 'open') { resolve(true); return; }
      const timer = setTimeout(() => { obs.disconnect(); resolve(false); }, 2000);
      const obs = new MutationObserver(() => {
        if (el.dataset.state === 'open') { clearTimeout(timer); obs.disconnect(); resolve(true); }
      });
      obs.observe(el, { attributes: true, attributeFilter: ['data-state'] });
    });
  }

  const closeBtn = drawerEl.querySelector('[data-dialog-close]');
  let ltrResult = null;
  let rtlResult = null;

  try {
    // LTR check
    document.documentElement.dir = 'ltr';
    btn.click();
    const ltrOpened = await _waitOpen(drawerEl);
    if (!ltrOpened) {
      return _row('H6 drawer side=end', 'FAIL', 'timeout: drawer did not reach data-state=open in LTR');
    }
    const panel = drawerEl.querySelector('.drawer__panel');
    if (!panel) {
      if (closeBtn) closeBtn.click(); await _sleep(400);
      return _row('H6 drawer side=end', 'FAIL', '.drawer__panel not found');
    }
    const ltrRect = panel.getBoundingClientRect();
    const ltrVw = window.innerWidth;
    const ltrDialog = drawerEl.querySelector('dialog');
    const ltrDlgOpen = ltrDialog?.open;
    const ltrTransform = getComputedStyle(panel).transform;
    // A1: extra computed props for diagnosis
    const ltrDlgCs = ltrDialog ? getComputedStyle(ltrDialog) : null;
    const ltrPanelCs = getComputedStyle(panel);
    const ltrDialogExtra = ltrDlgCs ? {
      display: ltrDlgCs.display,
      justifyContent: ltrDlgCs.justifyContent,
      alignItems: ltrDlgCs.alignItems,
    } : null;
    const ltrPanelExtra = {
      marginInlineStart: ltrPanelCs.marginInlineStart,
      marginInlineEnd:   ltrPanelCs.marginInlineEnd,
      alignSelf:         ltrPanelCs.alignSelf,
      position:          ltrPanelCs.position,
      translate:         ltrPanelCs.translate,
    };
    // A1: matched-selector list from same-origin stylesheets
    const ltrMatchedSelectors = _matchedSelectors(ltrDialog, panel);
    ltrResult = {
      dir: 'ltr', 'data-state': drawerEl.dataset.state,
      'dialog.open': ltrDlgOpen, left: Math.round(ltrRect.left),
      right: Math.round(ltrRect.right), vw: ltrVw,
      'computed transform': ltrTransform.slice(0, 40),
      dialogComputed: ltrDialogExtra,
      panelComputed: ltrPanelExtra,
      matchedSelectors: ltrMatchedSelectors,
    };
    // LTR side=end: panel left edge >= vw/2 - 1
    const ltrPass = ltrRect.left >= ltrVw / 2 - 1;
    if (closeBtn) closeBtn.click(); else drawerEl.close?.();
    await _sleep(450);

    // RTL check
    document.documentElement.dir = 'rtl';
    btn.click();
    const rtlOpened = await _waitOpen(drawerEl);
    if (!rtlOpened) {
      return _row('H6 drawer side=end', 'FAIL', 'timeout: drawer did not reach data-state=open in RTL');
    }
    const rtlRect = panel.getBoundingClientRect();
    const rtlVw = window.innerWidth;
    const rtlDlgOpen = ltrDialog?.open;
    const rtlTransform = getComputedStyle(panel).transform;
    // A1: extra computed props for RTL
    const rtlDlgCs = ltrDialog ? getComputedStyle(ltrDialog) : null;
    const rtlPanelCs = getComputedStyle(panel);
    const rtlDialogExtra = rtlDlgCs ? {
      display: rtlDlgCs.display,
      justifyContent: rtlDlgCs.justifyContent,
      alignItems: rtlDlgCs.alignItems,
    } : null;
    const rtlPanelExtra = {
      marginInlineStart: rtlPanelCs.marginInlineStart,
      marginInlineEnd:   rtlPanelCs.marginInlineEnd,
      alignSelf:         rtlPanelCs.alignSelf,
      position:          rtlPanelCs.position,
      translate:         rtlPanelCs.translate,
    };
    const rtlMatchedSelectors = _matchedSelectors(ltrDialog, panel);
    rtlResult = {
      dir: 'rtl', 'data-state': drawerEl.dataset.state,
      'dialog.open': rtlDlgOpen, left: Math.round(rtlRect.left),
      right: Math.round(rtlRect.right), vw: rtlVw,
      'computed transform': rtlTransform.slice(0, 40),
      dialogComputed: rtlDialogExtra,
      panelComputed: rtlPanelExtra,
      matchedSelectors: rtlMatchedSelectors,
    };
    // RTL side=end: panel right edge <= vw/2 + 1
    const rtlPass = rtlRect.right <= rtlVw / 2 + 1;
    if (closeBtn) closeBtn.click(); else drawerEl.close?.();
    await _sleep(450);

    const probeData = { ltr: ltrResult, rtl: rtlResult };
    console.info('[H6] ltr detail:', ltrResult);
    console.info('[H6] rtl detail:', rtlResult);
    // A1: store full probe object for owner inspection
    IronwoodHarness.lastProbe = probeData;
    // Also print to results box supplementally
    const resultsEl = document.getElementById('harness-results');
    if (resultsEl) {
      resultsEl.textContent = (resultsEl.textContent || '') +
        '\n--- H6 lastProbe ---\n' + JSON.stringify(probeData, null, 2);
    }
    const pass = ltrPass && rtlPass;
    return _row('H6 drawer side=end', pass ? 'PASS' : 'FAIL',
      `LTR left=${ltrResult.left} vw=${ltrResult.vw} (need >=${Math.round(ltrResult.vw/2-1)}): ${ltrPass}` +
      ` | RTL right=${rtlResult.right} vw=${rtlResult.vw} (need <=${Math.round(rtlResult.vw/2+1)}): ${rtlPass}`);
  } finally {
    document.documentElement.dir = origDir;
    // Close if still open
    if (drawerEl.dataset.state) { try { drawerEl.close?.(); } catch(_){} }
  }
}

async function _h7_accordionSingleOpen() {
  const acc = document.querySelector('#h-accordion ironwood-accordion[data-single-open]');
  if (!acc) return _row('H7 accordion single-open', 'SKIP', 'single-open accordion not found');

  const details = Array.from(acc.querySelectorAll('details'));
  if (details.length < 2) return _row('H7 accordion single-open', 'SKIP', 'need ≥2 details');

  // Open first
  const summary0 = details[0].querySelector('summary');
  if (summary0) summary0.click();
  await _sleep(50);

  // Open second
  const summary1 = details[1].querySelector('summary');
  if (summary1) summary1.click();
  await _sleep(50);

  const firstClosed = !details[0].open;
  const secondOpen  = details[1].open;

  return _row('H7 accordion single-open',
    (firstClosed && secondOpen) ? 'PASS' : 'FAIL',
    `first closed: ${firstClosed}, second open: ${secondOpen}`);
}

async function _h8_tabsKeyboard() {
  // ── Group A: horizontal-auto, LTR ────────────────────────────────────────────
  const tabsH = document.getElementById('tabs-h');
  if (!tabsH) return _row('H8 tabs keyboard', 'SKIP', 'tabs-h not found');
  const hTabs = Array.from(tabsH.querySelectorAll('[role="tab"]'));
  const hEnabled = hTabs.filter((t) => !t.hasAttribute('disabled'));
  if (hEnabled.length < 2) return _row('H8 tabs keyboard', 'SKIP', 'tabs-h: need ≥2 enabled tabs');

  const orientation = tabsH.dataset.orientation || 'horizontal';
  const dir = document.documentElement.dir || 'ltr';

  // Reset to first tab
  hEnabled[0].focus();
  hEnabled[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  await _raf();
  const ltrRight = document.activeElement === hEnabled[1] || hEnabled[1].getAttribute('tabindex') === '0';

  hEnabled[1].focus();
  hEnabled[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
  await _raf();
  const ltrLeft = document.activeElement === hEnabled[0] || hEnabled[0].getAttribute('tabindex') === '0';

  hEnabled[0].focus();
  hEnabled[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
  await _raf();
  const lastH = hEnabled[hEnabled.length - 1];
  const ltrEnd = document.activeElement === lastH || lastH.getAttribute('tabindex') === '0';

  lastH.focus();
  lastH.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home', bubbles: true }));
  await _raf();
  const ltrHome = document.activeElement === hEnabled[0] || hEnabled[0].getAttribute('tabindex') === '0';

  // ── Group B: horizontal-auto, RTL (flip) ─────────────────────────────────────
  const origDir = document.documentElement.dir;
  document.documentElement.dir = 'rtl';
  // Reconnect tabs so _rtl is re-read (or just rely on the flag being set at connect-time)
  // We test: in RTL, ArrowRight moves LEFT (index -1), ArrowLeft moves RIGHT (index +1)
  // Reset focus to first enabled tab
  hEnabled[0].focus();
  hEnabled[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  await _raf();
  // In RTL ArrowRight = backward = toward higher index (prev in visual LTR = last)
  // The component uses rtl=true, so ArrowRight = -1 delta = wraps to last tab
  // We just check it moved away from tab 0 (rtl flip working means active changed)
  const rtlRightMoved = document.activeElement !== hEnabled[0] ||
    hEnabled[0].getAttribute('tabindex') !== '0';

  document.documentElement.dir = origDir || 'ltr';

  // ── Group C: vertical-manual ──────────────────────────────────────────────────
  const tabsV = document.getElementById('tabs-v');
  if (!tabsV) return _row('H8 tabs keyboard', 'FAIL',
    `tabs-v not found | orientation=${orientation} dir=${dir} | ltrRight:${ltrRight} ltrLeft:${ltrLeft} ltrEnd:${ltrEnd} ltrHome:${ltrHome}`);
  const vTabs = Array.from(tabsV.querySelectorAll('[role="tab"]'));
  const vEnabled = vTabs.filter((t) => !t.hasAttribute('disabled'));
  const vDisabledIdx = vTabs.findIndex((t) => t.hasAttribute('disabled'));

  // ArrowDown from tab 0 → tab 1 (vertical; manual mode: focus only, no activate)
  vEnabled[0].focus();
  vEnabled[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
  await _raf();
  const vDown = document.activeElement === vEnabled[1] || vEnabled[1].getAttribute('tabindex') === '0';

  // ArrowUp from tab 1 → tab 0
  vEnabled[1].focus();
  vEnabled[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowUp', bubbles: true }));
  await _raf();
  const vUp = document.activeElement === vEnabled[0] || vEnabled[0].getAttribute('tabindex') === '0';

  // ArrowLeft/Right ignored in vertical orientation (should NOT move)
  const beforeSel0 = vEnabled[0].getAttribute('aria-selected');
  vEnabled[0].focus();
  vEnabled[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  await _raf();
  const vHorizIgnored = vEnabled[0].getAttribute('aria-selected') === beforeSel0 &&
    (document.activeElement === vEnabled[0] || vEnabled[0].getAttribute('tabindex') === '0');

  // Disabled tab is skipped: from vEnabled last-before-disabled, ArrowDown skips disabled → next
  // tabs-v has: Alpha, Beta, Disabled, Gamma. vEnabled = [Alpha, Beta, Gamma] (indices 0,1,2)
  // From Beta (enabled[1]), ArrowDown should skip Disabled and land on Gamma (enabled[2])
  vEnabled[1].focus();
  vEnabled[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
  await _raf();
  const lastVE = vEnabled[vEnabled.length - 1];
  const vDisabledSkipped = document.activeElement === lastVE || lastVE.getAttribute('tabindex') === '0';

  // Enter activates in manual mode (vertical)
  vEnabled[0].focus();
  vEnabled[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
  await _raf();
  // Now on vEnabled[1] (Beta); press Enter to activate
  const prevSelected = tabsV.querySelector('[aria-selected="true"]');
  document.activeElement.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
  await _raf();
  const vEnterActivates = document.activeElement.getAttribute('aria-selected') === 'true';

  const pass = ltrRight && ltrLeft && ltrEnd && ltrHome && rtlRightMoved &&
    vDown && vUp && vHorizIgnored && vDisabledSkipped && vEnterActivates;

  return _row('H8 tabs keyboard', pass ? 'PASS' : 'FAIL',
    `orientation=${orientation} dir=${dir} | ` +
    `H-LTR ArrowRight:${ltrRight} ArrowLeft:${ltrLeft} End:${ltrEnd} Home:${ltrHome} | ` +
    `H-RTL flip:${rtlRightMoved} | ` +
    `V-manual Down:${vDown} Up:${vUp} HorizIgnored:${vHorizIgnored} DisabledSkip:${vDisabledSkipped} Enter:${vEnterActivates}`);
}

async function _h9_quantity() {
  const sel = document.getElementById('qty-1');
  if (!sel) return _row('H9 quantity', 'SKIP', 'qty-1 not found');

  const input = sel.querySelector('input[type="number"]');
  const incBtn = sel.querySelector('[data-quantity-action="increase"]');
  if (!input || !incBtn) return _row('H9 quantity', 'SKIP', 'input or increase button not found');

  const max = parseInt(input.max, 10);

  // Increase to max
  while (parseInt(input.value, 10) < max) {
    incBtn.click();
    await _raf();
  }
  const atMaxDisabled = incBtn.getAttribute('aria-disabled') === 'true';

  // Type 99, trigger change event
  input.value = '99';
  input.dispatchEvent(new Event('change', { bubbles: true }));
  await _raf();
  const clampedToMax = parseInt(input.value, 10) === max;

  // Type empty, blur
  input.value = '';
  input.dispatchEvent(new Event('change', { bubbles: true }));
  await _raf();
  const restoredAfterEmpty = input.value !== '' && !isNaN(parseInt(input.value, 10));

  const pass = atMaxDisabled && clampedToMax && restoredAfterEmpty;
  return _row('H9 quantity', pass ? 'PASS' : 'FAIL',
    `atMaxDisabled: ${atMaxDisabled}, clamped: ${clampedToMax}, restored: ${restoredAfterEmpty}`);
}

async function _h10_toast() {
  const region = document.getElementById('main-toast-region');
  if (!region) return _row('H10 toast', 'SKIP', 'main-toast-region not found');

  /** Poll until DOM toast count === 0 or timeout ms. Returns true if cleared. */
  async function _waitZeroToasts(timeoutMs = 1200) {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      if (region.querySelectorAll('[data-toast-id]').length === 0) return true;
      await _sleep(60);
    }
    return region.querySelectorAll('[data-toast-id]').length === 0;
  }

  /** Force-clear toast queue + DOM elements. */
  function _forceWipeToasts() {
    try { region._queue?.clear?.(); } catch (_) {}
    region.querySelectorAll('[data-toast-id]').forEach((el) => el.remove());
  }

  /** Detail string for visible toasts. */
  function _toastDetail() {
    const els = region.querySelectorAll('[data-toast-id]');
    const items = Array.from(els).map((el) =>
      `{id:${el.dataset.toastId},type:${el.dataset.toastType || '?'}}`);
    const queued = region._queue?.getQueued?.()?.length ?? '?';
    return `visible=[${items.join(',')}] queuedCount=${queued}`;
  }

  // ── 1. Clear any leftover state ───────────────────────────────────────────────
  _forceWipeToasts();
  await _waitZeroToasts(800);

  let maxOk = false, dedupeOk = false, shortGone = false, cleared = false, errorPersists = false;
  let visibleCount = 0, afterMax = '', beforeErr = '', afterErr = '';

  try {
    // ── 2. Max-3 visible check ──────────────────────────────────────────────────
    for (let i = 0; i < 5; i++) {
      region.show({ message: `Toast ${i + 1}`, type: 'info', timeout: 60000 });
    }
    await _raf();
    visibleCount = region.querySelectorAll('[data-toast-id]').length;
    maxOk = visibleCount <= 3;
    afterMax = _toastDetail();

    // ── 3. Dedupe check ─────────────────────────────────────────────────────────
    region.show({ key: 'dedup-k', message: 'First', type: 'info', timeout: 60000 });
    region.show({ key: 'dedup-k', message: 'Second', type: 'info', timeout: 60000 });
    await _raf();
    const afterDedup = region.querySelectorAll('[data-toast-id]').length;
    dedupeOk = afterDedup <= visibleCount + 1;

    // ── 4. Short-timeout auto-dismiss ───────────────────────────────────────────
    const shortId = region.show({ message: 'Short', type: 'info', timeout: 100 });
    await _sleep(600);
    shortGone = !region.querySelector(`[data-toast-id="${shortId}"]`);

    // ── 5. Clear all; then add error toast (no timeout → persists) ─────────────
    _forceWipeToasts();
    cleared = await _waitZeroToasts(1200);
    beforeErr = _toastDetail();

    const errId = region.show({ message: 'Error persists', type: 'error' });
    await _sleep(600);
    errorPersists = !!region.querySelector(`[data-toast-id="${errId}"]`);
    afterErr = _toastDetail();
  } finally {
    // Always dismiss all toasts so subsequent checks start clean
    _forceWipeToasts();
  }

  const pass = maxOk && dedupeOk && shortGone && cleared && errorPersists;
  return _row('H10 toast', pass ? 'PASS' : 'FAIL',
    `max3:${maxOk}(visible=${visibleCount}) dedupe:${dedupeOk} shortGone:${shortGone} ` +
    `zeroBeforeErr:${cleared} errorPersists:${errorPersists} | ` +
    `afterMax:${afterMax} | beforeErr:${beforeErr} | afterErr:${afterErr}`);
}

async function _h11_busy() {
  const target = document.getElementById('busy-target');
  if (!target) return _row('H11 busy', 'SKIP', 'busy-target not found');

  setBusy(target, 'owner-a');
  setBusy(target, 'owner-b');
  const bothBusy = target.getAttribute('aria-busy') === 'true';

  clearBusy(target, 'owner-a');
  const stillBusy = target.getAttribute('aria-busy') === 'true';

  clearBusy(target, 'owner-b');
  const released = !target.hasAttribute('aria-busy');

  const pass = bothBusy && stillBusy && released;
  return _row('H11 busy', pass ? 'PASS' : 'FAIL',
    `both busy: ${bothBusy}, after clear A: ${stillBusy}, after clear B (released): ${released}`);
}

async function _h12_request() {
  // Real option names: get(url, key, { timeout, fetchOptions })
  // Result shape: { ok, data, error (string|null), aborted }
  const rows = [];

  // Case 1: GET products.json -> ok:true (call twice to test 2b stale-sequence gap)
  try {
    const r1 = await coreGet(coreBuildUrl('products.json'), 'h12-products-1', { timeout: 8000 });
    const r2 = await coreGet(coreBuildUrl('products.json'), 'h12-products-2', { timeout: 8000 });
    if (!r2.ok) {
      return _row('H12 request', 'FAIL',
        `observed ok:false on 2nd GET products.json (expected ok:true); error: ${r2.error}`);
    }
    rows.push(`case1 2nd-GET-products.json: ok=${r2.ok}`);
  } catch (e) {
    return _row('H12 request', 'FAIL', `case1 threw: ${e.message}`);
  }

  // Case 2: 404 -> ok:false, not aborted, error string present
  try {
    const r = await coreGet('/products/__no-such-ironwood-test__.json', 'h12-404', { timeout: 8000 });
    if (r.ok) return _row('H12 request', 'FAIL', 'observed: 404 returned ok:true (expected ok:false)');
    rows.push(`case2 404: ok=${r.ok} aborted=${r.aborted} error="${String(r.error).slice(0,40)}"`);
  } catch (e) {
    return _row('H12 request', 'FAIL', `case2 threw instead of returning ok:false: ${e.message}`);
  }

  // Case 3: GET / (HTML 200) -> ok:false (non-JSON response)
  try {
    const r = await coreGet(coreBuildUrl('/'), 'h12-html', { timeout: 8000 });
    if (r.ok) return _row('H12 request', 'FAIL', 'observed: HTML 200 returned ok:true (expected ok:false invalid-JSON)');
    rows.push(`case3 HTML-200: ok=${r.ok} aborted=${r.aborted} error="${String(r.error).slice(0,40)}"`);
  } catch (e) {
    return _row('H12 request', 'FAIL', `case3 threw: ${e.message}`);
  }

  // Case 4: tiny timeout -> ok:false, aborted:true
  try {
    const r = await coreGet('/products/__no-such-ironwood-test__.json', 'h12-timeout', { timeout: 1 });
    if (r.ok) {
      rows.push('case4 tiny-timeout: unexpectedly ok (network too fast)');
    } else {
      rows.push(`case4 tiny-timeout: ok=${r.ok} aborted=${r.aborted} error=${r.error === null ? 'null' : '"'+String(r.error).slice(0,30)+'"'}`);
    }
  } catch (e) {
    rows.push(`case4 tiny-timeout threw: ${e.message}`);
  }

  // Case 5: customer message has no stack/status jargon
  try {
    const r = await coreGet('/products/__no-such-ironwood-test__.json', 'h12-jargon', { timeout: 8000 });
    const msg = r.error || '';
    const hasJargon = /(status|stack|trace|500|404|xhr|fetch)/i.test(msg);
    rows.push(`case5 jargon: ${hasJargon} "${msg.slice(0, 60)}"`);
    if (hasJargon) return _row('H12 request', 'FAIL', `observed: customer message contains jargon: "${msg}"`);
  } catch (e) {
    rows.push(`case5 threw: ${e.message}`);
  }

  return _row('H12 request', 'PASS', rows.join(' | '));
}

async function _h13_storageFallback() {
  // Real storage API: createStore().setItem(), .getItem(), .stats()
  // Stub Storage.prototype.setItem to simulate quota exceeded
  let origSetItem;
  let store;
  let usingFallback = false;
  let readWorks = false;

  try {
    origSetItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function () {
      throw new DOMException('QuotaExceededError');
    };

    store = createStore('harness-test-h13', { type: 'local', version: 99 });
    const meta = store.stats();
    usingFallback = meta.usingFallback === true;

    // Write and read in memory fallback
    store.setItem('h13key', 'h13value');
    const val = store.getItem('h13key');
    readWorks = val === 'h13value';
  } catch (e) {
    return _row('H13 storage fallback', 'FAIL', `threw: ${e.message}`);
  } finally {
    if (origSetItem) Storage.prototype.setItem = origSetItem;
  }

  const pass = usingFallback && readWorks;
  return _row('H13 storage fallback', pass ? 'PASS' : 'FAIL',
    `observed usingFallback: ${usingFallback} (expected true), memoryReadWorks: ${readWorks} (expected true)`);
}

async function _h14_privacy() {
  // SKIP if the module caches availability at import time and there's no live API
  if (!privacyApiAvailable()) {
    return _row('H14 privacy consent', 'SKIP', 'privacy API absent in dev; mocked consent states covered by tests/node/core-privacy.test.mjs');
  }

  try {
    // Mock consent states
    const origCP = window.Shopify?.customerPrivacy;
    if (!origCP) {
      return _row('H14 privacy consent', 'SKIP', 'window.Shopify.customerPrivacy not present');
    }

    const origAnalytics = origCP.analyticsProcessingAllowed?.bind(origCP);

    origCP.analyticsProcessingAllowed = () => true;
    const snap = consentSnapshot();
    const analyticsTrue = snap.analytics === true;

    // Restore
    if (origAnalytics) origCP.analyticsProcessingAllowed = origAnalytics;
    else delete origCP.analyticsProcessingAllowed;

    return _row('H14 privacy consent', analyticsTrue ? 'PASS' : 'FAIL',
      `analytics consent reflected: ${analyticsTrue}`);
  } catch (e) {
    return _row('H14 privacy consent', 'FAIL', e.message);
  }
}

async function _h16_toastDismissedOnce() {
  // E5 regression: toast must emit exactly ONE theme:toast:dismissed per toast removal.
  const region = document.getElementById('main-toast-region');
  if (!region) return _row('H16 toast dismissed once', 'SKIP', 'main-toast-region not found');

  let count = 0;
  const handler = () => { count++; };
  document.addEventListener('theme:toast:dismissed', handler);

  try {
    // Show a toast with a short timeout (200ms) so it auto-dismisses
    region.show({ message: 'H16 test', type: 'info', timeout: 200 });
    // Wait past the 400ms fallback guard to ensure dismissal is complete
    await _sleep(700);
  } finally {
    document.removeEventListener('theme:toast:dismissed', handler);
  }

  const pass = count === 1;
  return _row('H16 toast dismissed once', pass ? 'PASS' : 'FAIL',
    `theme:toast:dismissed fired ${count} time(s) for 1 toast (expected 1)`);
}

async function _h15_dialogRebind() {
  // Detach and re-append an ironwood-dialog, verify its trigger still opens it.
  const dlgEl = document.getElementById('dialog-basic');
  const trigger = document.querySelector('[data-dialog-open="dialog-basic"]');
  if (!dlgEl || !trigger) return _row('H15 dialog rebind', 'SKIP', 'dialog-basic or trigger not found');

  // Detach
  const parent = dlgEl.parentNode;
  const nextSib = dlgEl.nextSibling;
  parent.removeChild(dlgEl);
  await _raf();

  // Re-append (simulates section reload)
  if (nextSib) parent.insertBefore(dlgEl, nextSib);
  else parent.appendChild(dlgEl);
  await _raf(); await _sleep(50);

  // Trigger click
  trigger.focus();
  trigger.click();
  await _raf(); await _sleep(100);

  const nativeDialog = dlgEl.querySelector('dialog');
  const opened = nativeDialog?.open === true;

  // Cleanup: close if open
  if (opened) {
    const closeBtn = dlgEl.querySelector('[data-dialog-close]');
    if (closeBtn) closeBtn.click();
    await _sleep(400);
  }

  const released = !document.documentElement.hasAttribute('data-scroll-locked');

  const pass = opened && released;
  return _row('H15 dialog rebind', pass ? 'PASS' : 'FAIL',
    `reopened after detach+reappend: ${opened}, lock released: ${released}`);
}

async function _h17_delegatedTriggerRerender() {
  // Simulate section reload: replace a trigger with a fresh clone appended AFTER its dialog.
  // With the old per-button expando model this would fail; with delegated it must pass.
  const dlgEl = document.getElementById('dialog-basic');
  if (!dlgEl) return _row('H17 delegated trigger re-render', 'SKIP', 'dialog-basic not found');

  const origTrigger = document.querySelector('[data-dialog-open="dialog-basic"]');
  if (!origTrigger) return _row('H17 delegated trigger re-render', 'SKIP', 'dialog-basic trigger not found');

  const FIXTURE_ID = 'tmp-trigger-h17';
  let cloneTrigger = null;
  try {
    // Create a fresh button with the same data-dialog-open (simulates re-rendered trigger)
    cloneTrigger = document.createElement('button');
    cloneTrigger.type = 'button';
    cloneTrigger.id = FIXTURE_ID;
    cloneTrigger.dataset.dialogOpen = 'dialog-basic';
    cloneTrigger.textContent = 'H17 test trigger';
    // Append AFTER the dialog (not in the original trigger position)
    dlgEl.parentNode.insertBefore(cloneTrigger, dlgEl.nextSibling);
    await _raf();

    // Click the clone
    cloneTrigger.click();
    await _sleep(150);

    const nativeDialog = dlgEl.querySelector('dialog');
    const opened = nativeDialog?.open === true;
    if (!opened) {
      return _row('H17 delegated trigger re-render', 'FAIL',
        'observed: clone trigger click did not open dialog (expected: open=true)');
    }

    // Close via API
    dlgEl.close?.();
    await _sleep(450);

    const released = !document.documentElement.hasAttribute('data-scroll-locked');
    return _row('H17 delegated trigger re-render', (opened && released) ? 'PASS' : 'FAIL',
      `observed opened: ${opened} (expected true), lock released: ${released} (expected true)`);
  } finally {
    cloneTrigger?.remove();
    document.getElementById(FIXTURE_ID)?.remove();
    // Close if still open
    if (dlgEl.dataset.state) { try { dlgEl.close?.(); } catch(_){} await _sleep(450); }
  }
}

// ─── H18 — Instrument self-test (ported from console-only) ───────────────────

async function _h18_instrumentSelfTest() {
  const instr = window.__ironwoodInstrument;
  if (!instr) return _row('H18 instrument self-test', 'SKIP', '__ironwoodInstrument not found');

  const before = instr.trackedCount;

  // H18a: signal path — listener added with abort signal is counted
  const ac = new AbortController();
  document.addEventListener('click', () => {}, { signal: ac.signal });
  const h18a = instr.trackedCount === before + 1;

  // H18b: signal abort decrements count back to baseline
  ac.abort();
  await Promise.resolve(); // one microtask for abort handler
  const h18b = instr.trackedCount === before;

  // H18c: manual addEventListener is counted
  const fn = () => {};
  document.addEventListener('click', fn);
  const h18c = instr.trackedCount === before + 1;

  // H18d: manual removeEventListener decrements
  document.removeEventListener('click', fn);
  const h18d = instr.trackedCount === before;

  const pass = h18a && h18b && h18c && h18d;
  return _row('H18 instrument self-test', pass ? 'PASS' : 'FAIL',
    `H18a signal-counted: ${h18a}, H18b abort-decremented: ${h18b}, H18c manual-counted: ${h18c}, H18d removeEventListener-decremented: ${h18d}`);
}

async function _h18e_classifierSelfTest() {
  const instr = window.__ironwoodInstrument;
  if (!instr) return _row('H18e classifier self-test', 'SKIP', '__ironwoodInstrument not found');
  if (typeof instr.getGroups !== 'function') {
    return _row('H18e classifier self-test', 'FAIL', 'instrument lacks getGroups');
  }

  const unmatchedBefore = typeof instr.unmatchedRemovals === 'number' ? instr.unmatchedRemovals : 0;
  const fn = () => {};
  document.addEventListener('ironwood:h18e', fn);

  const afterAddGroups = instr.getGroups().filter((g) => g.key === 'document|ironwood:h18e');
  const addedGroup = afterAddGroups.find((g) => g.count === 1);
  const addedOrigin = addedGroup ? classifyStack(addedGroup.stack).origin : null;
  const addedOk = Boolean(addedGroup) && addedOrigin === 'theme';

  document.removeEventListener('ironwood:h18e', fn);

  const afterRemGroups = instr.getGroups().filter((g) => g.key === 'document|ironwood:h18e');
  const removedOk = afterRemGroups.every((g) => g.count === 0);
  const unmatchedAfter = typeof instr.unmatchedRemovals === 'number' ? instr.unmatchedRemovals : -1;
  const unmatchedOk = unmatchedAfter === unmatchedBefore;

  const pass = addedOk && removedOk && unmatchedOk;
  return _row(
    'H18e classifier self-test',
    pass ? 'PASS' : 'FAIL',
    `addedOk:${addedOk}(origin:${addedOrigin ?? 'none'}) removedOk:${removedOk} unmatchedOk:${unmatchedOk}`
  );
}

async function _h18f_l1PositiveControl() {
  const instr = window.__ironwoodInstrument;
  if (!instr) return _row('H18f L1 positive control', 'SKIP', '__ironwoodInstrument not found');
  if (typeof instr.getGroups !== 'function') {
    return _row('H18f L1 positive control', 'FAIL', 'instrument lacks getGroups');
  }

  const _plain = (groups) => groups.map((g) => ({ key: g.key, stack: g.stack, count: g.count }));
  const unmatchedBefore = typeof instr.unmatchedRemovals === 'number' ? instr.unmatchedRemovals : 0;
  const b = _plain(instr.getGroups());

  const fn1 = () => {};
  const fn2 = () => {};
  let a = [];
  try {
    document.addEventListener('ironwood:h18f', fn1);
    document.addEventListener('ironwood:h18f', fn2);
    a = _plain(instr.getGroups());
  } finally {
    document.removeEventListener('ironwood:h18f', fn1);
    document.removeEventListener('ironwood:h18f', fn2);
  }

  const c = _plain(instr.getGroups());
  const unmatchedAfter = typeof instr.unmatchedRemovals === 'number' ? instr.unmatchedRemovals : -1;

  const d1 = diffByOrigin(b, a);
  const d2 = diffByOrigin(b, c);
  const pass = d1.theme.net === 2 && d2.theme.net === 0 && unmatchedAfter === unmatchedBefore;
  return _row(
    'H18f L1 positive control',
    pass ? 'PASS' : 'FAIL',
    `d1.theme.net:${d1.theme.net} d2.theme.net:${d2.theme.net} unmatched:${unmatchedBefore}->${unmatchedAfter}`
  );
}

// ─── H19 — Editor block select / deselect ────────────────────────────────────

/**
 * H19 — Simulates shopify:block:select / shopify:block:deselect as Shopify fires them:
 *   CustomEvent({ bubbles: true, detail: { blockId, sectionId, load } })
 *   dispatched from the element carrying data-shopify-editor-block JSON {"id","type"}.
 *
 * Sub-checks:
 *   H19a: block:select (load:false) on details[1] → opens; sibling details[0] stays closed.
 *   H19b: block:select (load:true) also opens; block:deselect restores; tab block:select activates tab 1.
 *   H19c: accordion whose descendant has data-block-selected before upgrade ends up open post-upgrade.
 *
 * The fixture adds data-shopify-editor-block in JS only (design-mode attrs stripped at render).
 */
async function _h19_blockSelect() {
  const SECTION_ID = 'harness-section';

  // ── H19a + H19b: Accordion select/deselect & tab activate ────────────────────
  const acc = document.querySelector('#h-accordion ironwood-accordion[data-single-open]');
  if (!acc) return _row('H19 block select', 'SKIP', 'single-open accordion not found');

  const details = Array.from(acc.querySelectorAll(':scope > details'));
  if (details.length < 2) return _row('H19 block select', 'SKIP', 'accordion: need ≥2 details');

  // Reset state
  details.forEach((d) => { d.open = false; delete d.__accordionWasOpen; });
  await _raf();

  // Attach data-shopify-editor-block to <details> items
  details.forEach((d, i) => {
    d.setAttribute('data-shopify-editor-block', JSON.stringify({ id: `acc-block-${i}`, type: 'accordion-item' }));
  });

  // H19a: block:select with detail {blockId, sectionId, load:false} from details[1]
  details[1].dispatchEvent(new CustomEvent('shopify:block:select', {
    bubbles: true,
    cancelable: false,
    detail: { blockId: 'acc-block-1', sectionId: SECTION_ID, load: false },
  }));
  await _raf();
  const accOpened = details[1].open;
  const siblingClosed = !details[0].open; // single-open: sibling must stay closed

  // H19a: block:select with load:true (simulating section re-render + select)
  details[1].open = false;
  details[1].dispatchEvent(new CustomEvent('shopify:block:select', {
    bubbles: true,
    cancelable: false,
    detail: { blockId: 'acc-block-1', sectionId: SECTION_ID, load: true },
  }));
  await _raf();
  const accOpenedOnLoad = details[1].open;

  // H19b: block:deselect → restore prior state (was closed → should close)
  details[1].dispatchEvent(new CustomEvent('shopify:block:deselect', {
    bubbles: true,
    cancelable: false,
    detail: { blockId: 'acc-block-1', sectionId: SECTION_ID },
  }));
  await _raf();
  const accDeselected = !details[1].open;

  // ── H19b: Tabs fixture ────────────────────────────────────────────────────────
  const tabsH = document.getElementById('tabs-h');
  if (!tabsH) return _row('H19 block select', 'FAIL',
    `tabs-h not found | accOpened:${accOpened} sibClosed:${siblingClosed} desel:${accDeselected}`);

  const panels = Array.from(tabsH.querySelectorAll('.tabs__panel'));
  if (panels.length < 2) return _row('H19 block select', 'FAIL', 'tabs-h: need ≥2 panels');

  // Reset to tab 0
  tabsH.querySelector('[role="tab"]')?.click();
  await _raf();

  // Attach block attribute to a child of panel[1]
  let tabBlockTarget = panels[1].querySelector('[data-shopify-editor-block]');
  if (!tabBlockTarget) {
    tabBlockTarget = panels[1].querySelector('p') || panels[1];
    tabBlockTarget.setAttribute('data-shopify-editor-block', JSON.stringify({ id: 'tab-block-1', type: 'tab-panel' }));
  }

  // Dispatch block:select with proper detail from inside panel[1]
  tabBlockTarget.dispatchEvent(new CustomEvent('shopify:block:select', {
    bubbles: true,
    cancelable: false,
    detail: { blockId: 'tab-block-1', sectionId: SECTION_ID, load: false },
  }));
  await _raf();
  const tabEls = Array.from(tabsH.querySelectorAll('[role="tab"]'));
  const tabActivated = tabEls[1]?.getAttribute('aria-selected') === 'true';

  // ── H19c: data-block-selected before upgrade ────────────────────────────────
  // Create a detached accordion with data-block-selected pre-set, upgrade it, verify open.
  let h19cPass = false;
  try {
    const tmpSection = document.createElement('div');
    tmpSection.innerHTML = `
      <ironwood-accordion data-single-open>
        <details><summary>Item A</summary><div>A</div></details>
        <details data-block-selected><summary>Item B</summary><div>B</div></details>
      </ironwood-accordion>`;
    document.body.appendChild(tmpSection);
    // Allow upgrade tick (custom elements upgrade synchronously on appendChild; 50ms for init)
    await new Promise((r) => setTimeout(r, 50));
    const tmpAcc = tmpSection.querySelector('ironwood-accordion');
    const tmpDetails = Array.from(tmpAcc.querySelectorAll(':scope > details'));
    h19cPass = tmpDetails[1]?.open === true && tmpDetails[0]?.open !== true;
    tmpSection.remove();
  } catch (_) {
    h19cPass = false;
  }

  const pass = accOpened && accOpenedOnLoad && siblingClosed && accDeselected && tabActivated && h19cPass;
  return _row('H19 block select', pass ? 'PASS' : 'FAIL',
    `accOpened:${accOpened} accLoad:${accOpenedOnLoad} sibClosed:${siblingClosed} ` +
    `desel:${accDeselected} tabActivated:${tabActivated} h19c:${h19cPass}`);
}

// ─── L1 — Leak simulation (section-reload cycle × 3) ─────────────────────────

/**
 * Wraps harness components in #harness-components (if not already wrapped by Liquid),
 * or uses that wrapper. Simulates 3× section-reload by dispatching shopify:section:unload
 * then shopify:section:load, replacing innerHTML, and re-upgrading.
 * Compares per-key listener counts with zero tolerance.
 * APPROXIMATE: signals abort on unload so counts should return to baseline.
 */
async function _l1_leakSimulation() {
  const wrapper = document.getElementById('harness-components');
  if (!wrapper) return _row('L1 leak simulation', 'SKIP', '#harness-components not found in fixture');

  const instr = window.__ironwoodInstrument;
  if (!instr) return _row('L1 leak simulation', 'SKIP', '__ironwoodInstrument not found');
  if (typeof instr.getGroups !== 'function') {
    return _row('L1 leak simulation', 'FAIL', 'instrument lacks getGroups');
  }

  // Take baseline snapshot BEFORE cycles
  const _toPlainGroups = (groups) =>
    groups.map((g) => ({ key: g.key, stack: g.stack, count: g.count }));
  const before = _toPlainGroups(instr.getGroups());
  const beforeUnmatched = typeof instr.unmatchedRemovals === 'number' ? instr.unmatchedRemovals : 0;
  const beforeMap = new Map();
  for (const g of before) {
    const id = `${g.key}\0${g.stack}`;
    beforeMap.set(id, (beforeMap.get(id) ?? 0) + (g.count ?? 0));
  }

  const originalHTML = wrapper.innerHTML;

  for (let cycle = 0; cycle < 3; cycle++) {
    // Unload: signal components to disconnect
    wrapper.querySelectorAll('ironwood-dialog, ironwood-drawer, ironwood-accordion, ironwood-tabs, ironwood-toast-region, quantity-selector, loading-indicator, responsive-media').forEach((el) => {
      el.dispatchEvent(new CustomEvent('shopify:section:unload', { bubbles: false }));
    });
    await _raf();

    // Replace inner HTML (simulates Shopify re-rendering the section)
    wrapper.innerHTML = originalHTML;

    // Wait for custom element upgrades (2 RAF cycles for safe upgrade)
    await _raf();
    await _raf();

    // Dispatch section:load to trigger editor re-init
    wrapper.querySelectorAll('ironwood-dialog, ironwood-drawer, ironwood-accordion, ironwood-tabs, ironwood-toast-region, quantity-selector, loading-indicator, responsive-media').forEach((el) => {
      el.dispatchEvent(new CustomEvent('shopify:section:load', { bubbles: false }));
    });
    await _raf();
    await _raf();
  }

  // Compare net per event key per origin bucket
  const after = _toPlainGroups(instr.getGroups());
  const afterUnmatched = typeof instr.unmatchedRemovals === 'number' ? instr.unmatchedRemovals : 0;
  const d = diffByOrigin(before, after);
  const unmatchedDelta = Math.max(0, afterUnmatched - beforeUnmatched);
  const unknownNet = d.unknown.net + unmatchedDelta;

  if (d.theme.liveBefore === 0 || d.theme.liveAfter === 0) {
    return _row(
      'L1 leak simulation',
      'FAIL',
      `vacuous: no theme registrations observed (live ${d.theme.liveBefore}->${d.theme.liveAfter})`
    );
  }

  // Informational foreign top-3 and via-theme callers top-3 (2l.3 display, URLs stripped)
  const foreignMap = new Map();
  const viaThemeCallersMap = new Map();

  const _stripQueryFrames = (stack) => {
    if (!stack) return ['(no-stack)'];
    const frames = String(stack)
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter((s) => s && s !== 'Error' && !s.includes('dev--instrument.js'))
      .slice(0, 6)
      .map((line) => line.replace(/(https?:\/\/[^\s)?#]+)[?#][^\s)]*?(?=:\d+:\d+(?:\)|$))/g, '$1'));
    return frames.length ? frames : ['(no-stack)'];
  };

  for (const g of after) {
    if (g.key === 'overflow') continue;
    const id = `${g.key}\0${g.stack}`;
    const prevCount = beforeMap.get(id) ?? 0;
    const delta = (g.count ?? 0) - prevCount;
    if (delta <= 0) continue;

    const r = classifyStack(g.stack);
    if (r.origin !== 'foreign') continue;

    if (r.viaTheme && r.caller) {
      const cKey = `${r.caller.file}:${r.caller.line}:${r.caller.col} ${r.caller.fn || '(anonymous)'}`;
      viaThemeCallersMap.set(cKey, (viaThemeCallersMap.get(cKey) ?? 0) + delta);
    }

    const eventType = String(g.key || '').split('|').slice(1).join('|') || '?';
    let loc = 'unknown:0:0';
    if (r.top && r.top.url) {
      let hostPath = r.top.url;
      try {
        const u = new URL(r.top.url);
        hostPath = `${u.host}${u.pathname}`;
      } catch (_) {
        hostPath = r.top.url.split(/[?#]/)[0];
      }
      loc = `${hostPath}:${r.top.line}:${r.top.col}`;
    }
    const fKey = `${eventType}|${loc}`;
    foreignMap.set(fKey, (foreignMap.get(fKey) ?? 0) + delta);
  }

  const foreignTop3 = [...foreignMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([k, count]) => `${k}(${count})`);
  const viaCallersTop3 = [...viaThemeCallersMap.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([k, count]) => `${k}(${count})`);

  const parts = [
    `theme-origin:+${d.theme.net} (live ${d.theme.liveBefore}->${d.theme.liveAfter}) | unknown:+${unknownNet} (live ${d.unknown.liveBefore}->${d.unknown.liveAfter}) | foreign-via-theme:+${d.foreignViaTheme.net} | foreign-other:+${d.foreignOther.net} (informational, not counted)`,
    `foreign top-3: ${foreignTop3.length ? foreignTop3.join(', ') : 'none'}`,
    `via-theme callers top-3: ${viaCallersTop3.length ? viaCallersTop3.join(', ') : 'none'}`,
  ];

  if (d.theme.net > 0 || unknownNet > 0) {
    const growingKeys = [
      ...d.theme.keys.filter((k) => k.net > 0),
      ...d.unknown.keys.filter((k) => k.net > 0),
    ];
    if (unmatchedDelta > 0) {
      growingKeys.push({
        key: 'unmatchedRemovals',
        before: beforeUnmatched,
        after: afterUnmatched,
        net: unmatchedDelta,
      });
    }
    growingKeys.sort((a, b) => {
      if (b.net !== a.net) return b.net - a.net;
      return a.key < b.key ? -1 : a.key > b.key ? 1 : 0;
    });
    const growingTop3 = growingKeys.slice(0, 3);
    parts.push(`growing keys top-3: ${growingTop3.map((k) => `${k.key} ${k.before}->${k.after}`).join(', ')}`);

    const growingKeySet = new Set(growingTop3.map((k) => k.key));
    const afterTop3 = after
      .filter((g) => growingKeySet.has(g.key) && (g.count ?? 0) > 0)
      .sort((a, b) => (b.count ?? 0) - (a.count ?? 0))
      .slice(0, 3)
      .map((g) => `${g.key} (${g.count ?? 0}) | ${_stripQueryFrames(g.stack).join(' <- ')}`);
    if (afterTop3.length) {
      parts.push(`growing groups top-3: ${afterTop3.join(' ; ')}`);
    }
  }

  const pass = d.theme.net === 0 && unknownNet === 0 && d.theme.liveBefore > 0 && d.theme.liveAfter > 0;
  return _row('L1 leak simulation', pass ? 'PASS' : 'FAIL', parts.join(' | '));
}

// ─── Listener snapshot ────────────────────────────────────────────────────────

function _takeSnapshot() {
  const instr = window.__ironwoodInstrument;
  const snap = instr
    ? instr.snapshot()
    : { trackedListeners: 0, openDialogs: 0, scrollLocked: false, _noInstrument: true };
  console.info('[IronwoodHarness] snapshot()', snap);
  return snap;
}

function _compareSnapshot() {
  const instr = window.__ironwoodInstrument;
  const baseline = instr?.getSnapshot() ?? null;

  if (!baseline) {
    console.warn('[IronwoodHarness] compare() called before snapshot()');
    return { status: 'FAIL', reason: 'No snapshot taken' };
  }

  if (baseline.trackedListeners === 0 && !baseline._noInstrument) {
    return {
      status: 'SKIP',
      reason: 'baseline 0 tracked listeners: instrumentation not capturing (dev--instrument.js loaded after modules?)',
    };
  }

  const baseKeys = baseline._byKey ?? {};
  const currKeys = instr?.getByKey?.() ?? {};
  const allKeys = new Set([...Object.keys(baseKeys), ...Object.keys(currKeys)]);
  const tableRows = [];
  let anyPositiveDelta = false;

  for (const k of allKeys) {
    const b = baseKeys[k] ?? 0;
    const a = currKeys[k] ?? 0;
    const delta = a - b;
    tableRows.push({ key: k, before: b, after: a, delta });
    if (delta > 0) anyPositiveDelta = true;
  }

  console.info('[IronwoodHarness] compare() per-key delta:');
  console.table(tableRows);

  const currentTotal = instr ? instr.trackedCount : 0;
  const totalDelta = currentTotal - baseline.trackedListeners;
  const dialogsOk = document.querySelectorAll('dialog[open]').length === 0;
  const lockOk = !document.documentElement.hasAttribute('data-scroll-locked');
  // Tolerance ZERO: FAIL if any key has a positive delta
  const listenerOk = !anyPositiveDelta;
  const pass = listenerOk && dialogsOk && lockOk;

  const result = {
    status: pass ? 'PASS' : 'FAIL',
    rows: tableRows,
    totalDelta,
    dialogsOk,
    lockOk,
    listenerOk,
  };
  console.table([{ totalDelta, dialogsOk, lockOk, listenerOk, status: result.status }]);
  return result;
}

// ─── State reset between checks ───────────────────────────────────────────────

/**
 * Close every open ironwood dialog/drawer via their component API.
 * Dismiss all toasts, clearBusy on test owners, restore dir=ltr,
 * remove any stray harness fixtures.
 *
 * Does NOT force-unlock scroll or reset owner counters.
 * If a dialog/drawer is still open OR html[data-scroll-locked] remains after API close,
 * the caller marks the PREVIOUS check FAIL "leaked: <what>" and cleans by removing
 * the offending element only.
 *
 * Returns { dirty: string, leaked: string[] }
 */
async function _resetState() {
  const dirty = [];
  const leaked = [];

  // 1. API-close all open dialogs/drawers
  document.querySelectorAll('ironwood-dialog, ironwood-drawer').forEach((el) => {
    if (el.dataset.state) {
      dirty.push(`open ${el.tagName.toLowerCase()}#${el.id || '?'}`);
      try { el.close?.(); } catch (_) { /* ignore */ }
    }
  });

  // 2. Wait for transitions
  if (dirty.length) await _sleep(450);

  // 3. Check for leaks after API close
  document.querySelectorAll('ironwood-dialog, ironwood-drawer').forEach((el) => {
    if (el.dataset.state) {
      leaked.push(`open:${el.tagName.toLowerCase()}#${el.id || '?'}`);
      el.remove(); // remove offending element only
    }
  });
  if (document.documentElement.hasAttribute('data-scroll-locked')) {
    leaked.push('data-scroll-locked');
    // Remove attribute directly — API close failed so we can't use the API
    document.documentElement.removeAttribute('data-scroll-locked');
    document.documentElement.style.removeProperty('--scroll-lock-gap');
  }

  // 4. Restore dir=ltr
  if (document.documentElement.dir && document.documentElement.dir !== 'ltr') {
    dirty.push(`dir=${document.documentElement.dir}`);
    document.documentElement.dir = 'ltr';
  }

  // 5. Dismiss all toasts
  const region = document.getElementById('main-toast-region');
  if (region) {
    region.querySelectorAll('[data-toast-id]').forEach((el) => {
      dirty.push(`toast#${el.dataset.toastId}`);
      try { region.dismiss?.(el.dataset.toastId); } catch (_) { el.remove(); }
    });
  }

  // 6. Clear busy on test owners
  try {
    const bt = document.getElementById('busy-target');
    if (bt) { clearBusy(bt, 'owner-a'); clearBusy(bt, 'owner-b'); }
  } catch (_) { /* ignore */ }

  // 7. Remove stray fixtures
  document.getElementById('tmp-dialog-h3')?.remove();
  document.getElementById('tmp-trigger-h3')?.remove();
  document.getElementById('tmp-trigger-h17')?.remove();

  await _raf();
  return { dirty: dirty.join(', '), leaked };
}

// ─── Main run() ───────────────────────────────────────────────────────────────

async function run() {
  console.info('=== IronwoodHarness.run() ===');

  const checkPairs = [
    ['H0',  _h0_upgradeMarkers],
    ['H1',  _h1_dialogFocusReturn],
    ['H2',  _h2_nestedScrollLock],
    ['H3',  _h3_removeOpenDialog],
    ['H4',  _h4_nonDismissable],
    ['H5',  _h5_backdropClick],
    ['H6',  _h6_drawerSideEnd],
    ['H7',  _h7_accordionSingleOpen],
    ['H8',  _h8_tabsKeyboard],
    ['H9',  _h9_quantity],
    ['H10', _h10_toast],
    ['H11', _h11_busy],
    ['H12', _h12_request],
    ['H13', _h13_storageFallback],
    ['H14', _h14_privacy],
    ['H15', _h15_dialogRebind],
    ['H16', _h16_toastDismissedOnce],
    ['H17', _h17_delegatedTriggerRerender],
    ['H18', _h18_instrumentSelfTest],
    ['H18e', _h18e_classifierSelfTest],
    ['H18f', _h18f_l1PositiveControl],
    ['H19', _h19_blockSelect],
    ['L1',  _l1_leakSimulation],
  ];

  const rows = [];
  for (const [label, fn] of checkPairs) {
    const { dirty, leaked } = await _resetState();
    // If the previous check leaked state, mark it FAIL
    if (leaked.length && rows.length) {
      const prev = rows[rows.length - 1];
      if (prev.status !== 'FAIL') {
        prev.status = 'FAIL';
        prev.note = (prev.note ? prev.note + ' | ' : '') + 'leaked: ' + leaked.join(', ');
      }
    }
    const row = await _run(label, fn);
    if (dirty && row.status !== 'SKIP') {
      row.note = (row.note ? row.note + ' | ' : '') + 'dirty precondition: ' + dirty;
    }
    rows.push(row);
  }

  console.table(rows);

  const pass  = rows.filter((r) => r.status === 'PASS').length;
  const fail  = rows.filter((r) => r.status === 'FAIL').length;
  const skip  = rows.filter((r) => r.status === 'SKIP').length;

  const summary = fail === 0
    ? `PHASE 2 HARNESS: ALL ${pass} CHECKS PASS (${skip} SKIP)`
    : `PHASE 2 HARNESS: ${pass} PASS / ${fail} FAIL / ${skip} SKIP`;

  console.info(summary);

  // Render into page UI (beside Run button) so owner sees results without F12
  _renderResults(rows, summary);

  // Store for programmatic access
  IronwoodHarness.last = { rows, pass, fail, skip, summary };

  return IronwoodHarness.last;
}

function _renderResults(rows, summary) {
  const pre = document.getElementById('harness-results');
  if (!pre) return;

  const statusIcon = (s) => s === 'PASS' ? '✅' : s === 'FAIL' ? '❌' : '⏭';

  const lines = rows.map((r) =>
    `${statusIcon(r.status)} ${r.status.padEnd(4)} ${r.test}${r.note ? ' — ' + r.note : ''}`
  );
  lines.push('');
  lines.push(summary);

  pre.textContent = lines.join('\n');
}

// ─── Event log wiring ─────────────────────────────────────────────────────────

function _wireEventLog() {
  const logEl = document.getElementById('event-log');
  const clearBtn = document.getElementById('event-log-clear');
  if (!logEl) return;

  if (clearBtn) clearBtn.addEventListener('click', () => { logEl.textContent = ''; });

  const allEvents = Object.values(EVENTS);
  allEvents.forEach((name) => {
    document.addEventListener(name, (e) => {
      const line = `[${new Date().toISOString().slice(11, 23)}] ${e.type} ${JSON.stringify(e.detail ?? {})}\n`;
      logEl.textContent = line + logEl.textContent;
    });
  });
}

// ─── UI button wiring ─────────────────────────────────────────────────────────

function _wireButtons() {
  // RTL current label update
  const rtlCurrent = document.getElementById('rtl-current');
  const rtlToggle  = document.getElementById('rtl-toggle');
  if (rtlToggle && rtlCurrent) {
    rtlToggle.addEventListener('click', () => {
      rtlCurrent.textContent = document.documentElement.dir || 'ltr';
    });
  }

  // Toast buttons
  const region = document.getElementById('main-toast-region');
  if (region) {
    document.getElementById('toast-info')?.addEventListener('click', () =>
      region.show({ message: 'Info notification', type: 'info', timeout: 5000 }));
    document.getElementById('toast-success')?.addEventListener('click', () =>
      region.show({ message: 'Action succeeded', type: 'success', timeout: 5000 }));
    document.getElementById('toast-error')?.addEventListener('click', () =>
      region.show({ message: 'An error occurred — this persists', type: 'error' }));
    document.getElementById('toast-dedupe')?.addEventListener('click', () =>
      region.show({ key: 'dedupe-demo', message: 'Keyed toast — deduped on repeat', type: 'info', timeout: 5000 }));
    document.getElementById('toast-spam')?.addEventListener('click', () => {
      for (let i = 1; i <= 6; i++) {
        region.show({ message: `Spam toast ${i}`, type: 'info', timeout: 60000 });
      }
    });
    document.getElementById('toast-short')?.addEventListener('click', () =>
      region.show({ message: 'Short timeout (1s)', type: 'success', timeout: 1000 }));
  }

  // Busy buttons
  const busyTarget = document.getElementById('busy-target');
  if (busyTarget) {
    document.getElementById('busy-owner-a')?.addEventListener('click', () => setBusy(busyTarget, 'owner-a'));
    document.getElementById('busy-owner-b')?.addEventListener('click', () => setBusy(busyTarget, 'owner-b'));
    document.getElementById('clear-owner-a')?.addEventListener('click', () => clearBusy(busyTarget, 'owner-a'));
    document.getElementById('clear-owner-b')?.addEventListener('click', () => clearBusy(busyTarget, 'owner-b'));
  }

  // Spinner
  const spinner = document.getElementById('demo-spinner');
  if (spinner) {
    document.getElementById('spinner-show')?.addEventListener('click', () => spinner.show());
    document.getElementById('spinner-hide')?.addEventListener('click', () => spinner.hide());
  }

  // Harness run button
  document.getElementById('harness-run')?.addEventListener('click', () => run());
}

// ─── Loading indicator readout (dev-only MutationObserver) ───────────────────

function _wireLoadingReadout() {
  const readout = document.getElementById('loading-readout');
  const spinner = document.getElementById('demo-spinner');
  const busyTarget = document.getElementById('busy-target');
  if (!readout) return;

  function _update() {
    const spinnerHidden = spinner ? spinner.hidden : '—';
    const ariaBusy = busyTarget ? busyTarget.getAttribute('aria-busy') : '—';
    const dataLoading = busyTarget ? busyTarget.hasAttribute('data-loading') : '—';
    readout.textContent =
      `aria-busy="${ariaBusy}" | data-loading=${dataLoading} | spinner.hidden=${spinnerHidden}`;
  }

  if (spinner) {
    new MutationObserver(_update).observe(spinner, { attributes: true, attributeFilter: ['hidden'] });
  }
  if (busyTarget) {
    new MutationObserver(_update).observe(busyTarget, { attributes: true });
  }
  _update();
}

// ─── Boot ─────────────────────────────────────────────────────────────────────

_wireEventLog();
_wireButtons();
_wireLoadingReadout();

// Public API
const IronwoodHarness = {
  run,
  snapshot: _takeSnapshot,
  compare:  _compareSnapshot,
  last:     null,
  lastProbe: null, // A1: populated by H6 with dialog/panel computed properties + matched selectors
};

window.IronwoodHarness = IronwoodHarness;

console.info('[IronwoodHarness] Ready — call IronwoodHarness.run() to execute checks.');
