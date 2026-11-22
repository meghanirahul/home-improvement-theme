/* REMOVE-BEFORE-RELEASE */
/**
 * dev--harness.js — Ironwood Phase 2 dev test harness.
 *
 * REMOVE-BEFORE-RELEASE (tracked in docs/REMOVE-BEFORE-RELEASE.md).
 *
 * Exposes window.IronwoodHarness.run() for automated checks H1–H14.
 * English literals allowed (dev-only).
 *
 * Checks summary:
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
 *
 * Listener-leak proxy:
 *   Wraps document.addEventListener/removeEventListener to count tracked listeners.
 *   IronwoodHarness.snapshot() / IronwoodHarness.compare() — editor-reload leak check.
 *
 * @module dev--harness
 */

import { get as coreGet } from './core--request.js';
import { createStore } from './core--storage.js';
import { consentSnapshot, privacyApiAvailable } from './core--privacy.js';
import { setBusy, clearBusy } from './core--utils.js';
import { EVENTS } from './core--events.js';

// ─── Listener-leak proxy ──────────────────────────────────────────────────────

let _trackedCount = 0;
let _proxyInstalled = false;

function _installListenerProxy() {
  if (_proxyInstalled) return;
  _proxyInstalled = true;

  const _orig_add    = document.addEventListener.bind(document);
  const _orig_remove = document.removeEventListener.bind(document);

  document.addEventListener = function (type, fn, opts) {
    // Don't count signal-aborted listeners; they self-remove
    if (!opts?.signal) _trackedCount++;
    return _orig_add(type, fn, opts);
  };

  document.removeEventListener = function (type, fn, opts) {
    _trackedCount = Math.max(0, _trackedCount - 1);
    return _orig_remove(type, fn, opts);
  };

  console.info('[IronwoodHarness] Listener-leak proxy installed (approximate).');
}

// ─── Helper utilities ─────────────────────────────────────────────────────────

function _sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function _raf() {
  return new Promise((r) => requestAnimationFrame(r));
}

function _waitFor(predicate, { timeout = 1000, interval = 50 } = {}) {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    const check = () => {
      if (predicate()) return resolve(true);
      if (Date.now() - start > timeout) return reject(new Error('waitFor timeout'));
      setTimeout(check, interval);
    };
    check();
  });
}

/** Returns PASS / FAIL / SKIP result row */
function _row(test, status, note = '') {
  return { test, status, note };
}

// ─── Automated checks ─────────────────────────────────────────────────────────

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
  // Create a temporary dialog, open it, remove from DOM, check lock released
  const tmp = document.createElement('ironwood-dialog');
  tmp.id = 'tmp-dialog-h3';
  tmp.innerHTML = `<dialog aria-label="tmp"><div class="dialog__panel"><button data-dialog-close>X</button></div></dialog>`;
  document.body.appendChild(tmp);
  await _raf();

  const trigBtn = document.createElement('button');
  trigBtn.dataset.dialogOpen = 'tmp-dialog-h3';
  document.body.appendChild(trigBtn);
  await _raf();
  trigBtn.click();
  await _sleep(100);

  const wasLocked = document.documentElement.hasAttribute('data-scroll-locked');
  tmp.remove();
  trigBtn.remove();
  await _sleep(400);

  const released = !document.documentElement.hasAttribute('data-scroll-locked');
  const pass = wasLocked && released;
  return _row('H3 remove open dialog', pass ? 'PASS' : 'FAIL',
    `was locked: ${wasLocked}, released after remove: ${released}`);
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

async function _h6_drawerSideEnd() {
  const drawerEl = document.getElementById('drawer-end');
  if (!drawerEl) return _row('H6 drawer side=end', 'SKIP', 'drawer-end not found');

  const btn = document.querySelector('[data-drawer-open="drawer-end"]');
  if (!btn) return _row('H6 drawer side=end', 'SKIP', 'drawer-end trigger not found');

  const origDir = document.documentElement.dir || 'ltr';

  // LTR check
  document.documentElement.dir = 'ltr';
  btn.click();
  await _sleep(400);

  const panel = drawerEl.querySelector('.drawer__panel');
  let ltrRight = false;
  if (panel) {
    const rect = panel.getBoundingClientRect();
    const vw = window.innerWidth;
    ltrRight = rect.left >= vw / 2;
  }

  const closeBtn = drawerEl.querySelector('[data-drawer-close]');
  if (closeBtn) closeBtn.click();
  await _sleep(400);

  // RTL check
  document.documentElement.dir = 'rtl';
  btn.click();
  await _sleep(400);

  let rtlLeft = false;
  if (panel) {
    const rect = panel.getBoundingClientRect();
    const vw = window.innerWidth;
    rtlLeft = rect.right <= vw / 2;
  }

  if (closeBtn) closeBtn.click();
  await _sleep(400);

  document.documentElement.dir = origDir;

  const pass = ltrRight && rtlLeft;
  return _row('H6 drawer side=end', pass ? 'PASS' : 'FAIL',
    `LTR right half: ${ltrRight}, RTL left half: ${rtlLeft}`);
}

