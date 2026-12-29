import { test } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ASSETS = path.resolve(__dirname, '..', '..', 'assets');

// Resolve @ironwood/* bare imports to local assets/*.js in Node tests.
registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('@ironwood/')) {
      const file = specifier.slice('@ironwood/'.length) + '.js';
      return {
        shortCircuit: true,
        url: pathToFileURL(path.join(ASSETS, file)).href,
      };
    }
    return nextResolve(specifier, context);
  },
});

const { createCart } = await import('../../assets/core--cart.js');
const { EVENTS } = await import('../../assets/core--events.js');

const ROUTES = {
  cart_url: '/en/cart',
  cart_add_url: '/en/cart/add',
  cart_change_url: '/en/cart/change',
  cart_update_url: '/en/cart/update',
};

function makeCart(items, note = '') {
  return {
    items,
    item_count: items.reduce((sum, item) => sum + item.quantity, 0),
    note,
  };
}

function deferred() {
  let resolve;
  const promise = new Promise((r) => {
    resolve = r;
  });
  return { promise, resolve };
}

test('endpoints append .js to Liquid routes without hard-coding', async () => {
  const calls = [];
  const request = {
    async get(url, key) {
      calls.push({ method: 'GET', url, key });
      return { ok: true, data: makeCart([]), error: null, aborted: false };
    },
    async post(url, body, key) {
      calls.push({ method: 'POST', url, body, key });
      return { ok: true, data: makeCart([]), error: null, aborted: false };
    },
  };
  const cart = createCart({ request, routes: ROUTES, emit: () => {} });

  await cart.get();
  await cart.add({ id: 10, quantity: 1 }, ['sec-1']);
  await cart.change('10:a', 2, ['sec-1']);
  await cart.updateNote('Leave at porch');

  assert.deepEqual(
    calls.map((c) => `${c.method} ${c.url} [${c.key}]`),
    [
      'GET /en/cart.js [cart]',
      'POST /en/cart/add.js [cart]',
      'POST /en/cart/change.js [cart]',
      'POST /en/cart/update.js [cart]',
    ]
  );
  assert.equal(calls[1].body.sections, 'sec-1');
  assert.equal(calls[2].body.sections, 'sec-1');
});

test('POST operations execute strictly in serial order', async () => {
  const order = [];
  const first = deferred();
  const second = deferred();
  const request = {
    async get() {
      return { ok: true, data: makeCart([]), error: null, aborted: false };
    },
    post(url, body) {
      order.push(`start:${url}:${body.quantity ?? body.note}`);
      if (order.length === 1) return first.promise;
      return second.promise;
    },
  };

  const cart = createCart({ request, routes: ROUTES, emit: () => {} });
  const p1 = cart.change('1:a', 2);
  const p2 = cart.updateNote('Call on arrival');

  // Second POST must not start until first settles.
  await Promise.resolve();
  assert.deepEqual(order, ['start:/en/cart/change.js:2']);

  first.resolve({ ok: true, data: makeCart([{ key: '1:a', variant_id: 1, quantity: 2 }]), error: null, aborted: false });
  await p1;
  assert.deepEqual(order, ['start:/en/cart/change.js:2', 'start:/en/cart/update.js:Call on arrival']);

  second.resolve({ ok: true, data: makeCart([{ key: '1:a', variant_id: 1, quantity: 2 }], 'Call on arrival'), error: null, aborted: false });
  await p2;
});

test('network failure on change performs exactly 1 POST + 1 GET and never re-POSTs', async () => {
  const calls = [];
  const events = [];
  const request = {
    async get(url) {
      calls.push(`GET:${url}`);
      return { ok: true, data: makeCart([{ key: '1:a', variant_id: 1, quantity: 1 }]), error: null, aborted: false };
    },
    async post(url) {
      calls.push(`POST:${url}`);
      return { ok: false, data: null, status: 0, error: 'Network down', aborted: false };
    },
  };

  const cart = createCart({
    request,
    routes: ROUTES,
    emit: (name, detail) => events.push({ name, detail }),
  });

  const res = await cart.change('1:a', 3);
  assert.deepEqual(calls, ['POST:/en/cart/change.js', 'GET:/en/cart.js']);
  assert.equal(res.ok, false);
  assert.equal(res.reconciled, true);
  assert.equal(res.quantity, 1);
  assert.ok(events.some((e) => e.name === EVENTS.CART_UPDATED && e.detail.reconciled === true));
  assert.ok(events.some((e) => e.name === EVENTS.CART_ERROR && e.detail.type === 'network'));
});

