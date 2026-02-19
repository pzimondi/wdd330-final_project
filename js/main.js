/**
 * main.js
 * Application entry point.
 * Imports all modules and wires together the full app.
 */

import { fetchAllCountries, searchCountriesByName, filterByRegion } from './countriesApi.js';
import { fetchMealsByArea, fetchMealById, countryToMealArea } from './mealsApi.js';
import { renderCountryCards, renderCountryDetail } from './countryRenderer.js';
import { renderMealCards, renderMealDetail } from './mealRenderer.js';
import {
  showLoading,
  hideLoading,
  setStatus,
  showMealsLoading,
  hideMealsLoading,
  setMealsEmpty,
  openCountryModal,
  closeCountryModal,
  openMealModal,
  closeMealModal,
  trapFocus,
  setFooterYear,
} from './uiHelpers.js';
import { getState, setState } from './state.js';

/* ─────────────────────────────────────────
   INITIALISATION
───────────────────────────────────────── */

/**
 * Bootstrap the application on page load.
 */
async function init() {
  setFooterYear();
  bindEventListeners();
  await loadAllCountries();
}

/* ─────────────────────────────────────────
   DATA LOADING
───────────────────────────────────────── */

/**
 * Fetch all countries from the API, store in state, and render cards.
 */
async function loadAllCountries() {
  showLoading();
  setStatus('');

  try {
    const countries = await fetchAllCountries();
    setState({ allCountries: countries, displayedCountries: countries });

    // Update the stat counter in the hero
    const statEl = document.getElementById('stat-countries');
    if (statEl) statEl.textContent = countries.length;

    renderCountryCards(countries, handleCountryClick);
    setStatus(`${countries.length} countries loaded — search or filter to explore.`);
  } catch (err) {
    setStatus('⚠️ Could not load countries. Check your connection and refresh.');
    console.error('Error loading countries:', err);
  } finally {
    hideLoading();
  }
}

/**
 * Apply the current search query and region filter, then re-render.
 */
async function applyFilters() {
  const { query, region, allCountries } = getState();
  showLoading();

  try {
    let results;

    if (query.trim().length > 0) {
      // Search via API for accurate results
      results = await searchCountriesByName(query.trim());
      // Also apply region filter to search results if one is active
      if (region) {
        results = filterByRegion(results, region);
      }
    } else {
      // No query — filter the cached full list locally
      results = filterByRegion(allCountries, region);
    }

    setState({ displayedCountries: results });
    renderCountryCards(results, handleCountryClick);

    const count = results.length;
    const queryNote = query ? ` matching "${query}"` : '';
    const regionNote = region ? ` in ${region}` : '';

    setStatus(
      count > 0
        ? `${count} ${count === 1 ? 'country' : 'countries'} found${queryNote}${regionNote}.`
        : `No countries found${queryNote}${regionNote}.`
    );
  } catch (err) {
    setStatus('⚠️ Search failed. Please try again.');
    console.error('Filter error:', err);
  } finally {
    hideLoading();
  }
}

/* ─────────────────────────────────────────
   EVENT LISTENERS
───────────────────────────────────────── */

/**
 * Bind all DOM event listeners for the app.
 */
function bindEventListeners() {
  const searchInput   = document.getElementById('country-search');
  const searchBtn     = document.getElementById('search-btn');
  const modalClose    = document.getElementById('modal-close');
  const modalOverlay  = document.getElementById('modal-overlay');
  const mealClose     = document.getElementById('meal-modal-close');
  const mealOverlay   = document.getElementById('meal-modal-overlay');
  const countryModal  = document.getElementById('country-modal');
  const mealModal     = document.getElementById('meal-modal');

  // Search button click
  if (searchBtn) {
    searchBtn.addEventListener('click', handleSearch);
  }

  // Search input — Enter key and live debounced input
  if (searchInput) {
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') handleSearch();
    });
    searchInput.addEventListener('input', debounce(() => {
      setState({ query: searchInput.value });
      applyFilters();
    }, 420));
  }

  // Region pill buttons
  const pills = document.querySelectorAll('.pill[data-region]');
  pills.forEach((pill) => {
    pill.addEventListener('click', () => {
      pills.forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      setState({ region: pill.dataset.region });
      applyFilters();
    });
  });

  // Country modal close
  if (modalClose)   modalClose.addEventListener('click', closeCountryModal);
  if (modalOverlay) modalOverlay.addEventListener('click', closeCountryModal);

  // Meal modal close
  if (mealClose)   mealClose.addEventListener('click', closeMealModal);
  if (mealOverlay) mealOverlay.addEventListener('click', closeMealModal);

  // Global keyboard handler: Escape closes active modal, Tab trapped inside
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (mealModal && !mealModal.hidden) {
        closeMealModal();
      } else if (countryModal && !countryModal.hidden) {
        closeCountryModal();
      }
    }
    // Trap focus inside whichever modal is open
    if (mealModal && !mealModal.hidden) {
      trapFocus(mealModal, e);
    } else if (countryModal && !countryModal.hidden) {
      trapFocus(countryModal, e);
    }
  });
}

/**
 * Read the search input value, update state, and apply filters.
 */
function handleSearch() {
  const searchInput = document.getElementById('country-search');
  if (!searchInput) return;
  setState({ query: searchInput.value });
  applyFilters();
}

/**
 * Handle a country card click — open detail modal and load meals.
 * @param {object} country
 */
async function handleCountryClick(country) {
  setState({ selectedCountry: country });

  // Populate country info in the modal
  renderCountryDetail(country);

  // Reset meals area
  const mealsGrid = document.getElementById('meals-grid');
  if (mealsGrid) mealsGrid.innerHTML = '';
  setMealsEmpty(false);

  // Open modal and scroll it to the top
  openCountryModal();
  const panel = document.querySelector('.modal-panel');
  if (panel) panel.scrollTop = 0;

  // Asynchronously load meals
  showMealsLoading();
  try {
    const area = countryToMealArea(country.name.common);
    if (!area) {
      hideMealsLoading();
      setMealsEmpty(true);
      return;
    }

    const meals = await fetchMealsByArea(area);
    hideMealsLoading();

    if (!meals.length) {
      setMealsEmpty(true);
      return;
    }

    renderMealCards(meals, handleMealClick);
  } catch (err) {
    hideMealsLoading();
    setMealsEmpty(true);
    console.error('Error loading meals:', err);
  }
}

/**
 * Handle a meal card click — fetch full details and open recipe modal.
 * @param {string} mealId
 */
async function handleMealClick(mealId) {
  try {
    const meal = await fetchMealById(mealId);
    if (!meal) return;

    renderMealDetail(meal);
    openMealModal();

    // Scroll meal modal to top
    const mealPanel = document.querySelector('.meal-modal-panel');
    if (mealPanel) mealPanel.scrollTop = 0;
  } catch (err) {
    console.error('Error loading meal detail:', err);
  }
}

/* ─────────────────────────────────────────
   UTILITIES
───────────────────────────────────────── */

/**
 * Debounce: delay function execution until after a pause in calls.
 * @param {Function} fn
 * @param {number} delay - milliseconds
 * @returns {Function}
 */
function debounce(fn, delay) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

/* ─────────────────────────────────────────
   START
───────────────────────────────────────── */
init();