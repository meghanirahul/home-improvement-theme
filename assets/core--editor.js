/**
 * core--editor.js — Shopify Theme Editor bridge.
 *
 * Listens for Shopify editor lifecycle events and coordinates component
 * reinitialisation / cleanup when sections are reloaded in the editor.
 * Components do NOT listen for section events directly — the bridge handles
 * all section event coordination and calls component lifecycle methods.
 *
 * Requirements: JS-011 (editor event bridge), SHP-022 (shopify:section:* events).
 *
 * @module core--editor
 */

import { dispatch, EVENTS } from '@ironwood/core--events';

// ─── Init guard ───────────────────────────────────────────────────────────────
// Prevents duplicate listener registration if initEditorBridge() is somehow
// called more than once.
let _bridgeActive = false;

/**
 * Initialise the Theme Editor bridge.
 *
 * Safe to call unconditionally from theme.js — exits immediately when not
 * running inside the Shopify Theme Editor (i.e. window.Shopify.designMode
 * is falsy). Sets window.__ironwoodEditorBridgeInit so external callers
 * can detect initialisation.
 */
export function initEditorBridge() {
  // Global guard for external introspection.
  if (window.__ironwoodEditorBridgeInit) return;
  window.__ironwoodEditorBridgeInit = true;

  // Only wire up editor events inside the Theme Editor.
  if (!window.Shopify?.designMode) return;

  // Internal guard against duplicate listener registration.
  if (_bridgeActive) return;
  _bridgeActive = true;

  // ── shopify:section:load ────────────────────────────────────────────────────
  // Fired when a section is added, duplicated, or reloaded after a setting
  // change. Reinitialise all custom elements within the section.
  document.addEventListener('shopify:section:load', (event) => {
    const sectionEl = _getSectionEl(event.detail?.sectionId);
    if (sectionEl) {
      reinitSectionComponents(sectionEl);
      dispatch(EVENTS.SECTION_REINIT, { sectionId: event.detail.sectionId });
    }
  }, { passive: true });

  // ── shopify:section:unload ──────────────────────────────────────────────────
  // Fired before a section is removed from the editor canvas.
  document.addEventListener('shopify:section:unload', (event) => {
    const sectionEl = _getSectionEl(event.detail?.sectionId);
    if (sectionEl) {
      cleanupSectionComponents(sectionEl);
    }
  }, { passive: true });

  // ── shopify:section:reorder ─────────────────────────────────────────────────
  // Refresh layout hooks without duplicating component listeners.
  document.addEventListener('shopify:section:reorder', (event) => {
    const sectionEl = _getSectionEl(event.detail?.sectionId);
    if (sectionEl) {
      sectionEl.dispatchEvent(new CustomEvent('ironwood:section:reorder', {
        bubbles: true,
        detail: { sectionId: event.detail?.sectionId },
      }));
    }
  }, { passive: true });

  // ── shopify:section:select / deselect ──────────────────────────────────────
  document.addEventListener('shopify:section:select', (event) => {
    const sectionEl = _getSectionEl(event.detail?.sectionId) || event.target?.closest?.('[id^="shopify-section-"]');
    if (sectionEl) {
      sectionEl.setAttribute('data-section-selected', '');
      sectionEl.dispatchEvent(new CustomEvent('ironwood:section:select', {
        bubbles: true,
        detail: { sectionId: event.detail?.sectionId },
      }));
    }
  }, { passive: true });

  document.addEventListener('shopify:section:deselect', (event) => {
    const sectionEl = _getSectionEl(event.detail?.sectionId) || event.target?.closest?.('[id^="shopify-section-"]');
    if (sectionEl) {
      sectionEl.removeAttribute('data-section-selected');
      sectionEl.dispatchEvent(new CustomEvent('ironwood:section:deselect', {
        bubbles: true,
        detail: { sectionId: event.detail?.sectionId },
      }));
    }
  }, { passive: true });

  // ── shopify:block:select ────────────────────────────────────────────────────
  // Marks the selected block, opens FAQ <details>, and highlights hotspot items.
  document.addEventListener('shopify:block:select', (event) => {
    const blockId = event.detail?.blockId;
    const blockEl = _getBlockEl(blockId, event.target);
    if (blockEl) {
      blockEl.setAttribute('data-block-selected', '');
      if (blockEl.tagName === 'DETAILS') {
        blockEl.__editorWasOpen = blockEl.open;
        blockEl.open = true;
      }
      if (blockEl.classList.contains('shop-the-room__pin') && blockId) {
        const item = document.getElementById(`room-item-${blockId}`);
        if (item) {
          item.setAttribute('data-block-selected', '');
          item.scrollIntoView?.({ block: 'nearest' });
        }
      }
    }
  }, { passive: true });

  // ── shopify:block:deselect ──────────────────────────────────────────────────
  document.addEventListener('shopify:block:deselect', (event) => {
    const blockId = event.detail?.blockId;
    const blockEl = _getBlockEl(blockId, event.target);
    if (blockEl) {
      blockEl.removeAttribute('data-block-selected');
      if (blockEl.tagName === 'DETAILS') {
        blockEl.open = blockEl.__editorWasOpen ?? false;
      }
      if (blockId) {
        document.getElementById(`room-item-${blockId}`)?.removeAttribute('data-block-selected');
      }
    }
  }, { passive: true });
}

