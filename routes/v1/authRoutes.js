const express = require('express');
const router = express.Router();
const authController = require('../../controllers/authController');
const authenticate = require('../../middleware/authenticateMiddleware');
const {
  validateLogin,
  validateRegister,
  validateChangePassword,
  validateGoogleLogin,
  validateForgotPassword,
  validateResetPassword,
} = require('../../validations/authValidation');

// Public Auth Endpoints (Rate limited)
router.post('/register', validateRegister, authController.register);
router.post('/login', validateLogin, authController.login);
router.post('/google', validateGoogleLogin, authController.googleLogin);
router.post('/forgot-password', validateForgotPassword, authController.forgotPassword);
router.post('/reset-password', validateResetPassword, authController.resetPassword);
router.post('/refresh', authController.refresh);

// Protected Auth Endpoints (JWT authenticate middleware required)
router.post('/logout', authenticate, authController.logout);
router.get('/me', authenticate, authController.getMe);
router.patch('/me', authenticate, authController.updateMe);
// eslint-disable-next-line
router.post('/me/change-password', authenticate, validateChangePassword, authController.changePassword);

module.exports = router;
