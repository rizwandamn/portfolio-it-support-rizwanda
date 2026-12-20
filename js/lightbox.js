/**
 * IT Support & Technical Portfolio
 * Module: js/lightbox.js
 * Purpose: Accessible modal lightbox for inspecting documentation gallery cards,
 *          screenshots, diagrams, and placeholder previews on projects/*.html.
 */

(function () {
  'use strict';

  function initLightbox() {
    const galleryItems = Array.from(document.querySelectorAll('[data-lightbox-item]'));

    // Exit safely if the current page has no lightbox gallery items
    if (galleryItems.length === 0) {
      return;
    }

    let activeIndex = -1;
    let lastFocusedElement = null;

    // Build modal overlay matching css/projects.css (.lightbox-overlay, .lightbox-dialog)
    const overlay = document.createElement('div');
    overlay.className = 'lightbox-overlay';
    overlay.id = 'portfolio-lightbox';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-labelledby', 'lightbox-title');
    overlay.setAttribute('aria-hidden', 'true');

    overlay.innerHTML = `
      <div class="lightbox-dialog">
        <div class="lightbox-header">
          <div>
            <span id="lightbox-counter" style="display:block;font-size:0.75rem;font-weight:600;color:#2563eb;text-transform:uppercase;letter-spacing:0.04em;"></span>
            <h3 id="lightbox-title" style="font-size:1.05rem;font-weight:700;color:#0f2342;margin:0;"></h3>
          </div>
          <button type="button" class="lightbox-close" id="lightbox-close-btn" aria-label="Close documentation preview">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        <div id="lightbox-media-container" style="margin-bottom:0.9rem;"></div>
        <p id="lightbox-caption" style="font-size:0.9rem;color:#334155;margin-bottom:1rem;"></p>
        <div style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;border-top:1px solid #e2e8f0;padding-top:0.75rem;">
          <button type="button" class="btn btn--outline-dark btn--sm" id="lightbox-prev-btn">
            &larr; Previous
          </button>
          <button type="button" class="btn btn--outline-dark btn--sm" id="lightbox-next-btn">
            Next &rarr;
          </button>
        </div>
      </div>
    `;

    document.body.appendChild(overlay);

    const titleEl = overlay.querySelector('#lightbox-title');
    const counterEl = overlay.querySelector('#lightbox-counter');
    const mediaContainer = overlay.querySelector('#lightbox-media-container');
    const captionEl = overlay.querySelector('#lightbox-caption');
    const closeBtn = overlay.querySelector('#lightbox-close-btn');
    const prevBtn = overlay.querySelector('#lightbox-prev-btn');
    const nextBtn = overlay.querySelector('#lightbox-next-btn');

    const renderItem = (index) => {
      const total = galleryItems.length;
      activeIndex = ((index % total) + total) % total;
      const item = galleryItems[activeIndex];

      const title =
        item.getAttribute('data-title') ||
        (item.querySelector('.gallery-caption-title')
          ? item.querySelector('.gallery-caption-title').textContent.trim()
          : 'Documentation Evidence');

      const caption =
        item.getAttribute('data-caption') ||
        (item.querySelector('.gallery-caption-text')
          ? item.querySelector('.gallery-caption-text').textContent.trim()
          : '');

      const explicitSrc = item.getAttribute('data-src');
      const childImg = item.querySelector('img');

      counterEl.textContent = `Evidence ${activeIndex + 1} of ${total}`;
      titleEl.textContent = title;
      captionEl.textContent = caption;
      mediaContainer.innerHTML = '';

      if (explicitSrc || (childImg && childImg.getAttribute('src'))) {
        const img = document.createElement('img');
        img.src = explicitSrc || childImg.getAttribute('src');
        img.alt = (childImg && childImg.getAttribute('alt')) || title;
        img.style.width = '100%';
        img.style.maxHeight = '62vh';
        img.style.objectFit = 'contain';
        img.style.borderRadius = '6px';
        img.style.border = '1px solid #cbd5e1';
        img.style.backgroundColor = '#f8fafc';
        mediaContainer.appendChild(img);
      } else {
        // Render existing placeholder preview cleanly until real asset is uploaded
        const previewBox = item.querySelector('.gallery-preview-box');
        if (previewBox) {
          const clone = previewBox.cloneNode(true);
          clone.style.minHeight = '240px';
          clone.style.borderRadius = '6px';
          clone.style.border = '1px dashed #94a3b8';
          mediaContainer.appendChild(clone);
        }
      }

      const singleItem = total <= 1;
      prevBtn.disabled = singleItem;
      nextBtn.disabled = singleItem;
    };

    const openLightbox = (index) => {
      lastFocusedElement = document.activeElement;
      renderItem(index);
      overlay.classList.add('is-open');
      overlay.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      closeBtn.focus();
    };

    const closeLightbox = () => {
      overlay.classList.remove('is-open');
      overlay.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
      if (lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
        lastFocusedElement.focus();
      }
    };

    galleryItems.forEach((item, index) => {
      item.style.cursor = 'pointer';
      if (!item.hasAttribute('tabindex')) {
        item.setAttribute('tabindex', '0');
      }
      if (!item.hasAttribute('role')) {
        item.setAttribute('role', 'button');
      }
      const itemTitle = item.getAttribute('data-title') || `Gallery item ${index + 1}`;
      item.setAttribute('aria-label', `Inspect documentation preview: ${itemTitle}`);

      item.addEventListener('click', () => openLightbox(index));
      item.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          openLightbox(index);
        }
      });
    });

    closeBtn.addEventListener('click', closeLightbox);
    prevBtn.addEventListener('click', () => renderItem(activeIndex - 1));
    nextBtn.addEventListener('click', () => renderItem(activeIndex + 1));

    overlay.addEventListener('click', (event) => {
      if (event.target === overlay) {
        closeLightbox();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (!overlay.classList.contains('is-open')) return;

      if (event.key === 'Escape') {
        closeLightbox();
      } else if (event.key === 'ArrowLeft') {
        renderItem(activeIndex - 1);
      } else if (event.key === 'ArrowRight') {
        renderItem(activeIndex + 1);
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLightbox);
  } else {
    initLightbox();
  }
})();