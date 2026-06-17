const express = require('express');
const router = express.Router();
const auditController = require('../../controllers/auditController');
const authenticate = require('../../middleware/authenticateMiddleware');
const authorize = require('../../middleware/authorizeMiddleware');

// Super admin audit logs route
router.get(
  '/admin/audit-logs',
  authenticate,
  authorize('superadmin'),
  auditController.getPlatformAuditLogs,
);

// Tenant admin audit logs route
router.get(
  '/tenant/audit-logs',
  authenticate,
  authorize('tenantadmin'),
  auditController.getTenantAuditLogs,
);

module.exports = router;
