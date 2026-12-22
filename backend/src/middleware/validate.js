// Validates req.body against a zod schema. On failure responds 400 with the first message.
// On success req.body is replaced with the cleaned (trimmed, lower-cased) data.
const AppError = require('../utils/AppError');

/**
 * @param {import('zod').ZodType} schema
 */
function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body ?? {});
    if (!result.success) {
      return next(AppError.badRequest(result.error.issues[0].message));
    }
    req.body = result.data;
    return next();
  };
}

module.exports = validate;
