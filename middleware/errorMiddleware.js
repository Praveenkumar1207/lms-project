const ApiError = require('../utils/apiError');
const ApiResponse = require('../utils/apiResponse');
const {NODE_ENV} = require('../config');
const logger = require('../utils/logger');

const errorHandler = (err, req, res, next) => {
  let error = {...err};
  error.message = err.message;

  // Log error for developers
  if (NODE_ENV !== 'test') {
    logger.error(`${err.name || 'Error'}: ${err.message}`);
    if (err.stack && NODE_ENV === 'development') {
      logger.error(err.stack);
    }
  }

  // Handle Mongoose Bad ObjectId (CastError)
  if (err.name === 'CastError') {
    const message = `Resource not found with id of ${err.value}`;
    error = new ApiError(404, message);
  }

  // Handle Mongoose Duplicate Key (11000)
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue)[0];
    const message = `Duplicate value entered for ${field} field.`;
    error = new ApiError(409, message);
  }

  // Handle Mongoose Validation Error
  if (err.name === 'ValidationError') {
    const message = Object.values(err.errors).map((val) => val.message).join(', ');
    error = new ApiError(400, message);
  }

  // Handle JWT errors
  if (err.name === 'JsonWebTokenError') {
    const message = 'Invalid token. Please log in again.';
    error = new ApiError(401, message);
  }

  if (err.name === 'TokenExpiredError') {
    const message = 'Token expired. Please log in again.';
    error = new ApiError(401, message);
  }

  // Final Response formatting
  const statusCode = error.statusCode || 500;
  const message = error.message || 'Internal Server Error';
  const errors = error.errors || [];

  return ApiResponse.error(
    res,
    message,
    errors,
    statusCode,
  );
};

module.exports = errorHandler;
