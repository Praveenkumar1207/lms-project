// eslint-disable-next-line
const {body, param} = require('express-validator');
const validate = require('../middleware/validateMiddleware');

/**
 * Validation rules for bulk enroling students
 */
const validateBulkEnrol = [
  body('courseId')
    .notEmpty()
    .withMessage('Course ID is required')
    .isMongoId()
    .withMessage('Invalid Course ID format'),
  body('studentIds')
    .isArray({min: 1})
    .withMessage('studentIds must be a non-empty array of user IDs'),
  body('studentIds.*')
    .isMongoId()
    .withMessage('Each student ID must be a valid Mongo ID'),
  validate,
];

/**
 * Validation rules for submitting lesson watch-time progress
 */
const validateWatchProgress = [
  body('watchedSeconds')
    .isInt({min: 0})
    .withMessage('watchedSeconds must be a positive integer'),
  validate,
];

module.exports = {
  validateBulkEnrol,
  validateWatchProgress,
};
