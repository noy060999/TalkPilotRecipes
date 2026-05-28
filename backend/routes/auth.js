const express = require('express');
const bcrypt = require('bcryptjs');
const { randomUUID } = require('crypto');

const { createUser, findUserByEmail } = require('../services/usersStore');
const { signToken } = require('../services/jwt');

const router = express.Router();

// Registration & login routes for user authentication

// POST /api/auth/register - Register a new user
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.status(400).json({ error: 'Name, email and password are required' });
  }

  const existingUser = findUserByEmail(email);

  if (existingUser) {
    return res.status(409).json({ error: 'User already exists' });
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const user = createUser({
    id: randomUUID(),
    name,
    email,
    passwordHash,
  });

  const token = signToken(user);

  res.status(201).json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
  });
});

// POST /api/auth/login - Authenticate user and return JWT token
router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  const user = findUserByEmail(email);

  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const isValidPassword = await bcrypt.compare(password, user.passwordHash);

  if (!isValidPassword) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const token = signToken(user);

  res.json({
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
    },
  });
});

module.exports = router;