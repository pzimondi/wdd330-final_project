/**
 * countryRenderer.js
 * Renders country cards into the grid and populates the country detail modal.
 */

import {
  formatNumber,
  getLanguages,
  getCurrencies,
  getCapital,
} from './countriesApi.js';
import { placeholderImage, staggerAnimation } from './uiHelpers.js';

/**
 * Render an array of countries as cards inside the grid element.
 * @param {Array} countries - Country objects from the REST Countries API.
 * @param {Function} onCardClick - Callback invoked with the country object when clicked.
 */
export function renderCountryCards(countries, onCardClick) {
  const grid = document.getElementById('countries-grid');
  if (!grid) return;

  grid.innerHTML = '';

  if (!countries.length) {
    grid.innerHTML = `
      <div class="empty-state" role="alert">
        <span class="empty-glyph" aria-hidden="true">🌐</span>
        <p>No countries found. Try a different search or region.</p>
      </div>`;
    return;
  }

  const fragment = document.createDocumentFragment();
  countries.forEach((country) => {
    fragment.appendChild(createCountryCard(country, onCardClick));
  });
  grid.appendChild(fragment);

  // Stagger entrance animations
  staggerAnimation(grid.querySelectorAll('.country-card'), 45);
}

/**
 * Build and return a single country card element.
 * @param {object} country
 * @param {Function} onCardClick
 * @returns {HTMLElement}
 */
function createCountryCard(country, onCardClick) {
  const card = document.createElement('article');
  card.classList.add('country-card');
  card.setAttribute('tabindex', '0');
  card.setAttribute('role', 'button');
  card.setAttribute('aria-label', `View details for ${country.name.common}`);

  const flagSrc = country.flags?.svg || country.flags?.png || placeholderImage('🏳️');
  const capital = getCapital(country);
  const population = formatNumber(country.population);
  const region = country.region || 'Unknown';

  card.innerHTML = `
    <div class="card-flag-wrap">
      <img
        class="card-flag"
        src="${flagSrc}"
        alt="Flag of ${country.name.common}"
        loading="lazy"
        width="300"
        height="145"
      />
      <div class="card-flag-fade" aria-hidden="true"></div>
    </div>
    <div class="card-arrow" aria-hidden="true">
      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24"
        fill="none" stroke="currentColor" stroke-width="2.5"
        stroke-linecap="round" stroke-linejoin="round">
        <line x1="5" y1="12" x2="19" y2="12"/>
        <polyline points="12 5 19 12 12 19"/>
      </svg>
    </div>
    <div class="card-body">
      <h3 class="card-name">${country.name.common}</h3>
      <div class="card-meta">
        <span class="card-meta-row">
          <span class="card-meta-icon" aria-hidden="true">🏛</span>
          <span>${capital}</span>
        </span>
        <span class="card-meta-row">
          <span class="card-meta-icon" aria-hidden="true">👥</span>
          <span>${population}</span>
        </span>
      </div>
      <span class="card-region-tag">${region}</span>
    </div>
  `;

  // Flag image error fallback
  const img = card.querySelector('.card-flag');
  img.addEventListener('error', () => {
    img.src = placeholderImage('🏳️');
    img.alt = `Flag of ${country.name.common} (image unavailable)`;
  });

  // Mouse click
  card.addEventListener('click', () => onCardClick(country));

  // Keyboard: Enter or Space
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onCardClick(country);
    }
  });

  return card;
}

/**
 * Populate the country detail modal with a country's full information.
 * @param {object} country
 */
export function renderCountryDetail(country) {
  // Flag image
  const flagImg = document.getElementById('modal-flag');
  const flagSrc = country.flags?.svg || country.flags?.png || placeholderImage('🏳️');
  flagImg.src = flagSrc;
  flagImg.alt = `Flag of ${country.name.common}`;
  flagImg.addEventListener('error', () => {
    flagImg.src = placeholderImage('🏳️');
  });

  // Country name heading
  document.getElementById('modal-country-name').textContent = country.name.common;

  // Official name (shown only if different from common name)
  const officialEl = document.getElementById('modal-official-name');
  if (officialEl) {
    officialEl.textContent =
      country.name.official !== country.name.common
        ? country.name.official
        : '';
  }

  // Build details grid
  const detailGrid = document.getElementById('modal-detail-list');
  detailGrid.innerHTML = '';

  const details = [
    { label: 'Capital',      value: getCapital(country) },
    { label: 'Region',       value: country.region || 'N/A' },
    { label: 'Sub-region',   value: country.subregion || 'N/A' },
    { label: 'Population',   value: formatNumber(country.population) },
    { label: 'Area',         value: country.area ? `${formatNumber(country.area)} km²` : 'N/A' },
    { label: 'Languages',    value: getLanguages(country) },
    { label: 'Currencies',   value: getCurrencies(country) },
    { label: 'Country Code', value: country.cca2 || 'N/A' },
  ];

  details.forEach(({ label, value }) => {
    const card = document.createElement('div');
    card.classList.add('detail-card');
    card.innerHTML = `
      <p class="detail-card-label">${label}</p>
      <p class="detail-card-value">${value}</p>
    `;
    detailGrid.appendChild(card);
  });
}