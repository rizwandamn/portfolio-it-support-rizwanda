/**
 * IT Support & Technical Portfolio
 * Module: js/project-filter.js
 * Purpose: Interactive category filtering for the 8 IT Support case study cards
 *          on pages/projects.html, with URL query parameter support (?category=...).
 */

(function () {
  'use strict';

  function initProjectFilter() {
    const filterButtons = Array.from(document.querySelectorAll('[data-filter]'));
    const projectCards = Array.from(document.querySelectorAll('[data-category]'));

    // Exit safely on pages without project filtering controls
    if (filterButtons.length === 0 || projectCards.length === 0) {
      return;
    }

    // Locate or create an accessible status counter above the project grid
    let statusEl = document.getElementById('project-filter-status');
    if (!statusEl) {
      const filterContainer = filterButtons[0].parentElement;
      if (filterContainer && filterContainer.parentElement) {
        statusEl = document.createElement('p');
        statusEl.id = 'project-filter-status';
        statusEl.setAttribute('aria-live', 'polite');
        statusEl.style.fontSize = '0.875rem';
        statusEl.style.color = 'var(--color-slate-600, #475569)';
        statusEl.style.marginTop = '0.75rem';
        filterContainer.insertAdjacentElement('afterend', statusEl);
      }
    }

    const applyFilter = (selectedCategory, updateUrl = false) => {
      const normalized = (selectedCategory || 'all').toLowerCase().trim();
      let visibleCount = 0;

      filterButtons.forEach((btn) => {
        const btnFilter = (btn.getAttribute('data-filter') || 'all').toLowerCase().trim();
        const isActive = btnFilter === normalized;
        btn.classList.toggle('active', isActive);
        btn.classList.toggle('is-active', isActive);
        btn.setAttribute('aria-pressed', String(isActive));
      });

      projectCards.forEach((card) => {
        const rawCategories = (card.getAttribute('data-category') || '').toLowerCase();
        const categories = rawCategories.split(/[\s,]+/).filter(Boolean);
        const matches = normalized === 'all' || categories.includes(normalized);

        if (matches) {
          card.hidden = false;
          card.style.display = '';
          visibleCount += 1;
        } else {
          card.hidden = true;
          card.style.display = 'none';
        }
      });

      if (statusEl) {
        statusEl.textContent = `Showing ${visibleCount} of ${projectCards.length} case studies`;
      }

      if (updateUrl && window.history && window.history.replaceState) {
        const url = new URL(window.location.href);
        if (normalized === 'all') {
          url.searchParams.delete('category');
        } else {
          url.searchParams.set('category', normalized);
        }
        window.history.replaceState({}, '', url.toString());
      }
    };

    filterButtons.forEach((button) => {
      button.addEventListener('click', () => {
        const category = button.getAttribute('data-filter') || 'all';
        applyFilter(category, true);
      });
    });

    // Check URL parameter (?category=...) on initial page load
    const params = new URLSearchParams(window.location.search);
    const initialCategory = params.get('category');
    const validFilters = filterButtons.map((b) =>
      (b.getAttribute('data-filter') || '').toLowerCase().trim()
    );

    if (initialCategory && validFilters.includes(initialCategory.toLowerCase().trim())) {
      applyFilter(initialCategory, false);
    } else {
      applyFilter('all', false);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initProjectFilter);
  } else {
    initProjectFilter();
  }
})();