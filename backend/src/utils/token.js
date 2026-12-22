// Creates and checks JWT access tokens. The secret comes only from .env.
const jwt = require('jsonwebtoken');
const config = require('../config/env');

/**
 * @param {{ id: number, email: string }} user
 * @returns {string} signed JWT
 */
function signToken(user) {
  return jwt.sign({ email: user.email }, config.jwt.secret, {
    subject: String(user.id),
    expiresIn: config.jwt.expiresIn,
  });
}

/**
 * Throws if the token is invalid or expired.
 * @param {string} token
 * @returns {{ id: number, email: string }}
 */
function verifyToken(token) {
  const payload = jwt.verify(token, config.jwt.secret);
  return { id: Number(payload.sub), email: payload.email };
}

module.exports = { signToken, verifyToken };
