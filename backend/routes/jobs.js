const express = require('express');
const { getJob } = require('../services/jobsStore');

const router = express.Router();

// Routes to manage job status
//  GET /api/jobs/:id - Get job status and result by job ID
router.get('/:id', (req, res) => {
  const job = getJob(req.params.id);

  if (!job) {
    return res.status(404).json({ error: 'Job not found' });
  }

  res.json(job);
});

module.exports = router;