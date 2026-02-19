/**
 * state.js
 * Manages the current application state.
 */

const state = {
  /** @type {string} Current search query */
  query: '',

  /** @type {string} Currently selected region filter */
  region: '',

  /** @type {Array} All countries fetched from the API */
  allCountries: [],

  /** @type {Array} Countries currently displayed */
  displayedCountries: [],

  /** @type {object|null} Currently selected country */
  selectedCountry: null,
};

/**
 * Update one or more state properties.
 * @param {Partial<typeof state>} updates
 */
export function setState(updates) {
  Object.assign(state, updates);
}

/**
 * Read the current state (do not mutate directly).
 * @returns {typeof state}
 */
export function getState() {
  return state;
}