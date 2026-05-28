// Main server file for the Recipes API backend
const express = require('express');
const cors = require('cors');

// Importing services and routes
const { consumeQueue, QUEUES } = require('./services/rabbitmq');
const { markCompleted, markFailed } = require('./services/jobsStore');

const config = require('./config');
const authRouter = require('./routes/auth');
const authMiddleware = require('./middleware/authMiddleware');
const recipesRouter = require('./routes/recipes');
const jobsRouter = require('./routes/jobs');
const favoritesRouter = require('./routes/favorites');

// Create Express app
const app = express();

// Middleware setup
app.use(cors());
app.use(express.json());

// Route setup - public auth routes and protected API routes
app.use('/api/auth', authRouter);
app.use('/api/recipes', authMiddleware, recipesRouter);
app.use('/api/jobs', authMiddleware, jobsRouter);
app.use('/api/favorites', authMiddleware, favoritesRouter);

// Basic health check endpoint
app.get('/api', (req, res) => {
  res.json({ message: 'Recipes API is running', version: '1.0' });
});

// Start the server
const port = config.server.port;
app.listen(port, () => {
  console.log(`Backend listening on http://localhost:${port}`);
});

// Start consuming results from the RabbitMQ queue to update job statuses
consumeQueue(QUEUES.RESULTS, async (message) => {
  if (message.status === 'completed') {
    markCompleted(message.jobId, message.result);
  }

  if (message.status === 'failed') {
    markFailed(message.jobId, message.error);
  }
});