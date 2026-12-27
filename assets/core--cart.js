/**
 * core--cart.js -- Ironwood cart API client.
 *
 * Uses injectable { request, routes, emit } so unit tests can run in Node
 * without DOM/fetch. All POSTs flow through the existing core--request serial
 * queue (queueKey = 'cart'), are never aborted, and are never auto-retried.
 * Uncertain (network/timeout) failures reconcile with exactly one GET to
 * routes.cart_url + '.js'.
 *
 * Requirements: API-012, API-013, API-014, API-015, PRD-022, ECM-003, ECM-004.
 *
 * @module core--cart
 */

import { get as defaultGet, post as defaultPost } from '@ironwood/core--request';
import { dispatch, EVENTS } from '@ironwood/core--events';
import {
  buildCartError,
  coalesceQtyOps,
  lineQuantity,
  reconcileCartSnapshot,
} from '@ironwood/core--commerce-logic';

const CART_QUEUE_KEY = 'cart';

/**
 * Append '.js' to a Liquid route path without hard-coding endpoints.
 *
 * @param {string | undefined} route
 * @returns {string}
 */
function toJsonEndpoint(route) {
  if (typeof route !== 'string' || !route.trim()) {
    throw new Error('Missing Shopify cart route');
  }
  const clean = route.trim();
  return clean.endsWith('.js') ? clean : `${clean}.js`;
}

/**
 * Extract variant ID and quantity from FormData or a plain object.
 *
 * @param {FormData | Record<string, unknown>} input
 * @returns {{ variantId: string | null, quantity: number }}
 */
function readAddFields(input) {
  let rawId = null;
  let rawQty = 1;
  if (typeof FormData !== 'undefined' && input instanceof FormData) {
    rawId = input.get('id');
    rawQty = input.get('quantity') ?? 1;
  } else if (input && typeof input === 'object') {
    rawId = input.id ?? null;
    rawQty = input.quantity ?? 1;
  }
  const parsedQty = Number(rawQty);
  return {
    variantId: rawId !== null && rawId !== undefined && String(rawId).trim() !== '' ? String(rawId).trim() : null,
    quantity: Number.isFinite(parsedQty) && parsedQty > 0 ? Math.floor(parsedQty) : 1,
  };
}

/**
 * Attach comma-separated Section Rendering IDs without mutating caller input.
 *
 * @param {FormData | Record<string, unknown>} input
 * @param {string[] | undefined} sectionIds
 * @returns {FormData | Record<string, unknown>}
 */
function withSections(input, sectionIds) {
  const sections = Array.isArray(sectionIds)
    ? sectionIds.map((s) => String(s).trim()).filter(Boolean)
    : [];

  if (typeof FormData !== 'undefined' && input instanceof FormData) {
    const clone = new FormData();
    for (const [k, v] of input.entries()) {
      clone.append(k, v);
    }
    if (sections.length > 0) {
      clone.set('sections', sections.join(','));
    }
    return clone;
  }

  const copy = input && typeof input === 'object' ? { ...input } : {};
  if (sections.length > 0) {
    copy.sections = sections.join(',');
  }
  return copy;
}

/**
 * Create a cart client bound to an injectable request adapter, Liquid routes,
 * and event emitter.
 *
 * @param {Object} [options]
 * @param {{ get: Function, post: Function }} [options.request]
 * @param {{ cart_url: string, cart_add_url: string, cart_change_url: string, cart_update_url: string }} [options.routes]
 * @param {(name: string, detail?: Object) => void} [options.emit]
 */