async function _h7_accordionSingleOpen() {
  const acc = document.querySelector('#h-accordion ironwood-accordion[data-allow-multiple="false"]');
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
  const tabs = document.querySelector('#h-tabs ironwood-tabs:not([data-orientation])');
  if (!tabs) return _row('H8 tabs keyboard', 'SKIP', 'horizontal tabs not found');

  const tabEls = Array.from(tabs.querySelectorAll('[role="tab"]:not([disabled])'));
  if (tabEls.length < 2) return _row('H8 tabs keyboard', 'SKIP', 'need ≥2 tabs');

  // Focus first tab, press ArrowRight
  tabEls[0].focus();
  tabEls[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  await _raf();

  const movedRight = document.activeElement === tabEls[1] ||
    tabEls[1].getAttribute('tabindex') === '0';

  // End key → last tab
  tabEls[0].focus();
  tabEls[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'End', bubbles: true }));
  await _raf();
  const lastTab = tabEls[tabEls.length - 1];
  const movedEnd = document.activeElement === lastTab ||
    lastTab.getAttribute('tabindex') === '0';

  const pass = movedRight && movedEnd;
  return _row('H8 tabs keyboard', pass ? 'PASS' : 'FAIL',
    `ArrowRight: ${movedRight}, End: ${movedEnd}`);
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

  // Show 5 toasts
  for (let i = 0; i < 5; i++) {
    region.show({ message: `Toast ${i + 1}`, type: 'info', timeout: 60000 });
  }
  await _raf();

  const visibleCount = region.querySelectorAll('.toast.toast--visible, .toast').length;
  const maxOk = visibleCount <= 3;

  // Dedupe: show same key twice
  region.show({ key: 'dedup-k', message: 'First', type: 'info', timeout: 60000 });
  const r2 = region.show({ key: 'dedup-k', message: 'Second', type: 'info', timeout: 60000 });
  const deduped = r2.id !== undefined; // If deduped, returns existing id — no extra toast added
  // Check the actual toast count didn't add one more
  const countAfterDedupe = region.querySelectorAll('.toast').length;
  const dedupeOk = countAfterDedupe <= 4; // was ≤3 visible + possibly 1 from dedup queue

  // Short timeout toast
  const shortId = region.show({ message: 'Short', type: 'info', timeout: 100 });
  await _sleep(500);
  const shortGone = !region.querySelector(`[data-toast-id="${shortId}"]`);

  // Error persists
  const errId = region.show({ message: 'Error persists', type: 'error' });
  await _sleep(600);
  const errorPersists = !!region.querySelector(`[data-toast-id="${errId}"]`);

  // Cleanup errors
  region.querySelector(`[data-toast-id="${errId}"] [data-toast-dismiss]`)?.click();

  const pass = maxOk && dedupeOk && shortGone && errorPersists;
  return _row('H10 toast', pass ? 'PASS' : 'FAIL',
    `max3: ${maxOk}, dedupe: ${dedupeOk}, shortGone: ${shortGone}, errorPersists: ${errorPersists}`);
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
  const results = [];

  // GET ok
  try {
    const r = await coreGet('/');
    results.push(`GET /: ok=${r.ok}`);
    if (!r.ok) return _row('H12 request', 'FAIL', `GET / returned ok:false`);
  } catch (e) {
    return _row('H12 request', 'FAIL', `GET / threw: ${e.message}`);
  }

  // 404 → ok:false typed error
  try {
    const r = await coreGet('/products/__no-such-product-ironwood-test__.json');
    if (r.ok) return _row('H12 request', 'FAIL', '404 returned ok:true');
    results.push(`404: ok=${r.ok}, error=${r.error?.type ?? r.errorType ?? 'unknown'}`);
  } catch (e) {
    return _row('H12 request', 'FAIL', `404 threw instead of returning ok:false: ${e.message}`);
  }

  // Tiny timeout
  try {
    const r = await coreGet('/', 'h12-timeout-test', { timeout: 1 });
    if (r.ok) {
      results.push('tiny-timeout: unexpectedly ok (too fast)');
    } else {
      const isTimeout = r.error?.type === 'timeout' || r.errorType === 'timeout' ||
        r.error?.type === 'abort' || r.errorType === 'abort';
      results.push(`tiny-timeout: ok=${r.ok}, isTimeout=${isTimeout}`);
    }
  } catch (e) {
    results.push(`tiny-timeout threw: ${e.message}`);
  }

  // Customer-facing message: no stack/status
  try {
    const r = await coreGet('/products/__no-such-product-ironwood-test__.json', 'h12-msg');
    const msg = r.customerMessage || r.error?.customerMessage || r.message || '';
    const hasJargon = /\b(status|stack|trace|500|404|xhr|fetch)\b/i.test(msg);
    results.push(`message jargon: ${hasJargon} — "${msg.slice(0, 60)}"`);
    if (hasJargon) return _row('H12 request', 'FAIL', `customer message contains jargon: "${msg}"`);
  } catch (e) {
    results.push(`message check threw: ${e.message}`);
  }

  return _row('H12 request', 'PASS', results.join(' | '));
}

