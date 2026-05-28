# TalkPilot Recipes

TalkPilot Recipes is a small full-stack recipe application built with React, Node.js, RabbitMQ, Docker Compose, and Gemini AI.

The app allows users to:

- Register and log in
- Search recipes
- View recipe details
- Save favorite recipes per user
- Estimate recipe calories using an AI-powered background job
- Process async jobs through RabbitMQ workers

## AI Feature

The AI-powered feature I chose is **recipe calorie estimation**.

When a user clicks **"Estimate Calories"**, the application sends the recipe ingredients to the Gemini API, which returns an estimated calorie count per recipe and per serving.

I chose this feature because it is genuinely useful and naturally connected to the recipe domain. Users often want quick nutritional insights before deciding what to cook, making this a meaningful AI enhancement rather than an artificial add-on.

The feature is processed asynchronously using RabbitMQ to improve reliability, scalability, and responsiveness.

---
## What I Would Add With More Time

If I had more time, I would add a persistent database such as PostgreSQL or MongoDB instead of using in-memory storage. This would allow users, favorites, and job results to survive application restarts and make the system much more production-ready and scalable.

--- 

## Tech Stack
### Frontend

- React
- Vite
- CSS

### Backend

- Node.js
- Express
- JWT authentication
- RabbitMQ
- Gemini API
- TheMealDB public API

### Infrastructure

- Docker
- Docker Compose
- RabbitMQ Management UI

### Prerequisites

Make sure you have installed:

Docker
Docker Compose

You do not need to install Node.js locally if you run the project using Docker Compose.

### How to run the application
1. copy the file .env_example to .env in root path
2. replace GEMINI_API_KEY=your_gemini_api_key_here with your real gemini_api_key
3. run : 
docker compose up --build
4. connect to React UI: http://localhost:5173

### Useful commands & URLs
1. stop the application: 
docker compose down
2. Backend API: http://localhost:3000/api
3. RabbitMQ Management UI: http://localhost:15672
login to rabbitmq: Username: guest
Password: guest