export function createCart({
  request = { get: defaultGet, post: defaultPost },
  routes = {},
  emit = (name, detail) => dispatch(name, detail),
} = {}) {
  const safeEmit = (name, detail) => {
    if (typeof emit === 'function') emit(name, detail);
  };

  /** @type {Object | null} */
  let lastCart = null;

  /** @type {Array<Object>} */
  let pendingQueue = [];
  let draining = false;
  let seq = 0;

  function resolveUrl(key) {
    return toJsonEndpoint(routes?.[key]);
  }

  function isRejectedHttp(res) {
    return typeof res?.status === 'number' && res.status >= 400 && res.status < 500;
  }

  async function fetchCart() {
    const url = resolveUrl('cart_url');
    const res = await request.get(url, CART_QUEUE_KEY);
    if (res && res.ok && res.data) {
      lastCart = res.data;
    }
    return res;
  }

  function emitError(status, body, fallbackMessage) {
    const err = buildCartError(status ?? 0, body);
    const message = err.message || fallbackMessage || null;
    safeEmit(EVENTS.CART_ERROR, { message, status: status ?? 0, type: err.type });
    return { message, type: err.type };
  }

  async function executeAdd(op) {
    const url = resolveUrl('cart_add_url');
    const { variantId, quantity } = readAddFields(op.formData);
    const before = variantId && lastCart ? lineQuantity(lastCart, { variantId }) : null;
    const payload = withSections(op.formData, op.sectionIds);

    const res = await request.post(url, payload, CART_QUEUE_KEY);

    if (res && res.ok) {
      const data = res.data;
      const sections = data?.sections ?? null;
      if (data && Array.isArray(data.items)) {
        lastCart = data;
      }
      safeEmit(EVENTS.CART_UPDATED, {
        cart: data && Array.isArray(data.items) ? data : lastCart,
        item: data,
        sections,
        status: 'applied',
      });
      return {
        ok: true,
        status: 'applied',
        reconciled: false,
        data,
        cart: data && Array.isArray(data.items) ? data : lastCart,
        sections,
        error: null,
      };
    }

    if (isRejectedHttp(res)) {
      const body = res.data ?? { description: res.error };
      const err = emitError(res.status, body, res.error);
      return {
        ok: false,
        status: 'error',
        reconciled: false,
        data: null,
        cart: lastCart,
        sections: null,
        error: err.message,
        errorType: err.type,
        httpStatus: res.status,
      };
    }

    // Network/timeout/uncertain outcome: exactly 1 GET, reconcile, NEVER re-POST.
    const getRes = await fetchCart();
    if (getRes && getRes.ok && getRes.data) {
      const serverCart = getRes.data;
      let status = 'not_applied';
      if (variantId && before !== null) {
        const actual = lineQuantity(serverCart, { variantId });
        status = reconcileCartSnapshot({ before, expected: before + quantity }, actual);
      }
      safeEmit(EVENTS.CART_UPDATED, { cart: serverCart, reconciled: true, status });
      if (status === 'applied') {
        return {
          ok: true,
          status,
          reconciled: true,
          data: serverCart,
          cart: serverCart,
          sections: null,
          error: null,
        };
      }
      const err = emitError(res?.status ?? 0, res?.data ?? { description: res?.error }, res?.error);
      return {
        ok: false,
        status,
        reconciled: true,
        data: serverCart,
        cart: serverCart,
        sections: null,
        error: err.message,
        errorType: err.type,
      };
    }

    const err = emitError(res?.status ?? 0, res?.data ?? { description: res?.error }, res?.error);
    return {
      ok: false,
      status: 'not_applied',
      reconciled: true,
      data: null,
      cart: null,
      sections: null,
      error: err.message,
      errorType: err.type,
    };
  }

  async function executeChange(op) {
    const url = resolveUrl('cart_change_url');
    const before = lastCart ? lineQuantity(lastCart, { key: op.key }) : null;
    const payload = withSections({ id: op.key, quantity: op.quantity }, op.sectionIds);

    const res = await request.post(url, payload, CART_QUEUE_KEY);

    if (res && res.ok) {
      const cart = res.data;
      const sections = cart?.sections ?? null;
      const actual = lineQuantity(cart, { key: op.key });
      const outcome = reconcileCartSnapshot({ before, expected: op.quantity }, actual);
      lastCart = cart;
      safeEmit(EVENTS.CART_UPDATED, {
        cart,
        sections,
        status: outcome,
        key: op.key,
        quantity: actual,
        requestedQuantity: op.quantity,
      });
      return {
        ok: true,
        status: outcome,
        reconciled: false,
        data: cart,
        cart,
        sections,
        quantity: actual,
        requestedQuantity: op.quantity,
        error: null,
      };
    }

    if (isRejectedHttp(res)) {
      const body = res.data ?? { description: res.error };
      const err = emitError(res.status, body, res.error);
      return {
        ok: false,
        status: 'error',
        reconciled: false,
        data: null,
        cart: lastCart,
        sections: null,
        error: err.message,
        errorType: err.type,
        httpStatus: res.status,
      };
    }

    // Network/timeout/uncertain outcome: exactly 1 GET, reconcile, NEVER re-POST.
    const getRes = await fetchCart();
    if (getRes && getRes.ok && getRes.data) {
      const serverCart = getRes.data;
      const actual = lineQuantity(serverCart, { key: op.key });
      const outcome = reconcileCartSnapshot({ before, expected: op.quantity }, actual);
      safeEmit(EVENTS.CART_UPDATED, {
        cart: serverCart,
        reconciled: true,
        status: outcome,
        key: op.key,
        quantity: actual,
        requestedQuantity: op.quantity,
      });
      if (outcome === 'applied') {
        return {
          ok: true,
          status: outcome,
          reconciled: true,
          data: serverCart,
          cart: serverCart,
          sections: null,
          quantity: actual,
          requestedQuantity: op.quantity,
          error: null,
        };
      }
      const err = emitError(res?.status ?? 0, res?.data ?? { description: res?.error }, res?.error);
      return {
        ok: false,
        status: outcome,
        reconciled: true,
        data: serverCart,
        cart: serverCart,
        sections: null,
        quantity: actual,
        requestedQuantity: op.quantity,
        error: err.message,
        errorType: err.type,
      };
    }

    const err = emitError(res?.status ?? 0, res?.data ?? { description: res?.error }, res?.error);
    return {
      ok: false,
      status: 'not_applied',
      reconciled: true,
      data: null,
      cart: null,
      sections: null,
      error: err.message,
      errorType: err.type,
    };
  }

  async function executeNote(op) {
    const url = resolveUrl('cart_update_url');
    const noteText = typeof op.note === 'string' ? op.note : '';
    const res = await request.post(url, { note: noteText }, CART_QUEUE_KEY);

    if (res && res.ok) {
      const cart = res.data;
      lastCart = cart;
      safeEmit(EVENTS.CART_UPDATED, { cart, sections: cart?.sections ?? null, status: 'applied' });
      return {
        ok: true,
        status: 'applied',
        reconciled: false,
        data: cart,
        cart,
        sections: cart?.sections ?? null,
        error: null,
      };
    }

    if (isRejectedHttp(res)) {
      const body = res.data ?? { description: res.error };
      const err = emitError(res.status, body, res.error);
      return {
        ok: false,
        status: 'error',
        reconciled: false,
        data: null,
        cart: lastCart,
        sections: null,
        error: err.message,
        errorType: err.type,
        httpStatus: res.status,
      };
    }

    // Network/timeout/uncertain outcome: exactly 1 GET, reconcile, NEVER re-POST.
    const getRes = await fetchCart();
    if (getRes && getRes.ok && getRes.data) {
      const serverCart = getRes.data;
      const applied = (serverCart.note ?? '') === noteText;
      const status = applied ? 'applied' : 'not_applied';
      safeEmit(EVENTS.CART_UPDATED, { cart: serverCart, reconciled: true, status });
      if (applied) {
        return {
          ok: true,
          status,
          reconciled: true,
          data: serverCart,
          cart: serverCart,
          sections: null,
          error: null,
        };
      }
      const err = emitError(res?.status ?? 0, res?.data ?? { description: res?.error }, res?.error);
      return {
        ok: false,
        status,
        reconciled: true,
        data: serverCart,
        cart: serverCart,
        sections: null,
        error: err.message,
        errorType: err.type,
      };
    }

    const err = emitError(res?.status ?? 0, res?.data ?? { description: res?.error }, res?.error);
    return {
      ok: false,
      status: 'not_applied',
      reconciled: true,
      data: null,
      cart: null,
      sections: null,
      error: err.message,
      errorType: err.type,
    };
  }

  async function drain() {
    if (draining) return;
    draining = true;
    try {
      while (pendingQueue.length > 0) {
        const op = pendingQueue.shift();
        let result;
        if (op.kind === 'add') {
          result = await executeAdd(op);
        } else if (op.kind === 'change') {
          result = await executeChange(op);
        } else {
          result = await executeNote(op);
        }
        for (const resolve of op.resolvers) {
          resolve(result);
        }
      }
    } finally {
      draining = false;
    }
  }

  function enqueueOp(op) {
    return new Promise((resolve) => {
      if (op.kind === 'change') {
        const existing = pendingQueue.find((entry) => entry.kind === 'change' && entry.key === op.key);
        const resolvers = existing ? [...existing.resolvers, resolve] : [resolve];
        pendingQueue = coalesceQtyOps(pendingQueue, {
          ...op,
          resolvers,
        });
      } else {
        pendingQueue = [...pendingQueue, { ...op, key: `__op_${++seq}`, resolvers: [resolve] }];
      }
      drain();
    });
  }

  return {
    add(formData, sectionIds) {
      return enqueueOp({ kind: 'add', formData, sectionIds });
    },
    change(key, quantity, sectionIds) {
      return enqueueOp({ kind: 'change', key, quantity, sectionIds });
    },
    updateNote(note) {
      return enqueueOp({ kind: 'note', note });
    },
    async get() {
      const res = await fetchCart();
      if (res && res.ok) {
        return { ok: true, cart: res.data, data: res.data, error: null };
      }
      return { ok: false, cart: null, data: null, error: res?.error ?? null };
    },
  };
}
