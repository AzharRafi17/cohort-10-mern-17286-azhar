// Catches any request that did not match a route and turns it into a 404.
const AppError = require('../utils/AppError');

function notFound(req, res, next) {
  next(AppError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

module.exports = notFound;
