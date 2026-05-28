const jwt = require('jsonwebtoken');
const config = require('../config');

// Service to handle JWT token generation and verification for user authentication
// Generates a JWT token for a given user object, including user ID, email and name in the payload
function signToken(user) {
  return jwt.sign(
    {
      id: user.id,
      email: user.email,
      name: user.name,
    },
    config.jwt.secret,
    {
      expiresIn: config.jwt.expiresIn,
    }
  );
}

// Verifies a JWT token and returns the decoded payload
function verifyToken(token) {
  return jwt.verify(token, config.jwt.secret);
}

module.exports = {
  signToken,
  verifyToken,
};