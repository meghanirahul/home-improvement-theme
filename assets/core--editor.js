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
  // No-op: components are self-contained and manage their own state.
  // The DOM order change does not trigger duplicate inits because
  // connectedCallback / disconnectedCallback handle that cycle.
  document.addEventListener('shopify:section:reorder', () => {
    // Intentional no-op — see JSDoc above.
  }, { passive: true });

  // ── shopify:block:select ────────────────────────────────────────────────────
  // Marks the selected block so CSS can highlight it in the editor.
  document.addEventListener('shopify:block:select', (event) => {
    const blockEl = _getBlockEl(event.detail?.blockId);
    if (blockEl) {
      blockEl.setAttribute('data-block-selected', '');
    }
  }, { passive: true });

  // ── shopify:block:deselect ──────────────────────────────────────────────────
  document.addEventListener('shopify:block:deselect', (event) => {
    const blockEl = _getBlockEl(event.detail?.blockId);
    if (blockEl) {
      blockEl.removeAttribute('data-block-selected');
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
 * Find a block element by its blockId.
 * Shopify renders blocks with data-shopify-editor-block attributes.
 *
 * @param {string|undefined} blockId
 * @returns {Element|null}
 */
function _getBlockEl(blockId) {
  if (!blockId) return null;
  return document.querySelector(`[data-shopify-editor-block][id="${blockId}"]`)
    || document.getElementById(blockId);
}

// ─── Component lifecycle orchestration ───────────────────────────────────────

/**
 * Re-initialise all custom elements (Web Components) inside a section element.
 * Calls connectedCallback() on each — which re-creates the AbortController
 * and re-runs init() — so components pick up any new DOM from the section reload.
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
