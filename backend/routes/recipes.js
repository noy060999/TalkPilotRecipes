const express = require('express');
const { getMealById } = require('../services/mealdb');
const { createJob } = require('../services/jobsStore');
const { publishJob, QUEUES } = require('../services/rabbitmq');

const router = express.Router();

// Routes to manage recipes
//  GET /api/recipes/:id - Get recipe details by ID
router.get('/:id', async (req, res) => {
  try {
    const recipe = await getMealById(req.params.id);

    if (!recipe) {
      return res.status(404).json({ error: 'Recipe not found' });
    }

    res.json(recipe);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Unable to fetch recipe details from TheMealDB.' });
  }
});

// POST /api/recipes/search/jobs - Search recipes by query (asynchronous job)
router.post('/search/jobs', async (req, res) => {
  try {
    const query = String(req.body.query || 'chicken').trim();

    const job = createJob('SEARCH_RECIPES', { query });

    await publishJob(QUEUES.SEARCH_RECIPES, {
      jobId: job.id,
      query,
    });

    res.status(202).json({
      jobId: job.id,
      status: job.status,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Unable to queue recipe search.' });
  }
});

// POST /api/recipes/:id/calories/jobs - Estimate calories for a recipe (asynchronous job)
router.post('/:id/calories/jobs', async (req, res) => {
  try {
    const job = createJob('ESTIMATE_CALORIES', {
      recipeId: req.params.id,
    });

    await publishJob(QUEUES.ESTIMATE_CALORIES, {
      jobId: job.id,
      recipeId: req.params.id,
    });

    res.status(202).json({
      jobId: job.id,
      status: job.status,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Unable to queue calories estimation.' });
  }
});

module.exports = router;