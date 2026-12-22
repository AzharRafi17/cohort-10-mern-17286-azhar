// Validates part of the request (body or params) against a zod schema.
// On failure responds 400 with the first message. On success the request part
// is replaced with the cleaned data (trimmed strings, numbers instead of "12", defaults).
const AppError = require('../utils/AppError');

/**
 * @param {import('zod').ZodType} schema
 * @param {'body'|'params'} [source='body']
 */
function validate(schema, source = 'body') {
  return (req, res, next) => {
    const result = schema.safeParse(req[source] ?? {});
    if (!result.success) {
      return next(AppError.badRequest(result.error.issues[0].message));
    }
    req[source] = result.data;
    return next();
  };
}

module.exports = validate;
