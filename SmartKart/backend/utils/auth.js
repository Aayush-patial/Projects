const jwt = require('jsonwebtoken');
const { jwtSecret } = require('../config/env');

function createToken(user) {
  return jwt.sign(
    { userId: user._id.toString(), email: user.email, role: user.role },
    jwtSecret,
    { expiresIn: '7d' }
  );
}

function publicUser(user) {
  return { id: user._id, name: user.name, email: user.email, role: user.role };
}

module.exports = { createToken, publicUser };
