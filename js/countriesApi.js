/**
 * countriesApi.js
 * Handles all API calls to the REST Countries API v3.1.
 * Docs: https://restcountries.com/
 */

const BASE_URL = 'https://restcountries.com/v3.1';

// Only request the fields we actually use — keeps payload small
const FIELDS = 'name,flags,population,region,subregion,capital,languages,currencies,area,cca2';

/**
 * Fetch every country, sorted alphabetically by common name.
 * @returns {Promise<Array>}
 */
export async function fetchAllCountries() {
  const response = await fetch(`${BASE_URL}/all?fields=${FIELDS}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch countries: ${response.status} ${response.statusText}`);
  }
  const data = await response.json();
  return data.sort((a, b) => a.name.common.localeCompare(b.name.common));
}

/**
 * Search countries by name via the API.
 * Returns an empty array (not an error) when nothing is found.
 * @param {string} query
 * @returns {Promise<Array>}
 */
export async function searchCountriesByName(query) {
  const response = await fetch(
    `${BASE_URL}/name/${encodeURIComponent(query)}?fields=${FIELDS}`
  );
  if (response.status === 404) return [];
  if (!response.ok) {
    throw new Error(`Search failed: ${response.status} ${response.statusText}`);
  }
  const data = await response.json();
  return data.sort((a, b) => a.name.common.localeCompare(b.name.common));
}

/**
 * Filter an array of countries by region name.
 * @param {Array} countries
 * @param {string} region
 * @returns {Array}
 */
export function filterByRegion(countries, region) {
  if (!region) return countries;
  return countries.filter(
    (c) => c.region.toLowerCase() === region.toLowerCase()
  );
}

/**
 * Format a number with locale-aware thousand separators.
 * @param {number} num
 * @returns {string}
 */
export function formatNumber(num) {
  if (num === undefined || num === null) return 'N/A';
  return num.toLocaleString();
}

/**
 * Extract a comma-separated languages string from a country object.
 * @param {object} country
 * @returns {string}
 */
export function getLanguages(country) {
  if (!country.languages) return 'N/A';
  return Object.values(country.languages).join(', ');
}

/**
 * Extract a readable currencies string from a country object.
 * @param {object} country
 * @returns {string}
 */
export function getCurrencies(country) {
  if (!country.currencies) return 'N/A';
  return Object.values(country.currencies)
    .map((c) => `${c.name} (${c.symbol || '?'})`)
    .join(', ');
}

/**
 * Get capital city as a string.
 * @param {object} country
 * @returns {string}
 */
export function getCapital(country) {
  return Array.isArray(country.capital) && country.capital.length
    ? country.capital.join(', ')
    : 'N/A';
}