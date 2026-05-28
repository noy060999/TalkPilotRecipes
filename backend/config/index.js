require('dotenv').config();

// Helper function to ensure required environment variables are set
function required(name) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

// Centralized configuration object
const config = {
  env: process.env.NODE_ENV || 'development',

  server: {
    port: Number(process.env.PORT || 3000),
  },

  jwt: {
    secret: required('JWT_SECRET'),
    expiresIn: process.env.JWT_EXPIRES_IN || '2h',
  },

  rabbitmq: {
    url: process.env.RABBITMQ_URL || 'amqp://localhost:5672',
    prefetch: Number(process.env.QUEUE_PREFETCH || 1),
  },

  gemini: {
    baseUrl: process.env.GEMINI_BASE_URL || 'https://generativelanguage.googleapis.com/v1beta/models',
    apiKey: required('GEMINI_API_KEY'),
    model: process.env.GEMINI_MODEL || 'gemini-2.5-flash',
  },

  mealdb: {
    baseUrl:
      process.env.THEMEALDB_BASE_URL ||
      'https://www.themealdb.com/api/json/v1/1',
  },
};

module.exports = config;