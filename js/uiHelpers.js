/**
 * uiHelpers.js
 * Utility functions for UI updates, modals, loading states, and animations.
 */

/** Show the main loading indicator. */
export function showLoading() {
  const el = document.getElementById('loading');
  if (el) el.hidden = false;
}

/** Hide the main loading indicator. */
export function hideLoading() {
  const el = document.getElementById('loading');
  if (el) el.hidden = true;
}

/**
 * Set the status message text.
 * @param {string} msg
 */
export function setStatus(msg) {
  const el = document.getElementById('status-message');
  if (el) el.textContent = msg;
}

/** Clear the status message. */
export function clearStatus() {
  setStatus('');
}

/** Show the meals loading indicator inside the country modal. */
export function showMealsLoading() {
  const el = document.getElementById('meals-loading');
  if (el) el.hidden = false;
}

/** Hide the meals loading indicator. */
export function hideMealsLoading() {
  const el = document.getElementById('meals-loading');
  if (el) el.hidden = true;
}

/**
 * Show or hide the "no meals found" empty message.
 * @param {boolean} visible
 */
export function setMealsEmpty(visible) {
  const el = document.getElementById('meals-empty');
  if (el) el.hidden = !visible;
}

/** Open the country detail modal and lock body scroll. */
export function openCountryModal() {
  const modal = document.getElementById('country-modal');
  if (!modal) return;
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  const closeBtn = document.getElementById('modal-close');
  if (closeBtn) closeBtn.focus();
}

/** Close the country detail modal and restore body scroll. */
export function closeCountryModal() {
  const modal = document.getElementById('country-modal');
  if (!modal) return;
  modal.hidden = true;
  document.body.style.overflow = '';
}

/** Open the meal detail modal. */
export function openMealModal() {
  const modal = document.getElementById('meal-modal');
  if (!modal) return;
  modal.hidden = false;
  document.body.style.overflow = 'hidden';
  const closeBtn = document.getElementById('meal-modal-close');
  if (closeBtn) closeBtn.focus();
}

/** Close the meal detail modal. */
export function closeMealModal() {
  const modal = document.getElementById('meal-modal');
  if (!modal) return;
  modal.hidden = true;
  // Keep body locked if the country modal is still open
  const countryModal = document.getElementById('country-modal');
  if (countryModal && !countryModal.hidden) {
    document.body.style.overflow = 'hidden';
  } else {
    document.body.style.overflow = '';
  }
}

/**
 * Trap keyboard focus within a modal for accessibility.
 * @param {HTMLElement} modal
 * @param {KeyboardEvent} e
 */
export function trapFocus(modal, e) {
  const focusable = modal.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  if (e.key !== 'Tab') return;
  if (e.shiftKey) {
    if (document.activeElement === first) {
      e.preventDefault();
      last.focus();
    }
  } else {
    if (document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
}

/**
 * Apply staggered animation-delay to a list of elements.
 * @param {NodeList|Array} elements
 * @param {number} baseDelay - ms between each element
 */
export function staggerAnimation(elements, baseDelay = 55) {
  elements.forEach((el, i) => {
    el.style.animationDelay = `${i * baseDelay}ms`;
  });
}

/**
 * Generate an SVG placeholder image as a data URL.
 * Used as a fallback when flag or meal images fail to load.
 * @param {string} label - Emoji or text to display
 * @param {string} [bg] - Background fill color
 * @returns {string} SVG data URL
 */
export function placeholderImage(label = '?', bg = '#1a1e2a') {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200">
    <rect width="300" height="200" fill="${bg}"/>
    <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle"
      font-family="sans-serif" font-size="52" fill="#444">${label}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** Set the footer copyright year dynamically. */
export function setFooterYear() {
  const el = document.getElementById('footer-year');
  if (el) el.textContent = new Date().getFullYear();
}