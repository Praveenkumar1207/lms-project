const {body} = require('express-validator');
const validate = require('../middleware/validateMiddleware');

/**
 * Validation rules for submitting a Quiz Attempt
 */
const validateAttemptSubmit = [
  body('enrolmentId')
    .notEmpty()
    .withMessage('Enrolment ID is required')
    .isMongoId()
    .withMessage('Invalid enrolmentId format'),
  body('answers')
    .isArray({min: 1})
    .withMessage('answers must be a non-empty array'),
  body('answers.*.questionId')
    .notEmpty()
    .withMessage('Each answer must contain a questionId')
    .isMongoId()
    .withMessage('Invalid questionId format'),
  validate,
];

/**
 * Validation rules for teacher manual grading of text responses
 */
const validateManualGrade = [
  body('marksAwarded')
    .notEmpty()
    .withMessage('marksAwarded is required')
    .isInt({min: 0})
    .withMessage('marksAwarded must be a non-negative integer'),
  validate,
];

module.exports = {
  validateAttemptSubmit,
  validateManualGrade,
};
