// main.js
// entry point - this is where everything gets connected

import { getAllCountries, searchByName, filterCountriesByRegion } from './countriesApi.js';
import { getMealsByArea, getMealDetails, getAreaForCountry } from './mealsApi.js';
import { showCountryCards, fillCountryPopup } from './countryRenderer.js';
import { showMealCards, fillRecipePopup } from './mealRenderer.js';
import {
  showSpinner, hideSpinner, setStatusText,
  showFoodSpinner, hideFoodSpinner, showFoodEmpty,
  openCountryPopup, closeCountryPopup,
  openMealPopup, closeMealPopup,
  trapTabKey, setFooterYear,
} from './uiHelpers.js';
import { updateState, readState } from './state.js';

// kick things off when the page loads
async function init() {
  setFooterYear();
  setupListeners();
  await loadCountries();
}

// ---- data loading ----

async function loadCountries() {
  showSpinner();
  setStatusText('');
  try {
    const countries = await getAllCountries();
    updateState({ allCountries: countries, visibleCountries: countries });

    // update the big number in the hero
    const counter = document.getElementById('stat-countries');
    if (counter) counter.textContent = countries.length;

    showCountryCards(countries, handleCardClick);
    setStatusText(`${countries.length} countries loaded — search or filter to explore.`);
  } catch (err) {
    setStatusText('⚠️ Could not load countries. Check your connection and try refreshing.');
    console.error(err);
  } finally {
    hideSpinner();
  }
}

async function runFilters() {
  const { searchQuery, activeRegion, allCountries } = readState();
  showSpinner();

  try {
    let results;

    if (searchQuery.trim()) {
      // search via API when there's a query
      results = await searchByName(searchQuery.trim());
      if (activeRegion) results = filterCountriesByRegion(results, activeRegion);
    } else {
      // otherwise just filter the cached list locally
      results = filterCountriesByRegion(allCountries, activeRegion);
    }

    updateState({ visibleCountries: results });
    showCountryCards(results, handleCardClick);

    const count = results.length;
    const qNote = searchQuery ? ` matching "${searchQuery}"` : '';
    const rNote = activeRegion ? ` in ${activeRegion}` : '';
    setStatusText(
      count > 0
        ? `${count} ${count === 1 ? 'country' : 'countries'} found${qNote}${rNote}.`
        : `Nothing found${qNote}${rNote}.`
    );
  } catch (err) {
    setStatusText('⚠️ Search failed — please try again.');
    console.error(err);
  } finally {
    hideSpinner();
  }
}

// ---- event setup ----

function setupListeners() {
  const searchInput = document.getElementById('country-search');
  const searchBtn   = document.getElementById('search-btn');

  const countryPopup   = document.getElementById('country-popup');
  const countryClosBtn = document.getElementById('close-country-popup');
  const countryBg      = document.getElementById('country-popup-bg');

  const mealPopup    = document.getElementById('meal-popup');
  const mealCloseBtn = document.getElementById('close-meal-popup');
  const mealBg       = document.getElementById('meal-popup-bg');

  // search
  searchBtn?.addEventListener('click', triggerSearch);
  searchInput?.addEventListener('keydown', e => { if (e.key === 'Enter') triggerSearch(); });
  searchInput?.addEventListener('input', debounce(() => {
    updateState({ searchQuery: searchInput.value });
    runFilters();
  }, 420));

  // region pills
  document.querySelectorAll('.filter-btn[data-region]').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      updateState({ activeRegion: btn.dataset.region });
      runFilters();
    });
  });

  // country popup close
  countryClosBtn?.addEventListener('click', closeCountryPopup);
  countryBg?.addEventListener('click', closeCountryPopup);

  // meal popup close
  mealCloseBtn?.addEventListener('click', closeMealPopup);
  mealBg?.addEventListener('click', closeMealPopup);

  // escape key + tab trap
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (mealPopup && !mealPopup.hidden) {
        closeMealPopup();
      } else if (countryPopup && !countryPopup.hidden) {
        closeCountryPopup();
      }
    }
    if (mealPopup && !mealPopup.hidden) {
      trapTabKey(mealPopup, e);
    } else if (countryPopup && !countryPopup.hidden) {
      trapTabKey(countryPopup, e);
    }
  });
}

function triggerSearch() {
  const input = document.getElementById('country-search');
  if (!input) return;
  updateState({ searchQuery: input.value });
  runFilters();
}

// ---- click handlers ----

async function handleCardClick(country) {
  updateState({ currentCountry: country });

  // fill in the popup with country info
  fillCountryPopup(country);

  // reset the food section
  const foodGrid = document.getElementById('food-grid');
  if (foodGrid) foodGrid.innerHTML = '';
  showFoodEmpty(false);

  openCountryPopup();

  // scroll popup to top
  document.querySelector('.popup-box')?.scrollTo(0, 0);

  // load meals in the background
  showFoodSpinner();
  try {
    const area = getAreaForCountry(country.name.common);
    if (!area) {
      hideFoodSpinner();
      showFoodEmpty(true);
      return;
    }
    const meals = await getMealsByArea(area);
    hideFoodSpinner();
    if (!meals.length) {
      showFoodEmpty(true);
      return;
    }
    showMealCards(meals, handleMealClick);
  } catch (err) {
    hideFoodSpinner();
    showFoodEmpty(true);
    console.error('Error fetching meals:', err);
  }
}

async function handleMealClick(mealId) {
  try {
    const meal = await getMealDetails(mealId);
    if (!meal) return;
    fillRecipePopup(meal);
    openMealPopup();
    document.querySelector('.recipe-box')?.scrollTo(0, 0);
  } catch (err) {
    console.error('Error fetching recipe:', err);
  }
}

// ---- utility ----

// waits until the user stops typing before running the function
function debounce(fn, wait) {
  let timeout;
  return function (...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => fn.apply(this, args), wait);
  };
}

// go
init();