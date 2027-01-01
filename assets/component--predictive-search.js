/**
 * component--predictive-search.js -- IronwoodPredictiveSearch
 *
 * Progressive enhancement inside the header search dialog (P5/D2 + P6/A3).
 * Fetches Section Rendering markup from routes.predictive_search_url with
 * debounce, short-TTL caching (core--cache), AbortController, and sequence
 * stale protection. Highlights matched text safely via text nodes + <mark>.
 * Shows merchant popular searches and up to 5 privacy-gated recent searches
 * (core--storage + core--privacy) with a Clear control when input is empty.
 *
 * @module component--predictive-search
 */

import { BaseElement, registerElement } from '@ironwood/core--base-element';
import { createCache } from '@ironwood/core--cache';
import {
  buildPredictiveSearchUrl,
  createSequence,
} from '@ironwood/core--commerce-logic';
import { canPersistNonEssential } from '@ironwood/core--privacy';
import { createStore } from '@ironwood/core--storage';
import {
  highlightMatchSegments,
  parsePopularSearches,
  pushRecentTerm,
} from '@ironwood/core--ui-logic';

const DEBOUNCE_MS = 250;
const CACHE_TTL_MS = 60000;
const MAX_RECENT = 5;
const RECENT_KEY = 'terms';

const _cache = createCache({
  ttl: CACHE_TTL_MS,
  maxEntries: 20,
  localeAware: true,
});

function _getRecentStore() {
  return createStore('recent-searches', {
    type: 'local',
    version: 1,
    maxEntries: 5,
    validator: Array.isArray,
  });
}

