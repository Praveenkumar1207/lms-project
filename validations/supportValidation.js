const {body} = require('express-validator');
const validate = require('../middleware/validateMiddleware');

const validateContactSupport = [
  body('name')
    .notEmpty()
    .withMessage('Name is required')
    .trim()
    .isLength({min: 2, max: 100})
    .withMessage('Name must be between 2 and 100 characters long'),
  body('message')
    .notEmpty()
    .withMessage('Message is required')
    .trim()
    .isLength({min: 10, max: 2000})
    .withMessage('Message must be between 10 and 2000 characters long'),
  validate,
];

module.exports = {
  validateContactSupport,
};
