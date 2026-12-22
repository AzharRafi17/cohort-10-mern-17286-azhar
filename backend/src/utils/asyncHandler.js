// Wraps an async route handler so any rejected promise is passed to next(),
// which sends it to the global error middleware. This replaces a try/catch
// in every controller.
const asyncHandler = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};

module.exports = asyncHandler;
