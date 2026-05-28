// API service functions for frontend to interact with backend
const apiBase = '/api';

// Helper function to get auth headers with token
function getAuthHeaders() {
  const token = localStorage.getItem('token');

  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

// Polling function to wait for job completion
async function waitForJob(jobId) {
  const maxAttempts = 30;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const response = await fetch(`${apiBase}/jobs/${jobId}`, {
      headers: getAuthHeaders(),
    });

    if (!response.ok) {
      const text = await response.text();
      console.error('Job status failed:', response.status, text);
      throw new Error('Unable to fetch job status');
    }

    const job = await response.json();

    if (job.status === 'completed') {
      return job.result;
    }

    if (job.status === 'failed') {
      throw new Error(job.error || 'Job failed');
    }

    await new Promise((resolve) => setTimeout(resolve, 1000));
  }

  throw new Error('Job timed out');
}

// API functions
// Search recipes by query
export async function searchRecipes(query) {
  const response = await fetch(`${apiBase}/recipes/search/jobs`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ query }),
  });

  if (!response.ok) {
    throw new Error('Unable to queue recipe search');
  }

  const { jobId } = await response.json();
  return waitForJob(jobId);
}

// Fetch recipe details by ID
export async function getRecipeDetail(id) {
  const response = await fetch(`${apiBase}/recipes/${id}`, {
      headers: getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error('Unable to fetch recipe details');
  }

  return response.json();
}

// Estimate calories for a recipe by ID
export async function estimateRecipeCalories(id) {
  const response = await fetch(`${apiBase}/recipes/${id}/calories/jobs`, {
    method: 'POST',
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error('Unable to queue calories estimation');
  }

  const { jobId } = await response.json();
  return waitForJob(jobId);
}

// Favorites management
// Fetch user's favorite recipes
export async function getFavorites() {
  const response = await fetch(`${apiBase}/favorites`, {
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error('Unable to fetch favorites');
  }

  return response.json();
}

// Add a recipe to favorites
export async function addFavorite(recipe) {
  const response = await fetch(`${apiBase}/favorites`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: JSON.stringify({ recipe }),
  });

  if (!response.ok) {
    throw new Error('Unable to add favorite');
  }

  return response.json();
}

// Remove a recipe from favorites
export async function removeFavorite(recipeId) {
  const response = await fetch(`${apiBase}/favorites/${recipeId}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });

  if (!response.ok) {
    throw new Error('Unable to remove favorite');
  }

  return response.json();
}