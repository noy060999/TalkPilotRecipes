const config = require('../config');

// Service to interact with TheMealDB API for fetching meal data
// Normalizes the raw meal data from TheMealDB into a consistent format for the application
function normalizeMeal(meal) {
  const ingredients = [];
  for (let i = 1; i <= 20; i += 1) {
    const ingredient = meal[`strIngredient${i}`]?.trim();
    const measure = meal[`strMeasure${i}`]?.trim();
    if (ingredient) {
      ingredients.push({ ingredient, measure });
    }
  }

  return {
    id: meal.idMeal,
    name: meal.strMeal,
    category: meal.strCategory,
    area: meal.strArea,
    instructions: meal.strInstructions,
    thumbnail: meal.strMealThumb,
    tags: meal.strTags ? meal.strTags.split(',').map((tag) => tag.trim()) : [],
    youtube: meal.strYoutube,
    source: meal.strSource,
    ingredients,
    instructionsPreview: meal.strInstructions ? meal.strInstructions.split('\n').filter(Boolean).slice(0, 3).join(' ') : '',
  };
}

// Normalizes meal data for brief display in search results
function normalizeMealBrief(meal) {
  return {
    id: meal.idMeal,
    name: meal.strMeal,
    category: meal.strCategory,
    area: meal.strArea,
    thumbnail: meal.strMealThumb,
    tags: meal.strTags ? meal.strTags.split(',').map((tag) => tag.trim()) : [],
    instructionsPreview: meal.strInstructions ? meal.strInstructions.split('\n').filter(Boolean).slice(0, 2).join(' ') : '',
  };
}

// Helper function to fetch JSON data from a URL and handle errors
async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`TheMealDB request failed with status ${response.status}`);
  }
  return response.json();
}

// Searches meals by query string using TheMealDB API
async function searchMeals(query) {
  const url = `${config.mealdb.baseUrl}/search.php?s=${encodeURIComponent(query)}`;
  const data = await fetchJson(url);
  return (data.meals || []).map(normalizeMealBrief);
}

// Fetches detailed meal information by ID using TheMealDB API
async function getMealById(id) {
  const url = `${config.mealdb.baseUrl}/lookup.php?i=${encodeURIComponent(id)}`;
  const data = await fetchJson(url);
  return data.meals && data.meals.length ? normalizeMeal(data.meals[0]) : null;
}

module.exports = { searchMeals, getMealById };
