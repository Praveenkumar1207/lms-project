const {validationResult} = require('express-validator');
const ApiError = require('../utils/apiError');

/**
 * Validates request inputs based on express-validator rules.
 * Throws a 422 Unprocessable Entity error with detailed field mappings on failure.
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) {
    return next();
  }

  const formattedErrors = errors.array().map((err) => ({
    field: err.path || err.param,
    message: err.msg,
  }));

  next(new ApiError(422, 'Validation failed. Please verify your inputs.', formattedErrors));
};

module.exports = validate;
