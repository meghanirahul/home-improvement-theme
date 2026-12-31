/**
 * component--facets.js -- IronwoodFacets
 *
 * Progressive enhancement for native Shopify storefront filtering and sorting.
 * Intercepts facet GET forms, sort selects, remove/clear chips, and pagination
 * links; fetches updated Section Rendering HTML; swaps results, active chips,
 * count, and desktop/mobile facet forms while keeping open <details> groups and
 * keyboard focus. Uses pushState/popstate, aria-live announcements, aria-busy,
 * AbortController + createSequence() stale-request protection, and falls back
 * to normal navigation on failure.
 *
 * @module component--facets
 */

import { BaseElement, registerElement } from '@ironwood/core--base-element';
import {
  buildFacetFetchUrl,
  buildFacetUrls,
  createSequence,
} from '@ironwood/core--commerce-logic';
import { partitionFacetValues } from '@ironwood/core--ui-logic';

export class IronwoodFacets extends BaseElement {
  init() {
    this._sectionId = this.getAttribute('data-section-id') || '';
    const layoutEl = this.qs('[data-filter-layout]');
    this._layout = (layoutEl && layoutEl.getAttribute('data-filter-layout')) || this.getAttribute('data-filter-layout') || 'sidebar';
    this._liveRegion = this.qs('[data-facets-live]');
    this._seq = createSequence();
    this._controller = null;
    this._expandedLists = new Set();

    if (!this._sectionId) return;

    this._applyListLimits();

    this.on(this, 'change', (e) => {
      const sortForm = e.target.closest('form[data-facets-sort-form]');
      if (sortForm && this.contains(sortForm) && e.target.matches('[data-facet-sort]')) {
        this._submitForm(sortForm, { focusId: e.target.id || '' });
        return;
      }
      const form = e.target.closest('form[data-facets-form]');
      if (!form || !this.contains(form)) return;
      if (!e.target.matches('[data-facet-input], [data-facet-sort]')) return;
      this._submitForm(form, { focusId: e.target.id || '' });
    });

    this.on(this, 'submit', (e) => {
      const form = e.target.closest('form[data-facets-form]');
      if (!form || !this.contains(form)) return;
      e.preventDefault();
      const focusId = document.activeElement && document.activeElement.id ? document.activeElement.id : '';
      this._submitForm(form, { focusId, closeDrawer: form.getAttribute('data-facets-context') === 'mobile' });
    });

    this.on(this, 'click', (e) => {
      const toggleBtn = e.target.closest('button[data-facets-toggle]');
      if (toggleBtn && this.contains(toggleBtn)) {
        e.preventDefault();
        const key = this._listKey(toggleBtn);
        if (!key) return;
        if (this._expandedLists.has(key)) {
          this._expandedLists.delete(key);
        } else {
          this._expandedLists.add(key);
        }
        this._applyListLimits();
        return;
      }

      const link = e.target.closest('a[data-facet-remove], a[data-facet-clear], .pagination a[href]');
      if (!link || !this.contains(link)) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;

      const href = link.getAttribute('href') || '';
      const urls = buildFacetFetchUrl(href, this._sectionId);
      if (!urls) return;

      e.preventDefault();
      const isPagination = Boolean(link.closest('.pagination'));
      this._load(urls.browserUrl, urls.fetchUrl, {
        push: true,
        focusFallback: isPagination ? 'results' : 'trigger',
      });
    });

    this.on(window, 'popstate', () => {
      const urls = buildFacetFetchUrl(window.location.href, this._sectionId);
      if (!urls) return;
      this._load(urls.browserUrl, urls.fetchUrl, { push: false });
    });

    if (this._layout === 'horizontal') {
      this.on(document, 'click', (e) => {
        const insideGroup = e.target.closest('.facets-layout--horizontal .facets__sidebar details[data-facet-group]');
        if (insideGroup && this.contains(insideGroup)) {
          if (e.target.closest('summary')) {
            this._closeHorizontalDropdowns(insideGroup);
          }
          return;
        }
        this._closeHorizontalDropdowns(null);
      });

      this.on(document, 'keydown', (e) => {
        if (e.key !== 'Escape') return;
        const openGroups = [...this.qsa('.facets-layout--horizontal .facets__sidebar details[data-facet-group][open]')];
        if (openGroups.length === 0) return;
        const activeGroup = document.activeElement
          ? document.activeElement.closest('details[data-facet-group]')
          : null;
        this._closeHorizontalDropdowns(null);
        if (activeGroup && this.contains(activeGroup)) {
          const summary = activeGroup.querySelector('summary');
          if (summary && typeof summary.focus === 'function') {
            summary.focus({ preventScroll: true });
          }
        }
      });
    }
  }

