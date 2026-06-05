const {body} = require('express-validator');
const validate = require('../middleware/validateMiddleware');

// Validation rules for user login
const validateLogin = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({min: 6})
    .withMessage('Password must be at least 6 characters long'),
  validate,
];

// Validation rules for Student self-registration
const validateRegister = [
  body('name')
    .notEmpty()
    .withMessage('Name is required')
    .trim()
    .isLength({min: 2, max: 100})
    .withMessage('Name must be between 2 and 100 characters long'),
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({min: 8})
    .withMessage('Password must be at least 8 characters long'),
  body('tenantSlug')
    .notEmpty()
    .withMessage('Organization identifier (tenantSlug) is required')
    .trim()
    .isSlug()
    .withMessage('Invalid slug format for organization identifier'),
  validate,
];

// Validation rules for updating own password
const validateChangePassword = [
  body('oldPassword')
    .notEmpty()
    .withMessage('Old password is required'),
  body('newPassword')
    .notEmpty()
    .withMessage('New password is required')
    .isLength({min: 8})
    .withMessage('New password must be at least 8 characters long')
    .custom((value, {req}) => {
      if (value === req.body.oldPassword) {
        throw new Error('New password cannot be the same as the old password');
      }
      return true;
    }),
  validate,
];

const validateGoogleLogin = [
  body('idToken')
    .notEmpty()
    .withMessage('Google ID Token is required'),
  body('tenantSlug')
    .optional()
    .trim()
    .isSlug()
    .withMessage('Invalid slug format for organization identifier'),
  validate,
];

const validateForgotPassword = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  validate,
];

const validateResetPassword = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('otp')
    .notEmpty()
    .withMessage('OTP code is required')
    .isLength({min: 6, max: 6})
    .withMessage('OTP code must be exactly 6 digits'),
  body('password')
    .notEmpty()
    .withMessage('New password is required')
    .isLength({min: 8})
    .withMessage('Password must be at least 8 characters long'),
  validate,
];

module.exports = {
  validateLogin,
  validateRegister,
  validateChangePassword,
  validateGoogleLogin,
  validateForgotPassword,
  validateResetPassword,
};
