// countriesApi.js
// all the REST Countries API stuff lives here
// docs: https://restcountries.com/

const API_BASE = 'https://restcountries.com/v3.1';

// only pulling in what I actually need - keeps the response smaller
const NEEDED_FIELDS = 'name,flags,population,region,subregion,capital,languages,currencies,area,cca2';

// grab every country from the API
export async function getAllCountries() {
  const res = await fetch(`${API_BASE}/all?fields=${NEEDED_FIELDS}`);
  if (!res.ok) throw new Error(`Countries API failed with status ${res.status}`);
  const json = await res.json();
  // sort a-z by common name
  return json.sort((a, b) => a.name.common.localeCompare(b.name.common));
}

// search by name - returns empty array if nothing matches (404 = no results, not an error)
export async function searchByName(query) {
  const res = await fetch(`${API_BASE}/name/${encodeURIComponent(query)}?fields=${NEEDED_FIELDS}`);
  if (res.status === 404) return [];
  if (!res.ok) throw new Error(`Search failed: ${res.status}`);
  const json = await res.json();
  return json.sort((a, b) => a.name.common.localeCompare(b.name.common));
}

// filter a list of countries by region - just runs locally, no extra API call
export function filterCountriesByRegion(list, region) {
  if (!region) return list;
  return list.filter(c => c.region.toLowerCase() === region.toLowerCase());
}

// ---- helper formatters ----

export function prettyNumber(n) {
  if (n === null || n === undefined) return 'N/A';
  return n.toLocaleString();
}

export function getLanguageList(country) {
  if (!country.languages) return 'N/A';
  return Object.values(country.languages).join(', ');
}

export function getCurrencyList(country) {
  if (!country.currencies) return 'N/A';
  return Object.values(country.currencies)
    .map(c => `${c.name} (${c.symbol || '?'})`)
    .join(', ');
}

export function getCapitalCity(country) {
  if (!Array.isArray(country.capital) || !country.capital.length) return 'N/A';
  return country.capital.join(', ');
}