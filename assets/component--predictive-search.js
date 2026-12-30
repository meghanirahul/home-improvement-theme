/**
 * component--predictive-search.js -- IronwoodPredictiveSearch
 *
 * Progressive enhancement inside the header search dialog. Intercepts the
 * header search link ([data-predictive-search-open]) to open the dialog;
 * fetches Section Rendering markup from routes.predictive_search_url with
 * debounce, AbortController, and sequence-token stale protection. Implements
 * ARIA combobox + listbox keyboard navigation (ArrowDown/ArrowUp/Enter/Escape)
 * and polite aria-live result count announcements. Errors or unsupported
 * locales silently clear suggestions so the native GET search form works.
 *
 * @module component--predictive-search
 */

import { BaseElement, registerElement } from '@ironwood/core--base-element';
import {
  buildPredictiveSearchUrl,
  createSequence,
} from '@ironwood/core--commerce-logic';

const DEBOUNCE_MS = 250;

export class IronwoodPredictiveSearch extends BaseElement {
  init() {
    this._predictiveUrl = this.getAttribute('data-predictive-url') || '';
    this._labelOne = this.getAttribute('data-results-label-one') || '';
    this._labelOther = this.getAttribute('data-results-label-other') || '';
    this._input = this.qs('[data-predictive-input]');
    this._results = this.qs('[data-predictive-results]');
    this._live = this.qs('[data-predictive-live]');
    this._dialog = this.closest('ironwood-dialog');
    this._seq = createSequence();
    this._controller = null;
    this._timer = null;
    this._activeIndex = -1;

    if (!this._input || !this._results) return;

    this.on(document, 'click', (e) => {
      const trigger = e.target.closest('[data-predictive-search-open]');
      if (!trigger) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      if (!this._dialog || typeof this._dialog.open !== 'function') return;
      e.preventDefault();
      this._dialog.open(trigger);
      requestAnimationFrame(() => {
        if (this.isConnected && this._input) {
          this._input.focus({ preventScroll: true });
        }
      });
    });

    this.on(this._input, 'input', () => {
      this._scheduleFetch();
    });

    this.on(this._input, 'keydown', (e) => {
      this._handleKeydown(e);
    });
  }

  _options() {
    return Array.from(this._results.querySelectorAll('[role="option"]'));
  }

  _setActive(index) {
    const opts = this._options();
    opts.forEach((opt, i) => {
      opt.setAttribute('aria-selected', i === index ? 'true' : 'false');
    });
    this._activeIndex = index;
    if (index >= 0 && opts[index]) {
      if (opts[index].id) {
        this._input.setAttribute('aria-activedescendant', opts[index].id);
      }
      if (typeof opts[index].scrollIntoView === 'function') {
        opts[index].scrollIntoView({ block: 'nearest' });
      }
    } else {
      this._input.removeAttribute('aria-activedescendant');
    }
  }

  _clearResults() {
    this._activeIndex = -1;
    this._input.setAttribute('aria-expanded', 'false');
    this._input.removeAttribute('aria-activedescendant');
    this._results.innerHTML = '';
    this._results.hidden = true;
    if (this._live) this._live.textContent = '';
  }

  _announceCount(count) {
    if (!this._live) return;
    const tpl = count === 1 ? this._labelOne : this._labelOther;
    this._live.textContent = tpl ? tpl.replace('__COUNT__', String(count)) : '';
  }

  _handleKeydown(e) {
    const opts = this._options();
    const expanded = this._input.getAttribute('aria-expanded') === 'true';

    if (e.key === 'ArrowDown') {
      if (!expanded || opts.length === 0) return;
      e.preventDefault();
      const next = this._activeIndex < opts.length - 1 ? this._activeIndex + 1 : 0;
      this._setActive(next);
      return;
    }

    if (e.key === 'ArrowUp') {
      if (!expanded || opts.length === 0) return;
      e.preventDefault();
      if (this._activeIndex <= 0) {
        this._setActive(-1);
      } else {
        this._setActive(this._activeIndex - 1);
      }
      return;
    }

    if (e.key === 'Enter') {
      if (expanded && this._activeIndex >= 0 && opts[this._activeIndex]) {
        const link = opts[this._activeIndex].querySelector('a[href]');
        if (link) {
          e.preventDefault();
          window.location.assign(link.getAttribute('href'));
        }
      }
      return;
    }

    if (e.key === 'Escape') {
      if (expanded) {
        e.preventDefault();
        e.stopPropagation();
        this._cancelInFlight();
        this._clearResults();
      }
    }
  }

  _cancelInFlight() {
    if (this._timer) {
      clearTimeout(this._timer);
      this._timer = null;
    }
    if (this._controller) {
      this._controller.abort();
      this._controller = null;
    }
  }

  _scheduleFetch() {
    this._cancelInFlight();
    const query = this._input.value.trim();
    if (!query || !this._predictiveUrl) {
      this._clearResults();
      return;
    }

    this._timer = setTimeout(() => {
      this._timer = null;
      this._fetch(query);
    }, DEBOUNCE_MS);
  }

  async _fetch(query) {
    const url = buildPredictiveSearchUrl(this._predictiveUrl, query, {
      sectionId: 'predictive-search',
      types: 'product,collection,page,article,query',
    });
    if (!url) {
      this._clearResults();
      return;
    }

    const controller = new AbortController();
    this._controller = controller;
    const token = this._seq.next();

    let html = '';
    try {
      const response = await fetch(url, {
        method: 'GET',
        signal: controller.signal,
      });
      if (!response.ok) {
        if (this.isConnected && this._seq.isCurrent(token)) {
          this._clearResults();
        }
        return;
      }
      html = await response.text();
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      if (this.isConnected && this._seq.isCurrent(token)) {
        this._clearResults();
      }
      return;
    } finally {
      if (this._controller === controller) {
        this._controller = null;
      }
    }

    if (!this.isConnected || !this._seq.isCurrent(token)) return;

    const doc = new DOMParser().parseFromString(html, 'text/html');
    const fetched = doc.querySelector('[data-predictive-search-results]');
    if (!fetched) {
      this._clearResults();
      return;
    }

    const count = Number(fetched.getAttribute('data-results-count') || '0');
    this._results.innerHTML = fetched.innerHTML;
    this._results.hidden = false;
    this._input.setAttribute('aria-expanded', 'true');
    this._setActive(-1);
    this._announceCount(Number.isFinite(count) ? count : 0);
  }

  disconnectedCallback() {
    this._cancelInFlight();
    super.disconnectedCallback();
  }
}

registerElement('ironwood-predictive-search', IronwoodPredictiveSearch);
