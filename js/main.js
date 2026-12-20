/**
 * IT Support & Technical Portfolio
 * Module: js/main.js
 * Purpose: Smooth anchor scrolling with sticky header offset, Back-to-Top button,
 *          interactive project cards, static contact form validation feedback,
 *          and safe Lucide icon initialization.
 */

(function () {
  'use strict';

  function initMain() {
    initLucideIcons();
    initSmoothScrolling();
    initBackToTopButton();
    initInteractiveProjectCards();
    initContactFormFeedback();
  }

  // 1. Safe Lucide Icon Initialization
  function initLucideIcons() {
    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  // 2. Smooth Scrolling for Same-Page Hash Links
  function initSmoothScrolling() {
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    const header = document.querySelector('.site-header');

    anchorLinks.forEach((anchor) => {
      anchor.addEventListener('click', (event) => {
        const targetId = anchor.getAttribute('href');
        if (!targetId || targetId === '#' || targetId === '#main-content') {
          return;
        }

        const targetEl = document.querySelector(targetId);
        if (!targetEl) return;

        event.preventDefault();
        const headerOffset = header ? header.offsetHeight + 16 : 80;
        const elementTop = targetEl.getBoundingClientRect().top + window.scrollY;
        const scrollTarget = Math.max(0, elementTop - headerOffset);

        window.scrollTo({
          top: scrollTarget,
          behavior: 'smooth'
        });

        if (window.history && window.history.pushState) {
          window.history.pushState(null, '', targetId);
        }
      });
    });
  }

  // 3. Accessible Back-to-Top Floating Button
  function initBackToTopButton() {
    let backToTopBtn = document.getElementById('back-to-top');

    if (!backToTopBtn) {
      backToTopBtn = document.createElement('button');
      backToTopBtn.type = 'button';
      backToTopBtn.id = 'back-to-top';
      backToTopBtn.className = 'back-to-top';
      backToTopBtn.setAttribute('aria-label', 'Back to top of page');
      backToTopBtn.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <polyline points="18 15 12 9 6 15"></polyline>
        </svg>
      `;

      // Self-contained base styles so button renders cleanly across all pages
      Object.assign(backToTopBtn.style, {
        position: 'fixed',
        right: '1.25rem',
        bottom: '1.25rem',
        width: '44px',
        height: '44px',
        borderRadius: '8px',
        border: '1px solid rgba(255, 255, 255, 0.16)',
        backgroundColor: '#0f2342',
        color: '#ffffff',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 8px 20px rgba(8, 18, 32, 0.22)',
        cursor: 'pointer',
        opacity: '0',
        visibility: 'hidden',
        transform: 'translateY(8px)',
        transition: 'opacity 0.2s ease, transform 0.2s ease, background-color 0.2s ease, visibility 0.2s ease',
        zIndex: '950'
      });

      backToTopBtn.addEventListener('mouseenter', () => {
        backToTopBtn.style.backgroundColor = '#2563eb';
      });
      backToTopBtn.addEventListener('mouseleave', () => {
        backToTopBtn.style.backgroundColor = '#0f2342';
      });

      document.body.appendChild(backToTopBtn);
    }

    const toggleVisibility = () => {
      const shouldShow = window.scrollY > 360;
      backToTopBtn.style.opacity = shouldShow ? '1' : '0';
      backToTopBtn.style.visibility = shouldShow ? 'visible' : 'hidden';
      backToTopBtn.style.transform = shouldShow ? 'translateY(0)' : 'translateY(8px)';
    };

    toggleVisibility();
    window.addEventListener('scroll', toggleVisibility, { passive: true });

    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
  }

  // 4. Interactive Project Cards (Full-Card Click Target)
  function initInteractiveProjectCards() {
    const cards = document.querySelectorAll('.project-card');

    cards.forEach((card) => {
      const primaryLink = card.querySelector('a[href]');
      if (!primaryLink) return;

      card.style.cursor = 'pointer';

      card.addEventListener('click', (event) => {
        // Do not hijack clicks on links, buttons, or highlighted text selection
        if (event.target.closest('a, button')) return;
        const selectedText = window.getSelection ? window.getSelection().toString() : '';
        if (selectedText.length > 0) return;

        window.location.href = primaryLink.href;
      });
    });
  }

  // 5. Static Contact Form Validation & Honest Notice (No Backend)
  function initContactFormFeedback() {
    const contactForm = document.getElementById('contact-form');
    if (!contactForm) return;

    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();

      const nameInput = contactForm.querySelector('[name="name"], #contact-name');
      const emailInput = contactForm.querySelector('[name="email"], #contact-email');
      const messageInput = contactForm.querySelector('[name="message"], #contact-message');

      const nameVal = nameInput ? nameInput.value.trim() : '';
      const emailVal = emailInput ? emailInput.value.trim() : '';
      const messageVal = messageInput ? messageInput.value.trim() : '';

      let feedbackEl = document.getElementById('contact-form-feedback');
      if (!feedbackEl) {
        feedbackEl = document.createElement('div');
        feedbackEl.id = 'contact-form-feedback';
        feedbackEl.setAttribute('role', 'status');
        feedbackEl.setAttribute('aria-live', 'polite');
        feedbackEl.style.marginTop = '1rem';
        feedbackEl.style.padding = '0.85rem 1rem';
        feedbackEl.style.borderRadius = '6px';
        feedbackEl.style.fontSize = '0.875rem';
        contactForm.appendChild(feedbackEl);
      }

      if (!nameVal || !emailVal || !messageVal) {
        feedbackEl.style.backgroundColor = '#fef2f2';
        feedbackEl.style.border = '1px solid #fecaca';
        feedbackEl.style.color = '#991b1b';
        feedbackEl.textContent =
          'Please complete your Name, Email, and Message before submitting.';
        return;
      }

      feedbackEl.style.backgroundColor = '#eff6ff';
      feedbackEl.style.border = '1px solid #bfdbfe';
      feedbackEl.style.color = '#1e3a8a';
      feedbackEl.textContent =
        'Static Portfolio Notice: Form validation passed, but this GitHub Pages site has no backend mail server. Please reach out directly via the listed Email or LinkedIn contact links.';
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initMain);
  } else {
    initMain();
  }
})();