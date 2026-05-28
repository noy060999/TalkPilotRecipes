const express = require('express');

const {
  getUserFavorites,
  addFavorite,
  removeFavorite,
} = require('../services/favoritesStore');

const router = express.Router();

// Routes to manage user favorites

// GET /api/favorites - Get the list of user's favorite recipes
router.get('/', (req, res) => {
  const favorites = getUserFavorites(req.user.id);

  res.json({
    favorites,
  });
});

// POST /api/favorites - Add a recipe to user's favorites
router.post('/', (req, res) => {
  const { recipe } = req.body;

  if (!recipe?.id || !recipe?.name) {
    return res.status(400).json({
      error: 'Recipe id and name are required',
    });
  }

  const favorites = addFavorite(req.user.id, {
    id: recipe.id,
    name: recipe.name,
    thumbnail: recipe.thumbnail,
    category: recipe.category,
    area: recipe.area,
  });

  res.status(201).json({
    favorites,
  });
});

// DELETE /api/favorites/:recipeId - Remove a recipe from user's favorites
router.delete('/:recipeId', (req, res) => {
  const favorites = removeFavorite(
    req.user.id,
    req.params.recipeId
  );

  res.json({
    favorites,
  });
});

module.exports = router;