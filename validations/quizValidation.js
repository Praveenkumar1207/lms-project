const {body} = require('express-validator');
const validate = require('../middleware/validateMiddleware');

/**
 * Validation rules for creating/updating a Quiz
 */
const validateQuiz = [
  body('title')
    .notEmpty()
    .withMessage('Quiz title is required')
    .trim()
    .isLength({min: 2, max: 100})
    .withMessage('Quiz title must be between 2 and 100 characters'),
  body('description')
    .optional()
    .trim(),
  body('passMark')
    .optional()
    .isInt({min: 0, max: 100})
    .withMessage('passMark must be an integer between 0 and 100'),
  body('allowRetake')
    .optional()
    .isBoolean()
    .withMessage('allowRetake must be a boolean'),
  body('timeLimit')
    .optional()
    .isInt({min: 0})
    .withMessage('timeLimit must be a non-negative integer (minutes)'),
  body('lessonId')
    .optional()
    .isMongoId()
    .withMessage('Invalid lessonId format'),
  body('moduleId')
    .optional()
    .isMongoId()
    .withMessage('Invalid moduleId format'),
  validate,
];

/**
 * Validation rules for adding/editing a Quiz Question
 */
const validateQuestion = [
  body('type')
    .notEmpty()
    .withMessage('Question type is required')
    .isIn(['mcq', 'true_false', 'short_answer'])
    .withMessage('Question type must be one of: mcq, true_false, short_answer'),
  body('text')
    .notEmpty()
    .withMessage('Question text prompt is required')
    .trim(),
  body('order')
    .optional()
    .isInt({min: 1})
    .withMessage('Question order must be a positive integer'),
  body('marks')
    .optional()
    .isInt({min: 1})
    .withMessage('Question marks must be a positive integer'),
  body('options')
    .optional()
    .isArray()
    .withMessage('Options must be an array'),
  body('options.*.label')
    .optional()
    .notEmpty()
    .withMessage('Option label is required (e.g. A, B)')
    .trim(),
  body('options.*.text')
    .optional()
    .notEmpty()
    .withMessage('Option text is required')
    .trim(),
  body('correctOption')
    .optional()
    .trim()
    .isLength({max: 2})
    .withMessage('Invalid correctOption format'),
  body('correctBool')
    .optional()
    .isBoolean()
    .withMessage('correctBool must be a boolean'),
  body('explanation')
    .optional()
    .trim(),
  validate,
];

module.exports = {
  validateQuiz,
  validateQuestion,
};
