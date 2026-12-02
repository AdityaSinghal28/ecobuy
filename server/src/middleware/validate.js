const { AppError } = require('../utils/apiResponse');

function validate(schema, target = 'body') {
  return (req, _res, next) => {
    const result = schema.safeParse(req[target]);
    if (!result.success) {
      const errors = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      return next(new AppError(errors[0]?.message || 'Validation error', 400, errors));
    }
    req[target] = result.data;
    return next();
  };
}

module.exports = validate;

