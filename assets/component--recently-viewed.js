/**
 * component--recently-viewed.js -- IronwoodRecentlyViewed
 *
 * Stores up to 8 recently viewed product handles via core--storage gated by
 * core--privacy (canPersistNonEssential()). Excludes the current product,
 * fetches each card via {root}products/{handle}?section_id=recently-viewed-card,
 * drops failed/empty cards, stays hidden when empty, and provides a Clear button.
 *
 * @module component--recently-viewed
 */

import { BaseElement, registerElement } from '@ironwood/core--base-element';
import {
  buildRecentCardUrl,
  pushRecentHandle,
  selectRecentHandles,
} from '@ironwood/core--commerce-logic';
import { canPersistNonEssential } from '@ironwood/core--privacy';
import { createStore } from '@ironwood/core--storage';

const STORE_KEY = 'handles';
const MAX_STORED = 8;

function _getStore() {
  return createStore('recently-viewed', {
    type: 'local',
    version: 1,
    maxEntries: 8,
    validator: Array.isArray,
  });
}

export class IronwoodRecentlyViewed extends BaseElement {
  init() {
    this._rootUrl = this.getAttribute('data-root-url') || '/';
    this._currentHandle = (this.getAttribute('data-current-handle') || '').trim();
    const rawLimit = Number(this.getAttribute('data-limit') || '4');
    this._limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(MAX_STORED, Math.floor(rawLimit)) : 4;
    this._list = this.qs('[data-recent-list]');
    this._clearBtn = this.qs('[data-recent-clear]');
    this._controller = null;

    if (this._clearBtn) {
      this.on(this._clearBtn, 'click', () => this._clearHistory());
    }

    if (!this._list || !canPersistNonEssential()) {
      this.hidden = true;
      return;
    }

    const store = _getStore();
    const existing = store.getItem(STORE_KEY);
    const saved = Array.isArray(existing) ? existing : [];
    const toShow = selectRecentHandles(saved, {
      exclude: this._currentHandle,
      max: this._limit,
    });

    if (this._currentHandle) {
      const updated = pushRecentHandle(saved, this._currentHandle, MAX_STORED);
      store.setItem(STORE_KEY, updated);
    }

    if (toShow.length === 0) {
      this.hidden = true;
      return;
    }

    this._loadCards(toShow);
  }

  _clearHistory() {
    try {
      _getStore().removeItem(STORE_KEY);
    } catch (_) {
      // ignore storage errors
    }
    if (this._controller) {
      this._controller.abort();
      this._controller = null;
    }
    if (this._list) {
      this._list.replaceChildren();
    }
    this.hidden = true;
  }

  async _loadCards(handles) {
    const controller = new AbortController();
    this._controller = controller;

    const results = await Promise.allSettled(
      handles.map(async (handle) => {
        const url = buildRecentCardUrl(this._rootUrl, handle);
        if (!url) return null;
        const res = await fetch(url, { method: 'GET', signal: controller.signal });
        if (!res.ok) return null;
        const html = await res.text();
        const doc = new DOMParser().parseFromString(html, 'text/html');
        const card = doc.querySelector('[data-recent-card]');
        if (!card || !card.querySelector('.product-card')) return null;
        return card.innerHTML;
      })
    );

    if (this._controller === controller) {
      this._controller = null;
    }
    if (!this.isConnected || controller.signal.aborted || !this._list) return;

    const frag = document.createDocumentFragment();
    let count = 0;
    for (const r of results) {
      if (r.status !== 'fulfilled' || !r.value) continue;
      const li = document.createElement('li');
      li.innerHTML = r.value;
      frag.appendChild(li);
      count += 1;
    }

    if (count === 0) {
      this._list.replaceChildren();
      this.hidden = true;
      return;
    }

    this._list.replaceChildren(frag);
    this.hidden = false;
  }

  disconnectedCallback() {
    if (this._controller) {
      this._controller.abort();
      this._controller = null;
    }
    super.disconnectedCallback();
  }
}

registerElement('ironwood-recently-viewed', IronwoodRecentlyViewed);
