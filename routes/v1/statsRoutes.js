const express = require('express');
const router = express.Router();
const statsController = require('../../controllers/statsController');
const authenticate = require('../../middleware/authenticateMiddleware');
const authorize = require('../../middleware/authorizeMiddleware');

router.get('/stats', authenticate, statsController.getStats);
router.get('/tenant/stats', authenticate, authorize('tenantadmin'), statsController.getStats);
router.get('/admin/stats', authenticate, authorize('superadmin'), statsController.getStats);

module.exports = router;
