const amqp = require('amqplib');
const config = require('../config');

// queue names for different job types and results
const QUEUES = {
  SEARCH_RECIPES: 'search_recipes_queue',
  ESTIMATE_CALORIES: 'estimate_calories_queue',
  RESULTS: 'job_results_queue',
};

let connection;
let channel;

// Connects to RabbitMQ with retry logic to handle startup timing issues
async function connectWithRetry(retries = 20, delayMs = 3000) {
  for (let attempt = 1; attempt <= retries; attempt += 1) {
    try {
      console.log(`Connecting to RabbitMQ, attempt ${attempt}`);
      return await amqp.connect(config.rabbitmq.url);
    } catch (error) {
      console.error(`RabbitMQ not ready yet: ${error.message}`);

      if (attempt === retries) {
        throw error;
      }

      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }
}

// Initializes the RabbitMQ channel and asserts the necessary queues
async function getChannel() {
  if (channel) return channel;

  console.log('Connecting to RabbitMQ:', config.rabbitmq.url);

  connection = await connectWithRetry();
  channel = await connection.createChannel();

  await channel.assertQueue(QUEUES.SEARCH_RECIPES, { durable: true });
  await channel.assertQueue(QUEUES.ESTIMATE_CALORIES, { durable: true });
  await channel.assertQueue(QUEUES.RESULTS, { durable: true });

  channel.prefetch(config.rabbitmq.prefetch);
  console.log('Connected to RabbitMQ');
  return channel;
}

// Publishes a job to the specified queue with the given payload
async function publishJob(queueName, job) {
  const ch = await getChannel();

  ch.sendToQueue(queueName, Buffer.from(JSON.stringify(job)), {
    persistent: true,
  });
}

// Consumes messages from the specified queue and processes them with the provided handler function
async function consumeQueue(queueName, handler) {
  const ch = await getChannel();

  await ch.consume(queueName, async (message) => {
    if (!message) return;

    try {
      const payload = JSON.parse(message.content.toString());
      await handler(payload);
      ch.ack(message);
    } catch (error) {
      console.error(`Failed processing ${queueName}`, error);
      ch.nack(message, false, false);
    }
  });
}

module.exports = {
  QUEUES,
  publishJob,
  consumeQueue,
};