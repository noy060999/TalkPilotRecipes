const { randomUUID } = require('crypto');

// In-memory store for jobs (for demonstration purposes only)
const jobs = new Map();

// Functions to manage jobs
// Create a new job with given type and payload
function createJob(type, payload) {
  const job = {
    id: randomUUID(),
    type,
    status: 'queued',
    payload,
    result: null,
    error: null,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  jobs.set(job.id, job);
  return job;
}

// Get job status and result by job ID
function getJob(id) {
  return jobs.get(id);
}

// Mark a job as processing
function markProcessing(id) {
  const job = jobs.get(id);
  if (!job) return;

  job.status = 'processing';
  job.updatedAt = new Date().toISOString();
}

// Mark a job as completed with result
function markCompleted(id, result) {
  const job = jobs.get(id);
  if (!job) return;

  job.status = 'completed';
  job.result = result;
  job.updatedAt = new Date().toISOString();
}

// Mark a job as failed with error message
function markFailed(id, error) {
  const job = jobs.get(id);
  if (!job) return;

  job.status = 'failed';
  job.error = error;
  job.updatedAt = new Date().toISOString();
}

module.exports = {
  createJob,
  getJob,
  markProcessing,
  markCompleted,
  markFailed,
};