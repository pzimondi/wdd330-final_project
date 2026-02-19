/**
 * mealRenderer.js
 * Renders meal cards in the cuisine grid and populates the meal detail modal.
 */

import { extractIngredients } from './mealsApi.js';
import { placeholderImage, staggerAnimation } from './uiHelpers.js';

/**
 * Render meal summary cards into the meals grid.
 * @param {Array} meals - Meal summary objects from TheMealDB.
 * @param {Function} onMealClick - Callback invoked with meal ID when clicked.
 */
export function renderMealCards(meals, onMealClick) {
  const grid = document.getElementById('meals-grid');
  if (!grid) return;

  grid.innerHTML = '';
  if (!meals.length) return;

  const fragment = document.createDocumentFragment();
  meals.forEach((meal) => {
    fragment.appendChild(createMealCard(meal, onMealClick));
  });
  grid.appendChild(fragment);

  // Stagger entrance animations
  staggerAnimation(grid.querySelectorAll('.meal-card'), 65);
}

/**
 * Build a single meal card element.
 * @param {object} meal - { idMeal, strMeal, strMealThumb }
 * @param {Function} onMealClick - Receives the meal ID string.
 * @returns {HTMLElement}
 */
function createMealCard(meal, onMealClick) {
  const card = document.createElement('article');
  card.classList.add('meal-card');
  card.setAttribute('tabindex', '0');
  card.setAttribute('role', 'button');
  card.setAttribute('aria-label', `View recipe for ${meal.strMeal}`);

  const thumbSrc = meal.strMealThumb || placeholderImage('🍽', '#1a1e2a');

  card.innerHTML = `
    <div class="meal-thumb-wrap">
      <img
        class="meal-thumb"
        src="${thumbSrc}"
        alt="Photo of ${meal.strMeal}"
        loading="lazy"
        width="200"
        height="200"
      />
    </div>
    <p class="meal-card-name">${meal.strMeal}</p>
  `;

  // Image error fallback
  const img = card.querySelector('.meal-thumb');
  img.addEventListener('error', () => {
    img.src = placeholderImage('🍽', '#1a1e2a');
    img.alt = `${meal.strMeal} (image unavailable)`;
  });

  // Mouse click
  card.addEventListener('click', () => onMealClick(meal.idMeal));

  // Keyboard: Enter or Space
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onMealClick(meal.idMeal);
    }
  });

  return card;
}

/**
 * Render full meal details inside the meal detail modal.
 * @param {object} meal - Full meal detail object from fetchMealById.
 */
export function renderMealDetail(meal) {
  const body = document.getElementById('meal-modal-body');
  if (!body) return;

  const ingredients = extractIngredients(meal);
  const imgSrc = meal.strMealThumb || placeholderImage('🍽', '#1a1e2a');
  const fallbackSrc = placeholderImage('🍽');

  const tags = [
    meal.strArea     ? `🌍 ${meal.strArea}`     : null,
    meal.strCategory ? `🏷 ${meal.strCategory}` : null,
  ].filter(Boolean);

  body.innerHTML = `
    <div class="meal-layout">
      <div class="meal-img-wrap">
        <img
          class="meal-modal-img"
          src="${imgSrc}"
          alt="Photo of ${meal.strMeal}"
          width="300"
          height="300"
          onerror="this.src='${fallbackSrc}'; this.alt='Meal image unavailable';"
        />
      </div>
      <div class="meal-info-side">
        <h2 id="meal-modal-title">${meal.strMeal}</h2>
        <div class="meal-tags">
          ${tags.map((t) => `<span class="meal-tag">${t}</span>`).join('')}
        </div>
        <h3 class="meal-section-title">Ingredients</h3>
        <ul class="ingredients-list">
          ${ingredients
            .map(
              ({ ingredient, measure }) =>
                `<li>${measure ? `${measure} ` : ''}${ingredient}</li>`
            )
            .join('')}
        </ul>
      </div>
    </div>
    <div class="meal-instructions-block">
      <h3 class="meal-section-title">Instructions</h3>
      <div class="meal-instructions-text">
        ${meal.strInstructions ? meal.strInstructions.trim() : 'Instructions not available.'}
      </div>
    </div>
  `;
}