// ─── Section helpers ──────────────────────────────────────────────────────────

/**
 * Find a section's root element by its sectionId.
 *
 * @param {string|undefined} sectionId
 * @returns {Element|null}
 */
function _getSectionEl(sectionId) {
  if (!sectionId) return null;
  return document.getElementById(`shopify-section-${sectionId}`);
}

/**
 * Find a block element by its event target or Shopify editor block metadata.
 * Shopify renders blocks with data-shopify-editor-block='{"id":"...","type":"..."}'.
 *
 * @param {string|undefined} blockId
 * @param {EventTarget|null} [target]
 * @returns {Element|null}
 */
function _getBlockEl(blockId, target = null) {
  if (target instanceof Element) {
    const direct = target.closest('[data-shopify-editor-block]');
    if (direct) return direct;
  }
  if (!blockId) return null;
  const legacy = document.querySelector(`[data-shopify-editor-block][id="${blockId}"]`)
    || document.getElementById(blockId);
  if (legacy) return legacy;
  const candidates = document.querySelectorAll('[data-shopify-editor-block]');
  for (const el of candidates) {
    try {
      const meta = JSON.parse(el.getAttribute('data-shopify-editor-block') || '{}');
      if (meta.id === blockId) return el;
    } catch {
      // ignore malformed editor JSON
    }
  }
  return null;
}

// ─── Component lifecycle orchestration ───────────────────────────────────────

/**
 * Re-initialise all custom elements (Web Components) inside a section element.
 * Calls disconnectedCallback() first when available so BaseElement resets
 * _initialised and aborts old listeners before connectedCallback() re-runs init().
 *
 * Errors per element are caught individually so one broken component cannot
 * prevent others from reinitialising.
 *
 * @param {Element} sectionEl - The section's root DOM element.
 */
export function reinitSectionComponents(sectionEl) {
  if (!sectionEl) return;
  const components = Array.from(sectionEl.querySelectorAll(':defined'));
  for (const el of components) {
    if (typeof el.connectedCallback === 'function') {
      try {
        if (typeof el.disconnectedCallback === 'function') {
          el.disconnectedCallback();
        }
        el.connectedCallback();
      } catch (e) {
        console.error(`[Ironwood] reinitSectionComponents: error on <${el.tagName.toLowerCase()}>:`, e.message);
      }
    }
  }
}

/**
 * Clean up all custom elements (Web Components) inside a section element
 * before it is removed from the editor canvas.
 * Calls disconnectedCallback() on each so AbortControllers are aborted and
 * event listeners removed.
 *
 * Errors per element are caught individually.
 *
 * @param {Element} sectionEl - The section's root DOM element.
 */
export function cleanupSectionComponents(sectionEl) {
  if (!sectionEl) return;
  const components = Array.from(sectionEl.querySelectorAll(':defined'));
  for (const el of components) {
    if (typeof el.disconnectedCallback === 'function') {
      try {
        el.disconnectedCallback();
      } catch (e) {
        console.error(`[Ironwood] cleanupSectionComponents: error on <${el.tagName.toLowerCase()}>:`, e.message);
      }
    }
  }
}
