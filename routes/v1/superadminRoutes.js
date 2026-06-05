const express = require('express');
const router = express.Router();
const tenantController = require('../../controllers/superadmin/tenantController');
const userController = require('../../controllers/superadmin/userController');
const statsController = require('../../controllers/statsController');
const tenantRequestController = require('../../controllers/tenantRequestController');
const authenticate = require('../../middleware/authenticateMiddleware');
const authorize = require('../../middleware/authorizeMiddleware');
const {validateResolveRequest} = require('../../validations/tenantRequestValidation');

// Enforce strict access control: all routes require a valid Super Admin session
router.use(authenticate);
router.use(authorize('superadmin'));

// ==========================================
// TENANT REQUESTS
// ==========================================
router.get('/tenant-requests', tenantRequestController.listPendingRequests);
router.post('/tenant-requests/:requestId/resolve',
  validateResolveRequest, tenantRequestController.resolveTenantRequest);

// ==========================================
// TENANT MANAGEMENT
// ==========================================
router.get('/tenants', tenantController.listTenants);
router.post('/tenants', tenantController.createTenant);
router.get('/tenants/:tenantId', tenantController.getTenant);
router.get('/tenants/:tenantId/status', tenantController.getTenantStatus);
router.patch('/tenants/:tenantId', tenantController.updateTenant);
router.patch('/tenants/:tenantId/status', tenantController.setTenantStatus);
router.delete('/tenants/:tenantId', tenantController.deleteTenant);

// ==========================================
// PLATFORM-WIDE USER MANAGEMENT
// ==========================================
router.post('/users/tenant-admin', userController.createTenantAdmin);
router.get('/users', userController.listPlatformUsers);
router.get('/users/:userId', userController.getUser);
router.patch('/users/:userId', userController.updateUser);
router.get('/users/:userId/status', userController.getUserStatus);
router.patch('/users/:userId/status', userController.toggleUserStatus);
router.post('/users/:userId/reset-password', userController.resetPassword);

// ==========================================
// SYSTEM MONITORING & HEALTH
// ==========================================
router.get('/health', statsController.getSystemHealth);

module.exports = router;