test('timeout/uncertain failure without status performs 1 POST + 1 GET (core--request shape)', async () => {
  const calls = [];
  const request = {
    async get(url) {
      calls.push(`GET:${url}`);
      return { ok: true, data: makeCart([{ key: '1:a', variant_id: 1, quantity: 4 }]), error: null, aborted: false };
    },
    async post(url) {
      calls.push(`POST:${url}`);
      // core--request.js omits status and returns aborted: false on failure
      return { ok: false, data: null, error: 'Timeout', aborted: false };
    },
  };

  const cart = createCart({ request, routes: ROUTES, emit: () => {} });
  const res = await cart.change('1:a', 4);
  assert.deepEqual(calls, ['POST:/en/cart/change.js', 'GET:/en/cart.js']);
  assert.equal(res.ok, true);
  assert.equal(res.status, 'applied');
  assert.equal(res.reconciled, true);
});

test('422 rejection performs 1 GET, emits cart:updated then cart:error, with no retry', async () => {
  const calls = [];
  const events = [];
  const request = {
    async get(url) {
      calls.push(`GET:${url}`);
      return { ok: true, data: makeCart([]), error: null, aborted: false };
    },
    async post(url) {
      calls.push(`POST:${url}`);
      return {
        ok: false,
        status: 422,
        data: { description: 'You can only add 2 of this item to the cart.' },
        error: 'Unprocessable Entity',
        aborted: false,
      };
    },
  };

  const cart = createCart({
    request,
    routes: ROUTES,
    emit: (name, detail) => events.push({ name, detail }),
  });

  const res = await cart.change('1:a', 5);
  assert.deepEqual(calls, ['POST:/en/cart/change.js', 'GET:/en/cart.js']);
  assert.equal(res.ok, false);
  assert.equal(res.status, 'error');
  assert.equal(res.errorType, 'rejected');
  assert.equal(res.error, 'You can only add 2 of this item to the cart.');
  assert.equal(events.length, 2);
  assert.equal(events[0].name, EVENTS.CART_UPDATED);
  assert.equal(events[1].name, EVENTS.CART_ERROR);
  assert.equal(events[1].detail.status, 422);
});

test('server quantity below requested returns adjusted with server value', async () => {
  const events = [];
  const request = {
    async get() {
      return { ok: true, data: makeCart([{ key: '1:a', variant_id: 1, quantity: 1 }]), error: null, aborted: false };
    },
    async post() {
      return {
        ok: true,
        data: makeCart([{ key: '1:a', variant_id: 1, quantity: 3 }]),
        error: null,
        aborted: false,
      };
    },
  };

  const cart = createCart({
    request,
    routes: ROUTES,
    emit: (name, detail) => events.push({ name, detail }),
  });

  await cart.get();
  const res = await cart.change('1:a', 10);
  assert.equal(res.ok, true);
  assert.equal(res.status, 'adjusted');
  assert.equal(res.quantity, 3);
  assert.equal(res.requestedQuantity, 10);
  assert.equal(events[0].name, EVENTS.CART_UPDATED);
  assert.equal(events[0].detail.status, 'adjusted');
  assert.equal(events[0].detail.quantity, 3);
});

test('rapid changes for the same line key coalesce to latest quantity keeping position', async () => {
  const gate = deferred();
  const sent = [];
  const request = {
    async get() {
      return { ok: true, data: makeCart([]), error: null, aborted: false };
    },
    post(url, body) {
      sent.push({ id: body.id, quantity: body.quantity });
      if (sent.length === 1) return gate.promise;
      return Promise.resolve({
        ok: true,
        data: makeCart([{ key: body.id, variant_id: 1, quantity: body.quantity }]),
        error: null,
        aborted: false,
      });
    },
  };

  const cart = createCart({ request, routes: ROUTES, emit: () => {} });
  const p0 = cart.change('first', 2);
  const p1 = cart.change('alpha', 3);
  const p2 = cart.change('beta', 1);
  const p3 = cart.change('alpha', 7);

  gate.resolve({ ok: true, data: makeCart([{ key: 'first', variant_id: 1, quantity: 2 }]), error: null, aborted: false });
  const [, r1, r2, r3] = await Promise.all([p0, p1, p2, p3]);

  assert.deepEqual(sent, [
    { id: 'first', quantity: 2 },
    { id: 'alpha', quantity: 7 },
    { id: 'beta', quantity: 1 },
  ]);
  assert.equal(r1.quantity, 7);
  assert.equal(r3.quantity, 7);
  assert.equal(r2.quantity, 1);
});

