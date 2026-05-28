// In-memory store for user favorites (for demonstration purposes only)
const favoritesByUserId = new Map();

// Functions to manage user favorites
// Get the list of user's favorite recipes
function getUserFavorites(userId) {
  return favoritesByUserId.get(userId) || [];
}

// Add a recipe to user's favorites
function addFavorite(userId, recipe) {
  const favorites = getUserFavorites(userId);

  const exists = favorites.some((item) => item.id === recipe.id);

  if (exists) {
    return favorites;
  }

  const nextFavorites = [...favorites, recipe];
  favoritesByUserId.set(userId, nextFavorites);

  return nextFavorites;
}

// Remove a recipe from user's favorites
function removeFavorite(userId, recipeId) {
  const favorites = getUserFavorites(userId);

  const nextFavorites = favorites.filter((item) => item.id !== recipeId);

  favoritesByUserId.set(userId, nextFavorites);

  return nextFavorites;
}

module.exports = {
  getUserFavorites,
  addFavorite,
  removeFavorite,
};