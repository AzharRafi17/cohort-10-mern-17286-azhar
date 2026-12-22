// Global error middleware. Registered last in app.js, so every error ends here.
// It logs the error with its stack trace and sends a clean JSON response.
const AppError = require('../utils/AppError');
const logger = require('../utils/logger');

const MYSQL_DUPLICATE_ENTRY = 'ER_DUP_ENTRY';
const INVALID_JSON_TYPE = 'entity.parse.failed';

/**
 * Converts any thrown value into an AppError with the right status code.
 * Unknown errors become a 500 with a generic message (internal details hidden).
 * @param {unknown} err
 * @returns {AppError}
 */
function toAppError(err) {
  if (err instanceof AppError) return err;
  if (err?.code === MYSQL_DUPLICATE_ENTRY) return AppError.conflict('Resource already exists');
  if (err?.type === INVALID_JSON_TYPE) return AppError.badRequest('Request body is not valid JSON');
  // Client errors raised by Express itself (e.g. body too large) are safe to show.
  if (err?.expose && err.status < 500) return new AppError(err.message, err.status);
  return new AppError('Internal server error', 500, false);
}

// Express recognises error middleware by its 4 parameters, so `_next` must stay.
function errorHandler(err, req, res, _next) {
  const appError = toAppError(err);
  const log = req.log || logger;
  const context = { err, statusCode: appError.statusCode, method: req.method, url: req.originalUrl };

  if (appError.statusCode >= 500) {
    log.error(context, 'Unexpected error');
  } else {
    log.warn(context, appError.message);
  }

  res.status(appError.statusCode).json({ success: false, message: appError.message });
}

module.exports = errorHandler;
