const {body, param} = require('express-validator');
const validate = require('../middleware/validateMiddleware');

/**
 * Validation rules for creating a tenant request
 */
const validateCreateRequest = [
  body('tenantName')
    .notEmpty()
    .withMessage('Organization name is required')
    .trim()
    .isLength({min: 2, max: 100})
    .withMessage('Organization name must be between 2 and 100 characters'),
  body('adminName')
    .notEmpty()
    .withMessage('Administrator name is required')
    .trim()
    .isLength({min: 2, max: 100})
    .withMessage('Administrator name must be between 2 and 100 characters'),
  body('adminEmail')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('adminPassword')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({min: 8})
    .withMessage('Password must be at least 8 characters long'),
  validate,
];

/**
 * Validation rules for resolving a tenant request
 */
const validateResolveRequest = [
  param('requestId')
    .isMongoId()
    .withMessage('Invalid request ID format'),
  body('status')
    .isIn(['approved', 'rejected'])
    .withMessage('Status must be either approved or rejected'),
  validate,
];

module.exports = {
  validateCreateRequest,
  validateResolveRequest,
};
