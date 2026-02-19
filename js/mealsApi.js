// mealsApi.js
// handles everything related to TheMealDB API
// free tier, no key needed - https://www.themealdb.com/api.php

const MEAL_API = 'https://www.themealdb.com/api/json/v1/1';

// get a list of meals for a given cuisine area (e.g. "Japanese")
export async function getMealsByArea(area) {
  const res = await fetch(`${MEAL_API}/filter.php?a=${encodeURIComponent(area)}`);
  if (!res.ok) throw new Error(`Meals API error: ${res.status}`);
  const data = await res.json();
  // API sends { meals: null } when nothing is found
  return data.meals ?? [];
}

// look up a specific meal by its ID to get full details
export async function getMealDetails(mealId) {
  const res = await fetch(`${MEAL_API}/lookup.php?i=${mealId}`);
  if (!res.ok) throw new Error(`Meal lookup failed: ${res.status}`);
  const data = await res.json();
  return data.meals ? data.meals[0] : null;
}

// TheMealDB uses "area" names that don't always match country names
// so this maps common country names to what the API expects
export function getAreaForCountry(countryName) {
  const areaMap = {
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
  return areaMap[countryName] || '';
}

// TheMealDB stores ingredients as strIngredient1, strIngredient2 ... strIngredient20
// this pulls them all out into a clean array
export function extractIngredients(meal) {
  const result = [];
  for (let i = 1; i <= 20; i++) {
    const name = meal[`strIngredient${i}`];
    const amount = meal[`strMeasure${i}`];
    if (name && name.trim() !== '') {
      result.push({
        ingredient: name.trim(),
        measure: amount ? amount.trim() : '',
      });
    }
  }
  return result;
}