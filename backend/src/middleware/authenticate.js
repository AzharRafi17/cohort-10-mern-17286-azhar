// Protects routes: requires "Authorization: Bearer <token>" and sets req.user.
const AppError = require('../utils/AppError');
const { verifyToken } = require('../utils/token');

const BEARER_PREFIX = 'Bearer ';

function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith(BEARER_PREFIX)) {
    return next(AppError.unauthorized('Authentication token is missing'));
  }

  try {
    req.user = verifyToken(header.slice(BEARER_PREFIX.length));
    return next();
  } catch {
    // Invalid signature, malformed or expired token.
    return next(AppError.unauthorized('Invalid or expired token'));
  }
}

module.exports = authenticate;
