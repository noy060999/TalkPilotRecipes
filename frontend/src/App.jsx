import { useEffect, useState } from 'react';
import Login from './Login';

// Importing API service functions to interact with the backend
import {
  getRecipeDetail,
  searchRecipes,
  estimateRecipeCalories,
  getFavorites,
  addFavorite,
  removeFavorite,
} from './services/api';

// Main App component
function App() {
  // State variables for user authentication, recipes, favorites, UI state, etc.
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [query, setQuery] = useState('chicken');
  const [recipes, setRecipes] = useState([]);
  const [selectedRecipe, setSelectedRecipe] = useState(null);

  const [favorites, setFavorites] = useState([]);
  const [activeTab, setActiveTab] = useState('recipes');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [caloriesEstimate, setCaloriesEstimate] = useState('');
  const [caloriesLoading, setCaloriesLoading] = useState(false);

  // Effect to load initial recipes and favorites when user logs in
  useEffect(() => {
    if (user) {
      fetchRecipes('chicken');
      loadFavorites();
    }
  }, [user]);

  // Function to fetch recipes based on search term and update state accordingly
  async function fetchRecipes(searchTerm) {
    setLoading(true);
    setError('');
    setCaloriesEstimate('');
    setActiveTab('recipes');

    try {
      const result = await searchRecipes(searchTerm);
      setRecipes(result.recipes || []);
      setSelectedRecipe(null);
    } catch (err) {
      setError(err.message || 'Search failed');
    } finally {
      setLoading(false);
    }
  }

  // Function to load user's favorite recipes and update state
  async function loadFavorites() {
    try {
      const result = await getFavorites();
      setFavorites(result.favorites || []);
    } catch (err) {
      console.error(err);
    }
  }

  // Handler function for search form submission to trigger recipe search
  async function handleSearch(event) {  
    event.preventDefault();
    await fetchRecipes(query.trim() || 'chicken');
  }

  // Handler function for selecting a recipe to view details
  async function handleSelectRecipe(id) {
    setLoading(true);
    setError('');
    setCaloriesEstimate('');

    try {
      const detail = await getRecipeDetail(id);
      setSelectedRecipe(detail);
    } catch (err) {
      setError(err.message || 'Unable to load recipe details');
    } finally {
      setLoading(false);
    }
  }

  // Helper function to check if a recipe is in the user's favorites
  function isFavorite(recipeId) {
    return favorites.some((item) => item.id === recipeId);
  }

  // Handler function to toggle a recipe in user's favorites (add or remove)
  async function handleToggleFavorite() {
    if (!selectedRecipe) return;

    try {
      if (isFavorite(selectedRecipe.id)) {
        const result = await removeFavorite(selectedRecipe.id);
        setFavorites(result.favorites || []);
      } else {
        const result = await addFavorite(selectedRecipe);
        setFavorites(result.favorites || []);
      }
    } catch (err) {
      setError(err.message || 'Unable to update favorites');
    }
  }

  // Handler function to estimate calories for the selected recipe using the backend API
  async function handleEstimateCalories() {
    if (!selectedRecipe) return;

    setCaloriesLoading(true);
    setCaloriesEstimate('');

    try {
      const result = await estimateRecipeCalories(selectedRecipe.id);
      setCaloriesEstimate(result.calories || '');
    } catch (err) {
      setCaloriesEstimate('Error: ' + (err.message || 'Unable to estimate calories'));
    } finally {
      setCaloriesLoading(false);
    }
  }

  // Handler function to log out the user and clear all related state and localStorage
  function handleLogout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    // Clear all state related to user data and UI
    setUser(null);
    setRecipes([]);
    setSelectedRecipe(null);
    setFavorites([]);
    setCaloriesEstimate('');
    setError('');
    setActiveTab('recipes');
  }

  // Determine which recipes to display based on the active tab (all recipes or favorites)
  const displayedRecipes = activeTab === 'recipes' ? recipes : favorites;
  const selectedIsFavorite = selectedRecipe && isFavorite(selectedRecipe.id);

  // If user is not logged in, show the Login component, otherwise show the main app UI
  if (!user) {
    return <Login onLogin={setUser} />;
  }

  // Main UI rendering with search panel, recipe grid, and detail view, along with error handling and loading states
  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">TalkPilot Recipes</p>
          <h1>Search recipes and explore meal details.</h1>
          <p className="meta">
            Logged in as {user.name} ({user.email})
          </p>
        </div>

        <button type="button" className="ai-button" onClick={handleLogout}>
          Logout
        </button>
      </header>

      <main>
        <section className="search-panel">
          <form onSubmit={handleSearch}>
            <label htmlFor="query">Search recipes</label>

            <div className="search-row">
              <input
                id="query"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="e.g. chicken, pasta, beef"
              />

              <button type="submit" disabled={loading}>
                {loading ? 'Searching...' : 'Search'}
              </button>
            </div>
          </form>

          {error && <div className="error-banner">{error}</div>}

          <div className="tabs">
            <button
              type="button"
              className={`tab-button ${activeTab === 'recipes' ? 'active' : ''}`}
              onClick={() => setActiveTab('recipes')}
            >
              All Recipes
            </button>

            <button
              type="button"
              className={`tab-button ${activeTab === 'favorites' ? 'active' : ''}`}
              onClick={() => setActiveTab('favorites')}
            >
              My Favorites
              <span className="tab-count">{favorites.length}</span>
            </button>
          </div>

          <div className="results-summary">
            {activeTab === 'recipes'
              ? loading
                ? 'Loading recipes...'
                : `${recipes.length} recipes found`
              : `${favorites.length} saved favorites`}
          </div>

          {activeTab === 'favorites' && favorites.length === 0 ? (
            <div className="empty-state">
              <h2>No favorites yet</h2>
              <p>Select a recipe and click the star icon to save it here.</p>
            </div>
          ) : (
            <div className="recipe-grid">
              {displayedRecipes.map((recipe) => (
                <button
                  key={recipe.id}
                  type="button"
                  className={`recipe-card ${
                    selectedRecipe?.id === recipe.id ? 'active' : ''
                  }`}
                  onClick={() => handleSelectRecipe(recipe.id)}
                >
                  <img src={recipe.thumbnail} alt={recipe.name} />

                  <div>
                    <h2>{recipe.name}</h2>
                    <p>
                      {recipe.instructionsPreview ||
                        `${recipe.category || ''} ${recipe.area || ''}`.trim()}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </section>

        <section className="detail-panel">
          {selectedRecipe ? (
            <article>
              <div className="detail-header">
                <div>
                  <p className="eyebrow">Recipe details</p>
                  <h2>{selectedRecipe.name}</h2>
                  <p className="meta">
                    {selectedRecipe.category} · {selectedRecipe.area}
                  </p>
                </div>

                <div className="detail-actions">
                  <button
                    type="button"
                    className={`favorite-star ${selectedIsFavorite ? 'active' : ''}`}
                    onClick={handleToggleFavorite}
                    aria-label={
                      selectedIsFavorite
                        ? 'Remove from favorites'
                        : 'Add to favorites'
                    }
                    title={
                      selectedIsFavorite
                        ? 'Remove from favorites'
                        : 'Add to favorites'
                    }
                  >
                    <span>{selectedIsFavorite ? '★' : '☆'}</span>
                  </button>

                  <button
                    type="button"
                    className="ai-button"
                    onClick={handleEstimateCalories}
                    disabled={caloriesLoading || !selectedRecipe}
                  >
                    {caloriesLoading ? 'Estimating...' : 'Estimate Calories (powered by AI)'}
                  </button>
                </div>
              </div>

              <img
                className="detail-image"
                src={selectedRecipe.thumbnail}
                alt={selectedRecipe.name}
              />

              {caloriesEstimate && (
                <div className="ai-summary">
                  <h3>Calories Estimate</h3>
                  <pre>{caloriesEstimate}</pre>
                </div>
              )}

              <div className="detail-grid">
                <section>
                  <h3>Ingredients</h3>

                  <ul>
                    {selectedRecipe.ingredients.map((item, index) => (
                      <li key={`${item.ingredient}-${index}`}>
                        {item.ingredient} — {item.measure}
                      </li>
                    ))}
                  </ul>
                </section>

                <section>
                  <h3>Instructions</h3>
                  <p>{selectedRecipe.instructions}</p>
                </section>
              </div>
            </article>
          ) : (
            <div className="empty-state">
              <h2>Select a recipe to see details</h2>
              <p>
                Search by ingredient or meal name, then choose one of the cards
                to explore it.
              </p>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

// Exporting the App component as the default export of this module
export default App;