// In-memory user store for demonstration purposes
const users = new Map();

// Functions to manage users
// Find a user by email
function findUserByEmail(email) {
  return users.get(email);
}

// Create a new user and store it in the in-memory map
function createUser(user) {
  users.set(user.email, user);
  return user;
}

module.exports = {
  findUserByEmail,
  createUser,
};