## Plan: Recipes Node + React with AI

TL;DR - Create a single repo with an Express backend that fetches recipes from TheMealDB, processes them into clean endpoints, and a minimal React UI that displays results plus an AI-powered recipe summarizer or suggestion tool using OpenAI.

**Steps**
1. Initialize the repository with a root `package.json` and install dependencies for backend and frontend.
   - Backend: `express`, `node-fetch` or built-in `fetch`, `dotenv`, and `openai`.
   - Frontend: `react`, `react-dom`, `vite`, and `@vitejs/plugin-react`.
2. Create backend structure under `backend/`.
   - `backend/server.js` for Express app bootstrapping.
   - `backend/routes/recipes.js` for recipe endpoints.
   - `backend/services/mealdb.js` to fetch and normalize TheMealDB data.
   - `backend/services/openai.js` to call OpenAI for recipe summaries or suggestions.
3. Implement API endpoints.
   - `GET /api/recipes?query=`: search by keyword and return simplified recipe cards.
   - `GET /api/recipes/:id`: fetch one recipe detail.
   - `POST /api/recipes/:id/summary`: generate an AI-powered summary or meal plan guidance.
4. Add environment configuration.
   - `.env` with `OPENAI_API_KEY` and optionally `PORT`.
   - Load env vars in `backend/server.js`.
5. Create frontend structure under `frontend/` using Vite.
   - `frontend/src/main.jsx`, `frontend/src/App.jsx`, `frontend/src/styles.css`.
   - `frontend/src/services/api.js` for backend fetch wrappers.
6. Build the minimal UI.
   - Search input and recipe card list.
   - Detail panel showing selected recipe.
   - AI action button or section to generate a short description / suggested use of the recipe.
7. Configure proxy or frontend dev server to route `/api` to backend during local development.
   - Use Vite proxy in `frontend/vite.config.js` or run concurrently.
8. Verify manually and with lightweight checks.
   - Start backend and frontend; confirm recipe search and detail loading.
   - Confirm AI summary endpoint works when `OPENAI_API_KEY` is set.

**Relevant files**
- `package.json` — root scripts and dependencies.
- `backend/server.js` — Express server and route mounting.
- `backend/routes/recipes.js` — API endpoints.
- `backend/services/mealdb.js` — data fetch/normalization.
- `backend/services/openai.js` — LLM call.
- `frontend/vite.config.js` — dev proxy config.
- `frontend/src/App.jsx` — UI layout and hooks.
- `frontend/src/services/api.js` — frontend API helpers.
- `.env.example` — env var guidance.

**Verification**
1. Run `npm install` and `npm run dev` or separate backend/frontend scripts.
2. Open the UI and search for a recipe.
3. Select a recipe and verify details display.
4. Trigger the AI summary feature and confirm it returns a useful text output.

**Decisions**
- Use TheMealDB as the free public recipes API.
- Use OpenAI for AI-powered recipe summarization/suggestion.
- Build with JavaScript rather than TypeScript.

**Further Considerations**
1. Add a simple `README.md` after implementation to document setup and env vars.
2. Optionally add a `frontend` build script and serve static files from backend later if desired.
