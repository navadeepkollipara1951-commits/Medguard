const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';

if (!JWT_SECRET || JWT_SECRET.trim().length < 16) {
  throw new Error(
    'FATAL: JWT_SECRET environment variable must be set (minimum 16 characters). Check your .env file.'
  );
}

/**
 * Generate a JWT for a user
 * @param {Object} payload - Data to encode (e.g. { userId, email, role })
 * @returns {string} token
 */
const generateToken = (payload) => {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
};

/**
 * Verify a JWT
 * @param {string} token
 * @returns {Object} decoded token payload
 */
const verifyToken = (token) => {
  return jwt.verify(token, JWT_SECRET);
};

module.exports = {
  generateToken,
  verifyToken,
};