  _closeHorizontalDropdowns(exceptGroup) {
    for (const details of this.qsa('.facets-layout--horizontal .facets__sidebar details[data-facet-group][open]')) {
      if (exceptGroup && details === exceptGroup) continue;
      details.open = false;
    }
  }

  _submitForm(form, { focusId = '', closeDrawer = false } = {}) {
    const action = form.getAttribute('action') || window.location.pathname;
    const urls = buildFacetUrls(action, new FormData(form), this._sectionId);
    if (!urls) return;
    if (closeDrawer) {
      const drawer = this.qs('ironwood-drawer');
      if (drawer && typeof drawer.close === 'function') {
        drawer.close();
      }
    }
    this._load(urls.browserUrl, urls.fetchUrl, { push: true, focusId });
  }

  _captureOpenGroups() {
    const state = new Map();
    for (const form of this.qsa('form[data-facets-form]')) {
      const ctx = form.getAttribute('data-facets-context') || 'desktop';
      const openKeys = new Set();
      for (const details of form.querySelectorAll('details[data-facet-group]')) {
        if (details.open) {
          openKeys.add(details.getAttribute('data-facet-group') || '');
        }
      }
      state.set(ctx, openKeys);
    }
    return state;
  }

  _restoreOpenGroups(state) {
    for (const form of this.qsa('form[data-facets-form]')) {
      const ctx = form.getAttribute('data-facets-context') || 'desktop';
      const openKeys = state.get(ctx);
      if (!openKeys) continue;
      for (const details of form.querySelectorAll('details[data-facet-group]')) {
        const key = details.getAttribute('data-facet-group') || '';
        details.open = openKeys.has(key);
      }
    }
  }

  async _load(browserUrl, fetchUrl, { push = true, focusId = '', focusFallback = '' } = {}) {
    if (this._controller) {
      this._controller.abort();
    }
    const controller = new AbortController();
    this._controller = controller;
    const token = this._seq.next();

    const resultsEl = this.qs('[data-facets-results]');
    if (resultsEl) {
      resultsEl.setAttribute('aria-busy', 'true');
    }

    let html = '';
    try {
      const response = await fetch(fetchUrl, {
        method: 'GET',
        signal: controller.signal,
      });
      if (!response.ok) {
        if (this._seq.isCurrent(token)) {
          window.location.assign(browserUrl);
        }
        return;
      }
      html = await response.text();
    } catch (err) {
      if (err && err.name === 'AbortError') return;
      if (this._seq.isCurrent(token)) {
        window.location.assign(browserUrl);
      }
      return;
    } finally {
      if (this._controller === controller) {
        this._controller = null;
      }
      if (this._seq.isCurrent(token) && resultsEl) {
        resultsEl.removeAttribute('aria-busy');
      }
    }

    if (!this.isConnected || !this._seq.isCurrent(token)) return;

    const doc = new DOMParser().parseFromString(html, 'text/html');
    const nextResults = doc.querySelector('[data-facets-results]');
    const currentResults = this.qs('[data-facets-results]');
    if (!nextResults || !currentResults) {
      window.location.assign(browserUrl);
      return;
    }

    const openState = this._captureOpenGroups();

    currentResults.innerHTML = nextResults.innerHTML;
    currentResults.removeAttribute('aria-busy');

    const nextActive = doc.querySelector('[data-facets-active]');
    const currentActive = this.qs('[data-facets-active]');
    if (nextActive && currentActive) {
      currentActive.innerHTML = nextActive.innerHTML;
      currentActive.hidden = nextActive.hasAttribute('hidden');
    }

    const nextCount = doc.querySelector('[data-facets-count]');
    const currentCount = this.qs('[data-facets-count]');
    if (nextCount && currentCount) {
      currentCount.innerHTML = nextCount.innerHTML;
      if (this._liveRegion) {
        this._liveRegion.textContent = nextCount.textContent.trim();
      }
    }

    const nextTriggerLabel = doc.querySelector('[data-facets-trigger-label]');
    const currentTriggerLabel = this.qs('[data-facets-trigger-label]');
    if (nextTriggerLabel && currentTriggerLabel) {
      currentTriggerLabel.innerHTML = nextTriggerLabel.innerHTML;
    }

    const nextSortForm = doc.querySelector('form[data-facets-sort-form]');
    const currentSortForm = this.qs('form[data-facets-sort-form]');
    if (nextSortForm && currentSortForm) {
      currentSortForm.innerHTML = nextSortForm.innerHTML;
    }

    for (const currentForm of this.qsa('form[data-facets-form]')) {
      const ctx = currentForm.getAttribute('data-facets-context') || 'desktop';
      const nextForm = doc.querySelector(`form[data-facets-form][data-facets-context="${CSS.escape(ctx)}"]`);
      if (nextForm) {
        currentForm.innerHTML = nextForm.innerHTML;
      }
    }

    this._restoreOpenGroups(openState);
    this._applyListLimits();
    this._stripSectionParamsFromLinks();

    const sidebar = this.qs('.facets__sidebar');
    if (sidebar) sidebar.scrollTop = 0;

    if (push) {
      window.history.pushState({}, '', browserUrl);
    }

    if (focusId) {
      const el = document.getElementById(focusId);
      if (el && typeof el.focus === 'function') {
        el.focus({ preventScroll: true });
        return;
      }
    }
    if (focusFallback === 'results') {
      currentResults.setAttribute('tabindex', '-1');
      currentResults.focus({ preventScroll: false });
      currentResults.removeAttribute('tabindex');
    } else if (focusFallback === 'trigger') {
      const firstChip = this.qs('a[data-facet-remove]') || this.qs('[data-dialog-open]') || currentResults;
      if (firstChip && typeof firstChip.focus === 'function') {
        firstChip.focus({ preventScroll: true });
      }
    }
  }