test('add sends FormData clone with sections and emits cart:updated', async () => {
  const events = [];
  let seenBody = null;
  const request = {
    async get() {
      return { ok: true, data: makeCart([]), error: null, aborted: false };
    },
    async post(url, body) {
      seenBody = body;
      return {
        ok: true,
        data: { id: 99, quantity: 1, sections: { 'main-cart': '<div>ok</div>' } },
        error: null,
        aborted: false,
      };
    },
  };

  const fd = new FormData();
  fd.append('id', '99');
  fd.append('quantity', '1');

  const cart = createCart({
    request,
    routes: ROUTES,
    emit: (name, detail) => events.push({ name, detail }),
  });

  const res = await cart.add(fd, ['main-cart']);
  assert.equal(res.ok, true);
  assert.equal(seenBody instanceof FormData, true);
  assert.equal(seenBody.get('sections'), 'main-cart');
  assert.equal(fd.get('sections'), null);
  assert.deepEqual(res.sections, { 'main-cart': '<div>ok</div>' });
  assert.equal(events[0].name, EVENTS.CART_UPDATED);
});

test('failed mutation never falls back to raw res.error when body has no message', async () => {
  const events = [];
  const request = {
    async get() {
      return { ok: true, data: makeCart([]), error: null, aborted: false };
    },
    async post() {
      return { ok: false, status: 500, data: null, error: 'TypeError: raw internal failure', aborted: false };
    },
  };
  const cart = createCart({
    request,
    routes: ROUTES,
    emit: (name, detail) => events.push({ name, detail }),
  });

  const res = await cart.change('1:a', 2);
  assert.equal(res.ok, false);
  assert.equal(res.error, null);
  const errEvt = events.find((e) => e.name === EVENTS.CART_ERROR);
  assert.ok(errEvt);
  assert.equal(errEvt.detail.message, null);
});

test('lost add response does not trust lastCart baseline and returns unknown when serverQty > 0', async () => {
  const calls = [];
  const request = {
    async get(url) {
      calls.push(`GET:${url}`);
      return { ok: true, data: makeCart([{ key: '99:a', variant_id: 99, quantity: 1 }]), error: null, aborted: false };
    },
    async post(url) {
      calls.push(`POST:${url}`);
      return { ok: false, status: 0, data: null, error: 'Failed to fetch', aborted: false };
    },
  };
  const cart = createCart({ request, routes: ROUTES, emit: () => {} });

  await cart.get();
  calls.length = 0;

  const res = await cart.add({ id: 99, quantity: 1 });
  assert.deepEqual(calls, ['POST:/en/cart/add.js', 'GET:/en/cart.js']);
  assert.equal(res.ok, false);
  assert.equal(res.status, 'unknown');
  assert.equal(res.error, null);
});

test('lost add response returns not_applied when serverQty is 0 and unknown when GET fails', async () => {
  const requestZero = {
    async get() {
      return { ok: true, data: makeCart([]), error: null, aborted: false };
    },
    async post() {
      return { ok: false, status: 0, data: null, error: 'Timeout', aborted: false };
    },
  };
  const cartZero = createCart({ request: requestZero, routes: ROUTES, emit: () => {} });
  const rZero = await cartZero.add({ id: 99, quantity: 1 });
  assert.equal(rZero.ok, false);
  assert.equal(rZero.status, 'not_applied');

  const requestFail = {
    async get() {
      return { ok: false, status: 500, data: null, error: 'Server error', aborted: false };
    },
    async post() {
      return { ok: false, status: 0, data: null, error: 'Timeout', aborted: false };
    },
  };
  const cartFail = createCart({ request: requestFail, routes: ROUTES, emit: () => {} });
  const rFail = await cartFail.add({ id: 99, quantity: 1 });
  assert.equal(rFail.ok, false);
  assert.equal(rFail.status, 'unknown');
});