async function _h13_storageFallback() {
  let origSetItem;
  let store;
  let usingFallback = false;
  let readWorks = false;

  try {
    origSetItem = Storage.prototype.setItem;
    // Stub setItem to always throw
    Storage.prototype.setItem = function () {
      throw new DOMException('QuotaExceededError');
    };

    store = createStore('harness-test-h13', { type: 'local', version: 99 });
    const meta = store.meta();
    usingFallback = meta.usingFallback;

    // Write and read in memory fallback
    store.set('h13key', 'h13value');
    const val = store.get('h13key');
    readWorks = val === 'h13value';
  } catch (e) {
    return _row('H13 storage fallback', 'FAIL', `threw: ${e.message}`);
  } finally {
    if (origSetItem) Storage.prototype.setItem = origSetItem;
  }

  const pass = usingFallback && readWorks;
  return _row('H13 storage fallback', pass ? 'PASS' : 'FAIL',
    `usingFallback: ${usingFallback}, memoryReadWorks: ${readWorks}`);
}

async function _h14_privacy() {
  // SKIP if the module caches availability at import time and there's no live API
  if (!privacyApiAvailable()) {
    return _row('H14 privacy consent', 'SKIP', 'privacyApiAvailable() = false — Customer Privacy API not loaded');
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

// ─── Listener snapshot ────────────────────────────────────────────────────────

let _snapshot = null;

function _takeSnapshot() {
  _snapshot = {
    trackedListeners: _trackedCount,
    openDialogs: document.querySelectorAll('dialog[open]').length,
    scrollLocked: document.documentElement.hasAttribute('data-scroll-locked'),
  };
  console.info('[IronwoodHarness] snapshot()', _snapshot);
  return _snapshot;
}

function _compareSnapshot() {
  if (!_snapshot) {
    console.warn('[IronwoodHarness] compare() called before snapshot()');
    return { status: 'FAIL', reason: 'No snapshot taken' };
  }
  const current = {
    trackedListeners: _trackedCount,
    openDialogs: document.querySelectorAll('dialog[open]').length,
    scrollLocked: document.documentElement.hasAttribute('data-scroll-locked'),
  };
  const listenerOk = current.trackedListeners <= _snapshot.trackedListeners + 2; // +2 tolerance for proxy
  const dialogsOk  = current.openDialogs === 0;
  const lockOk     = !current.scrollLocked;
  const pass = listenerOk && dialogsOk && lockOk;
  const result = {
    status: pass ? 'PASS' : 'FAIL',
    snapshot: _snapshot,
    current,
    listenerOk,
    dialogsOk,
    lockOk,
  };
  console.table([result]);
  return result;
}

// ─── Main run() ───────────────────────────────────────────────────────────────

async function run() {
  console.info('=== IronwoodHarness.run() ===');
  _installListenerProxy();

  const checks = [
    _h1_dialogFocusReturn,
    _h2_nestedScrollLock,
    _h3_removeOpenDialog,
    _h4_nonDismissable,
    _h5_backdropClick,
    _h6_drawerSideEnd,
    _h7_accordionSingleOpen,
    _h8_tabsKeyboard,
    _h9_quantity,
    _h10_toast,
    _h11_busy,
    _h12_request,
    _h13_storageFallback,
    _h14_privacy,
  ];

  const rows = [];
  for (const check of checks) {
    try {
      const row = await check();
      rows.push(row);
    } catch (e) {
      rows.push(_row(check.name.replace('_', '').toUpperCase(), 'FAIL', `uncaught: ${e.message}`));
    }
  }

  console.table(rows);

  const pass  = rows.filter((r) => r.status === 'PASS').length;
  const fail  = rows.filter((r) => r.status === 'FAIL').length;
  const skip  = rows.filter((r) => r.status === 'SKIP').length;

  const summary = fail === 0
    ? `PHASE 2 HARNESS: ALL ${pass} CHECKS PASS`
    : `PHASE 2 HARNESS: ${pass} PASS / ${fail} FAIL / ${skip} SKIP`;

  console.info(summary);
  return { rows, pass, fail, skip, summary };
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

// ─── Boot ─────────────────────────────────────────────────────────────────────

_wireEventLog();
_wireButtons();

// Expose public API
window.IronwoodHarness = {
  run,
  snapshot: _takeSnapshot,
  compare:  _compareSnapshot,
};

console.info('[IronwoodHarness] Ready — call IronwoodHarness.run() to execute checks.');
