// An expected ("operational") error with an HTTP status code,
// e.g. validation failed, not logged in, note not found.
class AppError extends Error {
  /**
   * @param {string} message - Safe message that can be shown to the client.
   * @param {number} statusCode - HTTP status code to respond with.
   * @param {boolean} [isOperational=true] - false marks a programming/unknown error.
   */
  constructor(message, statusCode, isOperational = true) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.isOperational = isOperational;
    Error.captureStackTrace(this, this.constructor);
  }

  static badRequest(message) {
    return new AppError(message, 400);
  }

  static unauthorized(message = 'Not authorized') {
    return new AppError(message, 401);
  }

  static notFound(message = 'Resource not found') {
    return new AppError(message, 404);
  }

  static conflict(message) {
    return new AppError(message, 409);
  }
}

module.exports = AppError;
