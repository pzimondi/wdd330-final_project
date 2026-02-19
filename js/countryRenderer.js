// countryRenderer.js
// builds the country cards and fills in the country detail popup

import { prettyNumber, getLanguageList, getCurrencyList, getCapitalCity } from './countriesApi.js';
import { makePlaceholder, addStaggerDelay } from './uiHelpers.js';

// takes the array of countries and builds cards for all of them
export function showCountryCards(countries, onClickFn) {
  const grid = document.getElementById('card-grid');
  if (!grid) return;

  grid.innerHTML = '';

  if (!countries.length) {
    grid.innerHTML = `
      <div class="nothing-found" role="alert">
        <span aria-hidden="true">🌐</span>
        <p>No countries found. Try a different search or region.</p>
      </div>`;
    return;
  }

  const frag = document.createDocumentFragment();
  countries.forEach(country => {
    frag.appendChild(buildCard(country, onClickFn));
  });
  grid.appendChild(frag);

  addStaggerDelay(grid.querySelectorAll('.country-card'), 45);
}

// builds a single card element for one country
function buildCard(country, onClickFn) {
  const card = document.createElement('article');
  card.className = 'country-card';
  card.tabIndex = 0;
  card.setAttribute('role', 'button');
  card.setAttribute('aria-label', `View details for ${country.name.common}`);

  const flagUrl = country.flags?.svg || country.flags?.png || makePlaceholder('🏳️');
  const capital = getCapitalCity(country);
  const pop = prettyNumber(country.population);
  const region = country.region || 'Unknown';

  card.innerHTML = `
    <div class="flag-wrap">
      <img class="flag-img-card" src="${flagUrl}" alt="Flag of ${country.name.common}" loading="lazy" width="300" height="145" />
      <div class="flag-bottom-fade" aria-hidden="true"></div>
    </div>
    <div class="hover-arrow" aria-hidden="true">
      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24"
        fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>
      </svg>
    </div>
    <div class="card-info">
      <h3 class="card-country-name">${country.name.common}</h3>
      <div class="card-details">
        <span class="card-detail-row"><span aria-hidden="true">🏛</span> ${capital}</span>
        <span class="card-detail-row"><span aria-hidden="true">👥</span> ${pop}</span>
      </div>
      <span class="region-badge">${region}</span>
    </div>
  `;

  // swap to placeholder if flag image breaks
  const img = card.querySelector('.flag-img-card');
  img.onerror = () => {
    img.src = makePlaceholder('🏳️');
    img.alt = `Flag of ${country.name.common} (unavailable)`;
  };

  card.addEventListener('click', () => onClickFn(country));
  card.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClickFn(country); }
  });

  return card;
}

// fills in the country detail popup with all the info
export function fillCountryPopup(country) {
  // flag image at the top
  const flagEl = document.getElementById('popup-flag');
  const flagSrc = country.flags?.svg || country.flags?.png || makePlaceholder('🏳️');
  flagEl.src = flagSrc;
  flagEl.alt = `Flag of ${country.name.common}`;
  flagEl.onerror = () => { flagEl.src = makePlaceholder('🏳️'); };

  // country name + official name
  document.getElementById('popup-country-name').textContent = country.name.common;
  const officialEl = document.getElementById('popup-official');
  officialEl.textContent = country.name.official !== country.name.common ? country.name.official : '';

  // info cards
  const grid = document.getElementById('info-grid');
  grid.innerHTML = '';

  const fields = [
    ['Capital',      getCapitalCity(country)],
    ['Region',       country.region || 'N/A'],
    ['Sub-region',   country.subregion || 'N/A'],
    ['Population',   prettyNumber(country.population)],
    ['Area',         country.area ? `${prettyNumber(country.area)} km²` : 'N/A'],
    ['Languages',    getLanguageList(country)],
    ['Currencies',   getCurrencyList(country)],
    ['Country Code', country.cca2 || 'N/A'],
  ];

  fields.forEach(([label, value]) => {
    const card = document.createElement('div');
    card.className = 'info-card';
    card.innerHTML = `<p class="info-label">${label}</p><p class="info-value">${value}</p>`;
    grid.appendChild(card);
  });
}