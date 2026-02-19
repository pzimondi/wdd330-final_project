// mealRenderer.js
// builds the food cards and recipe popup content

import { extractIngredients } from './mealsApi.js';
import { makePlaceholder, addStaggerDelay } from './uiHelpers.js';

// puts meal thumbnails into the food grid inside the country popup
export function showMealCards(meals, onClickFn) {
  const grid = document.getElementById('food-grid');
  if (!grid) return;

  grid.innerHTML = '';
  if (!meals.length) return;

  const frag = document.createDocumentFragment();
  meals.forEach(meal => frag.appendChild(buildMealCard(meal, onClickFn)));
  grid.appendChild(frag);

  addStaggerDelay(grid.querySelectorAll('.food-card'), 65);
}

function buildMealCard(meal, onClickFn) {
  const card = document.createElement('article');
  card.className = 'food-card';
  card.tabIndex = 0;
  card.setAttribute('role', 'button');
  card.setAttribute('aria-label', `View recipe for ${meal.strMeal}`);

  const thumb = meal.strMealThumb || makePlaceholder('🍽', '#1a1e2a');

  card.innerHTML = `
    <div class="food-thumb-wrap">
      <img class="food-thumb" src="${thumb}" alt="Photo of ${meal.strMeal}" loading="lazy" width="200" height="200" />
    </div>
    <p class="food-name">${meal.strMeal}</p>
  `;

  const img = card.querySelector('.food-thumb');
  img.onerror = () => {
    img.src = makePlaceholder('🍽', '#1a1e2a');
    img.alt = `${meal.strMeal} (image unavailable)`;
  };

  card.addEventListener('click', () => onClickFn(meal.idMeal));
  card.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClickFn(meal.idMeal); }
  });

  return card;
}

// fills the recipe popup with full meal details
export function fillRecipePopup(meal) {
  const container = document.getElementById('recipe-content');
  if (!container) return;

  const ingredients = extractIngredients(meal);
  const imgSrc = meal.strMealThumb || makePlaceholder('🍽', '#1a1e2a');
  const fallback = makePlaceholder('🍽');

  // build the tags row (area + category)
  const tags = [
    meal.strArea     ? `🌍 ${meal.strArea}`     : null,
    meal.strCategory ? `🏷 ${meal.strCategory}` : null,
  ].filter(Boolean);

  container.innerHTML = `
    <div class="recipe-layout">
      <div class="recipe-img-wrap">
        <img class="recipe-img" src="${imgSrc}" alt="Photo of ${meal.strMeal}"
          width="300" height="300"
          onerror="this.src='${fallback}'; this.alt='Image unavailable';" />
      </div>
      <div class="recipe-details">
        <h2 id="meal-popup-title">${meal.strMeal}</h2>
        <div class="recipe-tags">
          ${tags.map(t => `<span class="recipe-tag">${t}</span>`).join('')}
        </div>
        <h3 class="recipe-subtitle">Ingredients</h3>
        <ul class="ingredient-chips">
          ${ingredients.map(({ ingredient, measure }) =>
            `<li>${measure ? measure + ' ' : ''}${ingredient}</li>`
          ).join('')}
        </ul>
      </div>
    </div>
    <div class="instructions-block">
      <h3 class="recipe-subtitle">Instructions</h3>
      <div class="instructions-text">${meal.strInstructions ? meal.strInstructions.trim() : 'No instructions available.'}</div>
    </div>
  `;
}