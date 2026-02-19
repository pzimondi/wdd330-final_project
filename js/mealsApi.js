/**
 * mealsApi.js
 * Handles all API calls to TheMealDB API (free tier — no key required).
 * Docs: https://www.themealdb.com/api.php
 */

const BASE_URL = 'https://www.themealdb.com/api/json/v1/1';

/**
 * Fetch a list of meals filtered by area (country cuisine).
 * @param {string} area - e.g. 'Japanese', 'Italian', 'Mexican'
 * @returns {Promise<Array>} Array of meal summary objects, or empty array.
 */
export async function fetchMealsByArea(area) {
  const response = await fetch(
    `${BASE_URL}/filter.php?a=${encodeURIComponent(area)}`
  );
  if (!response.ok) {
    throw new Error(`Failed to fetch meals: ${response.status}`);
  }
  const data = await response.json();
  // API returns { meals: [...] } or { meals: null } when nothing found
  return data.meals || [];
}

/**
 * Fetch full meal details by meal ID.
 * @param {string|number} id - Meal ID from TheMealDB.
 * @returns {Promise<object|null>} Full meal detail object, or null.
 */
export async function fetchMealById(id) {
  const response = await fetch(`${BASE_URL}/lookup.php?i=${id}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch meal detail: ${response.status}`);
  }
  const data = await response.json();
  return data.meals ? data.meals[0] : null;
}

/**
 * Map a country's common name to the TheMealDB area string.
 * TheMealDB uses specific area names; this bridges the gap.
 * @param {string} countryName - e.g. 'United States'
 * @returns {string} TheMealDB area name, or empty string if unsupported.
 */
export function countryToMealArea(countryName) {
  const mapping = {
    'United States': 'American',
    'American Samoa': 'American',
    Canada: 'Canadian',
    'United Kingdom': 'British',
    England: 'British',
    Scotland: 'British',
    Wales: 'British',
    China: 'Chinese',
    Croatia: 'Croatian',
    Netherlands: 'Dutch',
    Egypt: 'Egyptian',
    Philippines: 'Filipino',
    France: 'French',
    Greece: 'Greek',
    India: 'Indian',
    Ireland: 'Irish',
    Italy: 'Italian',
    Jamaica: 'Jamaican',
    Japan: 'Japanese',
    Kenya: 'Kenyan',
    Malaysia: 'Malaysian',
    Mexico: 'Mexican',
    Morocco: 'Moroccan',
    Poland: 'Polish',
    Portugal: 'Portuguese',
    Russia: 'Russian',
    Spain: 'Spanish',
    Thailand: 'Thai',
    Tunisia: 'Tunisian',
    Turkey: 'Turkish',
    Ukraine: 'Ukrainian',
    Vietnam: 'Vietnamese',
  };
  return mapping[countryName] || '';
}

/**
 * Extract an array of ingredients with their measures from a full meal object.
 * TheMealDB stores ingredients as strIngredient1 … strIngredient20.
 * @param {object} meal - Full meal detail object from fetchMealById.
 * @returns {Array<{ingredient: string, measure: string}>}
 */
export function extractIngredients(meal) {
  const ingredients = [];
  for (let i = 1; i <= 20; i++) {
    const ingredient = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];
    if (ingredient && ingredient.trim()) {
      ingredients.push({
        ingredient: ingredient.trim(),
        measure: measure ? measure.trim() : '',
      });
    }
  }
  return ingredients;
}