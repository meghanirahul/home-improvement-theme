/**
 * core--events.js — Custom event name constants and dispatch helper.
 *
 * All theme-internal communication uses CustomEvents on document so that
 * any component can listen without direct references to other components.
 *
 * Requirements: JS-009 (custom event constants), JS-010 (dispatch helper).
 *
 * @module core--events
 */

/**
 * EVENTS — canonical custom event name constants.
 *
 * Every event bubbles to document and carries a `detail` payload.
 * Listen with:  document.addEventListener(EVENTS.CART_UPDATED, handler);
 * Dispatch with: dispatch(EVENTS.CART_UPDATED, { cart });
 *
 * @enum {string}
 */
export const EVENTS = {
  /** Cart contents changed successfully. payload: { cart } — full Shopify cart object */
  CART_UPDATED: 'theme:cart:updated',

  /** Cart mutation failed. payload: { message, status } */
  CART_ERROR: 'theme:cart:error',

  /** A drawer was opened. payload: { drawerId } */
  DRAWER_OPENED: 'theme:drawer:opened',

  /** A drawer was closed. payload: { drawerId } */
  DRAWER_CLOSED: 'theme:drawer:closed',

  /** A dialog was opened. payload: { dialogId } */
  DIALOG_OPENED: 'theme:dialog:opened',

  /** A dialog was closed. payload: { dialogId } */
  DIALOG_CLOSED: 'theme:dialog:closed',

  /** Product variant selection changed. payload: { variantId, productId, available } */
  VARIANT_CHANGED: 'theme:variant:changed',

  /** Predictive search overlay opened. payload: {} */
  SEARCH_OPENED: 'theme:search:opened',

  /** Predictive search overlay closed. payload: {} */
  SEARCH_CLOSED: 'theme:search:closed',

  /**
   * Editor bridge fired after a section reload — components that need to
   * re-query DOM post-reload should listen for this.
   * payload: { sectionId }
   */
  SECTION_REINIT: 'theme:section:reinit',

  /** Quantity input value changed. payload: { value, lineItemKey } */
  QUANTITY_CHANGED: 'theme:quantity:changed',
};

/**
 * Dispatch a CustomEvent on the given target.
 *
 * All theme events bubble and are non-cancelable so that dispatch is
 * fire-and-forget; callers never need to check return value.
 *
 * @param {string}      eventName - One of the EVENTS constants.
 * @param {Object}      [detail={}] - Event payload.
 * @param {EventTarget} [target=document] - Dispatch target (bubbles up from here).
 */
export function dispatch(eventName, detail = {}, target = document) {
  target.dispatchEvent(
    new CustomEvent(eventName, {
      bubbles: true,
      cancelable: false,
      detail,
    })
  );
}
