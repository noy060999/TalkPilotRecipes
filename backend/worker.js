// Worker process to handle background jobs from RabbitMQ queues
// import necessary services and configurations
const { consumeQueue, QUEUES } = require('./services/rabbitmq');
const { searchMeals, getMealById } = require('./services/mealdb');
const { generateFromPrompt } = require('./services/gemini');

// Main function to start the worker and consume jobs from the specified queues
async function startWorker() {
  console.log('Worker started');

  await consumeQueue(QUEUES.SEARCH_RECIPES, handleSearchRecipes);
  await consumeQueue(QUEUES.ESTIMATE_CALORIES, handleEstimateCalories);
}

// Start the worker process and handle any startup errors
startWorker().catch((error) => {
  console.error('Worker failed to start', error);
  process.exit(1);
});

// Handlers for processing different types of jobs from the queues are defined below
// Handler function for processing search recipe jobs
async function handleSearchRecipes(job) {
  const { jobId, query } = job;

  console.log(`Processing search job ${jobId}`);

  const recipes = await searchMeals(query);

  await publishResult({
    jobId,
    status: 'completed',
    result: {
      query,
      recipes,
    },
  });
}

// Handler function for processing calorie estimation jobs
async function handleEstimateCalories(job) {
  const { jobId, recipeId } = job;

  console.log(`Processing calories job ${jobId}`);

  const recipe = await getMealById(recipeId);

  if (!recipe) {
    await publishResult({
      jobId,
      status: 'failed',
      error: 'Recipe not found',
    });
    return;
  }

  const lines = recipe.ingredients
    .filter((item) => item.ingredient)
    .map((item) => {
      const measure = item.measure || '';
      return `${measure} ${item.ingredient}`.trim();
    });

  const prompt = `Estimate the approximate total calories and calories per serving for this recipe.
  Return short plain text:
  Total calories: XXXX kcal
  Per Serving: YYYY kcal (Z servings)
  Ingredients:
  ${lines.map((line) => `- ${line}`).join('\n')}`;

  try {
    const result = await generateFromPrompt(prompt);

    await publishResult({
      jobId,
      status: 'completed',
      result: {
        calories: result,
      },
    });
  } catch (error) {
    // Log the error and publish a failure result if calorie estimation fails 
    console.error(`Error estimating calories for job ${jobId}:`, error);
    await publishResult({
      jobId,
      status: 'failed',
      error: 'Failed to estimate calories',
    });
  }
}

// Helper function to publish job results back to the RESULTS queue
async function publishResult(message) {
  const { publishJob } = require('./services/rabbitmq');
  await publishJob(QUEUES.RESULTS, message);
}

