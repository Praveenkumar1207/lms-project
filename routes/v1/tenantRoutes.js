const express = require('express');
const router = express.Router();
const tenantController = require('../../controllers/tenantController');
const authenticate = require('../../middleware/authenticateMiddleware');
const authorize = require('../../middleware/authorizeMiddleware');
const {validateCreateUser} = require('../../validations/userValidation');

// Enforce strict access control: all routes require valid tenant administrator session
router.use(authenticate);
router.use(authorize('tenantadmin'));

// ==========================================
// TENANT PROFILE & SETTINGS
// ==========================================
router.get('/profile', tenantController.getTenantProfile);
router.patch('/profile', tenantController.updateTenantProfile);
router.get('/settings', tenantController.getTenantSettings);
router.patch('/settings', tenantController.updateTenantSettings);

// ==========================================
// USER MANAGEMENT
// ==========================================
router.get('/users', tenantController.listTenantUsers);
router.post('/users/teachers', validateCreateUser, tenantController.createTeacher);
router.post('/users/students', validateCreateUser, tenantController.createStudent);
router.get('/users/:userId', tenantController.getTenantUser);
router.patch('/users/:userId/status', tenantController.toggleTenantUserStatus);
router.post('/users/:userId/reset-password', tenantController.resetTenantUserPassword);

module.exports = router;
