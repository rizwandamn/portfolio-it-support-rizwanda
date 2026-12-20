/**
 * IT Support & Technical Portfolio
 * Module: js/navigation.js
 * Purpose: Responsive mobile menu toggle, keyboard/outside-click dismissal,
 *          sticky header scroll state, and active navigation link highlighting.
 */

(function () {
  'use strict';

  function initNavigation() {
    const header = document.querySelector('.site-header');
    const navToggle = document.getElementById('nav-toggle');
    const siteNav = document.getElementById('site-nav');
    const navLinks = document.querySelectorAll('.site-nav .nav-link');

    // 1. Mobile Menu Toggle
    if (navToggle && siteNav) {
      const setMenuState = (isOpen) => {
        navToggle.setAttribute('aria-expanded', String(isOpen));
        siteNav.classList.toggle('is-open', isOpen);
        siteNav.classList.toggle('open', isOpen);
        document.body.classList.toggle('nav-open', isOpen);
      };

      navToggle.addEventListener('click', () => {
        const currentlyOpen = navToggle.getAttribute('aria-expanded') === 'true';
        setMenuState(!currentlyOpen);
      });

      // Close mobile menu when a navigation link is clicked
      navLinks.forEach((link) => {
        link.addEventListener('click', () => {
          if (window.innerWidth <= 768) {
            setMenuState(false);
          }
        });
      });

      // Close mobile menu when clicking outside the header
      document.addEventListener('click', (event) => {
        const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
        if (!isOpen) return;
        if (header && !header.contains(event.target)) {
          setMenuState(false);
        }
      });

      // Close mobile menu on Escape key and return focus to toggle button
      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
          setMenuState(false);
          navToggle.focus();
        }
      });

      // Reset menu state when resizing to desktop breakpoint
      window.addEventListener('resize', () => {
        if (window.innerWidth > 768 && navToggle.getAttribute('aria-expanded') === 'true') {
          setMenuState(false);
        }
      });
    }

    // 2. Active Navigation State Synchronization
    highlightActiveNavLink(navLinks);

    // 3. Sticky Header Scroll Elevation
    if (header) {
      const updateHeaderScroll = () => {
        header.classList.toggle('is-scrolled', window.scrollY > 12);
      };
      updateHeaderScroll();
      window.addEventListener('scroll', updateHeaderScroll, { passive: true });
    }
  }

  function highlightActiveNavLink(navLinks) {
    if (!navLinks || navLinks.length === 0) return;

    const pathname = window.location.pathname.replace(/\\/g, '/');
    const inProjectsSubdir = pathname.includes('/projects/');
    const currentFile = pathname.split('/').pop() || 'index.html';

    navLinks.forEach((link) => {
      const href = link.getAttribute('href') || '';
      const linkFile = href.split('/').pop() || 'index.html';

      let isMatch = false;
      if (inProjectsSubdir && linkFile === 'projects.html') {
        isMatch = true;
      } else if (!inProjectsSubdir && linkFile === currentFile) {
        isMatch = true;
      }

      if (isMatch) {
        link.classList.add('active');
        link.setAttribute('aria-current', 'page');
      } else {
        link.classList.remove('active');
        link.removeAttribute('aria-current');
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNavigation);
  } else {
    initNavigation();
  }
})();