export class IronwoodPredictiveSearch extends BaseElement {
  init() {
    this._predictiveUrl = this.getAttribute('data-predictive-url') || '';
    this._searchUrl = this.getAttribute('data-search-url') || '/search';
    this._popular = parsePopularSearches(this.getAttribute('data-popular-searches') || '');
    this._labelPopular = this.getAttribute('data-label-popular') || '';
    this._labelRecent = this.getAttribute('data-label-recent') || '';
    this._labelClearRecent = this.getAttribute('data-label-clear-recent') || '';
    this._labelOne = this.getAttribute('data-results-label-one') || '';
    this._labelOther = this.getAttribute('data-results-label-other') || '';
    this._input = this.qs('[data-predictive-input]');
    this._clearBtn = this.qs('[data-predictive-clear]');
    this._results = this.qs('[data-predictive-results]');
    this._panel = this.closest('.predictive-search__panel-wrap');
    this._live = this.qs('[data-predictive-live]');
    this._form = this.qs('form');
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
      this._renderEmptySuggestions();
      requestAnimationFrame(() => {
        if (this.isConnected && this._input) {
          this._input.focus({ preventScroll: true });
        }
      });
    });

    if (this._form) {
      this.on(this._form, 'submit', () => {
        this._saveRecent(this._input.value);
      });
    }

    this.on(this._results, 'click', (e) => {
      const clearBtn = e.target.closest('[data-predictive-clear-recent]');
      if (clearBtn && this._results.contains(clearBtn)) {
        e.preventDefault();
        this._clearRecent();
        return;
      }
      const link = e.target.closest('a[href]');
      if (link && this._results.contains(link)) {
        const term = link.getAttribute('data-search-term') || this._input.value;
        this._saveRecent(term);
      }
    });

    this.on(this._input, 'input', () => {
      this._syncClear();
      this._scheduleFetch();
    });

    if (this._clearBtn) {
      this._syncClear();
      this.on(this._clearBtn, 'click', () => {
        this._input.value = '';
        this._syncClear();
        this._renderEmptySuggestions();
        this._input.focus({ preventScroll: true });
      });
    }

    if (window.visualViewport && this._panel) {
      const syncViewport = () => {
        if (!this._dialog?.isOpen) return;
        if (!window.matchMedia('(max-width: 749px)').matches) {
          this._panel.style.maxBlockSize = '';
          this._panel.style.blockSize = '';
          return;
        }
        const h = Math.round(window.visualViewport.height * 0.96);
        this._panel.style.maxBlockSize = `${h}px`;
        this._panel.style.blockSize = `${h}px`;
      };
      this.on(window.visualViewport, 'resize', syncViewport);
    }

    this.on(this._input, 'focus', () => {
      if (!this._input.value.trim()) {
        this._renderEmptySuggestions();
      }
    });

    this.on(this._input, 'keydown', (e) => {
      this._handleKeydown(e);
    });
  }

  _syncClear() {
    if (!this._clearBtn || !this._input) return;
    this._clearBtn.hidden = !this._input.value;
  }

  _readRecent() {
    if (!canPersistNonEssential()) return [];
    const saved = _getRecentStore().getItem(RECENT_KEY);
    if (!Array.isArray(saved)) return [];
    return saved.filter((t) => typeof t === 'string' && t.trim() !== '').slice(0, MAX_RECENT);
  }

  _saveRecent(term) {
    if (!canPersistNonEssential()) return;
    const next = pushRecentTerm(this._readRecent(), term, MAX_RECENT);
    if (next.length > 0) {
      _getRecentStore().setItem(RECENT_KEY, next);
    }
  }

  _clearRecent() {
    try {
      _getRecentStore().removeItem(RECENT_KEY);
    } catch (_) {
      // ignore storage errors
    }
    this._renderEmptySuggestions();
    if (this._input) this._input.focus({ preventScroll: true });
  }

  _buildTermItem(term, idx) {
    const li = document.createElement('li');
    li.id = `predictive-search-term-${idx}`;
    li.className = 'predictive-search__option';
    li.setAttribute('role', 'option');
    li.setAttribute('aria-selected', 'false');

    const a = document.createElement('a');
    a.className = 'predictive-search__link';
    a.tabIndex = -1;
    const sep = this._searchUrl.includes('?') ? '&' : '?';
    a.href = `${this._searchUrl}${sep}q=${encodeURIComponent(term)}`;
    a.setAttribute('data-search-term', term);

    const span = document.createElement('span');
    span.className = 'predictive-search__title';
    span.textContent = term;
    a.appendChild(span);
    li.appendChild(a);
    return li;
  }

  _renderEmptySuggestions() {
    const recent = this._readRecent();
    const popular = this._popular;
    if (recent.length === 0 && popular.length === 0) {
      this._clearResults();
      return;
    }

    const list = document.createElement('ul');
    list.id = 'predictive-search-listbox';
    list.className = 'predictive-search__list';
    list.setAttribute('role', 'listbox');
    let idx = 0;

    if (recent.length > 0) {
      const header = document.createElement('li');
      header.className = 'predictive-search__group-row';
      header.setAttribute('role', 'presentation');

      const label = document.createElement('span');
      label.className = 'predictive-search__group-label';
      label.textContent = this._labelRecent;
      header.appendChild(label);

      const clearBtn = document.createElement('button');
      clearBtn.type = 'button';
      clearBtn.className = 'predictive-search__clear-btn';
      clearBtn.setAttribute('data-predictive-clear-recent', '');
      clearBtn.textContent = this._labelClearRecent;
      header.appendChild(clearBtn);

      list.appendChild(header);
      for (const term of recent) {
        list.appendChild(this._buildTermItem(term, ++idx));
      }
    }

    if (popular.length > 0) {
      const label = document.createElement('li');
      label.className = 'predictive-search__group-label';
      label.setAttribute('role', 'presentation');
      label.textContent = this._labelPopular;
      list.appendChild(label);
      for (const term of popular) {
        list.appendChild(this._buildTermItem(term, ++idx));
      }
    }

    this._results.replaceChildren(list);
    this._results.hidden = false;
    this._input.setAttribute('aria-expanded', 'true');
    this._setActive(-1);
  }

  _highlightMatches(query) {
    const titles = this._results.querySelectorAll('.predictive-search__title');
    for (const el of titles) {
      const raw = el.textContent || '';
      const segments = highlightMatchSegments(raw, query);
      if (segments.length === 0) continue;
      const frag = document.createDocumentFragment();
      for (const seg of segments) {
        if (seg.match) {
          const mark = document.createElement('mark');
          mark.className = 'predictive-search__mark';
          mark.textContent = seg.text;
          frag.appendChild(mark);
        } else {
          frag.appendChild(document.createTextNode(seg.text));
        }
      }
      el.replaceChildren(frag);
    }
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

  _applyResults(html, count, query) {
    this._results.innerHTML = html;
    this._highlightMatches(query);
    this._results.hidden = false;
    this._input.setAttribute('aria-expanded', 'true');
    this._setActive(-1);
    this._announceCount(Number.isFinite(count) ? count : 0);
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
          this._saveRecent(link.getAttribute('data-search-term') || this._input.value);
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
      } else if (this._dialog && typeof this._dialog.close === 'function') {
        e.preventDefault();
        e.stopPropagation();
        this._dialog.close();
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
      this._renderEmptySuggestions();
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

    const cached = _cache.get(url);
    if (cached && typeof cached.html === 'string') {
      this._applyResults(cached.html, cached.count, query);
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
    const payload = { html: fetched.innerHTML, count: Number.isFinite(count) ? count : 0 };
    _cache.set(url, payload);
    this._applyResults(payload.html, payload.count, query);
  }

  disconnectedCallback() {
    this._cancelInFlight();
    super.disconnectedCallback();
  }
}

registerElement('ironwood-predictive-search', IronwoodPredictiveSearch);