  _listKey(el) {
    const form = el.closest('form[data-facets-form]');
    const group = el.closest('details[data-facet-group]');
    if (!form || !group) return '';
    return `${form.getAttribute('data-facets-context') || 'desktop'}:${group.getAttribute('data-facet-group') || ''}`;
  }

  _applyListLimits() {
    for (const list of this.qsa('ul[data-facets-list]')) {
      const group = list.closest('details[data-facet-group]');
      const toggleBtn = group ? group.querySelector('button[data-facets-toggle]') : null;
      const items = [...list.querySelectorAll('li[data-facet-item]')];
      const limit = parseInt(list.getAttribute('data-facets-limit') || '8', 10) || 8;
      const key = this._listKey(list);
      const expanded = key ? this._expandedLists.has(key) : false;

      const state = partitionFacetValues(
        items.map((li) => ({ active: li.getAttribute('data-facet-active') === 'true' || Boolean(li.querySelector('input:checked')) })),
        { limit, expanded }
      );
      const hiddenSet = new Set(state.hiddenIndices);
      items.forEach((li, idx) => {
        li.hidden = hiddenSet.has(idx);
      });

      if (toggleBtn) {
        if (!state.showToggle) {
          toggleBtn.hidden = true;
          toggleBtn.setAttribute('aria-expanded', 'false');
        } else {
          toggleBtn.hidden = false;
          toggleBtn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
          const moreTpl = toggleBtn.getAttribute('data-label-more') || 'Show __COUNT__ more';
          const lessLabel = toggleBtn.getAttribute('data-label-less') || 'Show less';
          toggleBtn.textContent = expanded
            ? lessLabel
            : moreTpl.replace('__COUNT__', String(state.hiddenCount));
        }
      }
    }
  }

  _stripSectionParamsFromLinks() {
    for (const link of this.qsa('a[data-facet-remove], a[data-facet-clear], .pagination a[href]')) {
      const href = link.getAttribute('href') || '';
      if (!href.includes('section_id=')) continue;
      const urls = buildFacetFetchUrl(href, this._sectionId);
      if (urls) {
        link.setAttribute('href', urls.browserUrl);
      }
    }
  }

  disconnectedCallback() {
    if (this._controller) {
      this._controller.abort();
      this._controller = null;
    }
    super.disconnectedCallback();
  }
}

registerElement('ironwood-facets', IronwoodFacets);
