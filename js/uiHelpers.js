// uiHelpers.js
// small utility functions for showing/hiding things, modals, animations etc.

export function showSpinner() {
  const el = document.getElementById('spinner');
  if (el) el.hidden = false;
}

export function hideSpinner() {
  const el = document.getElementById('spinner');
  if (el) el.hidden = true;
}

export function setStatusText(msg) {
  const el = document.getElementById('status-msg');
  if (el) el.textContent = msg;
}

export function showFoodSpinner() {
  const el = document.getElementById('food-spinner');
  if (el) el.hidden = false;
}

export function hideFoodSpinner() {
  const el = document.getElementById('food-spinner');
  if (el) el.hidden = true;
}

export function showFoodEmpty(show) {
  const el = document.getElementById('food-empty');
  if (el) el.hidden = !show;
}

export function openCountryPopup() {
  const popup = document.getElementById('country-popup');
  if (!popup) return;
  popup.hidden = false;
  document.body.style.overflow = 'hidden';
  // focus the close btn for keyboard users
  document.getElementById('close-country-popup')?.focus();
}

export function closeCountryPopup() {
  const popup = document.getElementById('country-popup');
  if (!popup) return;
  popup.hidden = true;
  document.body.style.overflow = '';
}

export function openMealPopup() {
  const popup = document.getElementById('meal-popup');
  if (!popup) return;
  popup.hidden = false;
  document.body.style.overflow = 'hidden';
  document.getElementById('close-meal-popup')?.focus();
}

export function closeMealPopup() {
  const popup = document.getElementById('meal-popup');
  if (!popup) return;
  popup.hidden = true;
  // if the country popup is still open behind it, keep body locked
  const countryPopup = document.getElementById('country-popup');
  if (countryPopup && !countryPopup.hidden) {
    document.body.style.overflow = 'hidden';
  } else {
    document.body.style.overflow = '';
  }
}

// keep tab key trapped inside a modal so users don't tab out of it
export function trapTabKey(modal, e) {
  if (e.key !== 'Tab') return;
  const tabbable = modal.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  const first = tabbable[0];
  const last = tabbable[tabbable.length - 1];
  if (e.shiftKey) {
    if (document.activeElement === first) { e.preventDefault(); last.focus(); }
  } else {
    if (document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
}

// adds animation-delay to a list of elements so they stagger in
export function addStaggerDelay(items, gapMs = 55) {
  items.forEach((el, i) => {
    el.style.animationDelay = `${i * gapMs}ms`;
  });
}

// returns an svg data url to use as a fallback when images fail
export function makePlaceholder(emoji = '?', bgColor = '#1a1e2a') {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="300" height="200" viewBox="0 0 300 200">
    <rect width="300" height="200" fill="${bgColor}"/>
    <text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle"
      font-family="sans-serif" font-size="52" fill="#444">${emoji}</text>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function setFooterYear() {
  const el = document.getElementById('yr');
  if (el) el.textContent = new Date().getFullYear();
}