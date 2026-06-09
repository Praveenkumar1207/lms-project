const express = require('express');
const router = express.Router();
const authRoutes = require('./authRoutes');
const superadminRoutes = require('./superadminRoutes');
const tenantRoutes = require('./tenantRoutes');
const categoryRoutes = require('./categoryRoutes');
const courseRoutes = require('./courseRoutes');
const moduleRoutes = require('./moduleRoutes');
const lessonRoutes = require('./lessonRoutes');
const enrolmentRoutes = require('./enrolmentRoutes');
const progressRoutes = require('./progressRoutes');
const quizRoutes = require('./quizRoutes');
const questionRoutes = require('./questionRoutes');
const attemptRoutes = require('./attemptRoutes');
const certificateRoutes = require('./certificateRoutes');
const announcementRoutes = require('./announcementRoutes');
const mediaRoutes = require('./mediaRoutes');
const statsRoutes = require('./statsRoutes');
const auditRoutes = require('./auditRoutes');
const supportRoutes = require('./supportRoutes');
const publicTenantController = require('../../controllers/publicTenantController');
const tenantRequestController = require('../../controllers/tenantRequestController');
const {validateCreateRequest} = require('../../validations/tenantRequestValidation');

// Mount routes
// Public tenant endpoints
router.post('/tenants/register', publicTenantController.registerTenant);
router.get('/tenants/public', publicTenantController.getPublicTenants);
router.post('/tenants/request', validateCreateRequest, tenantRequestController.createTenantRequest);

// Health check endpoint
router.get('/', (req, res) => {
  res.json({ok: true, message: 'Multi-Tenant LMS API is active'});
});

router.use('/auth', authRoutes);
router.use('/admin', superadminRoutes);
router.use('/tenant', tenantRoutes);
router.use('/categories', categoryRoutes);
router.use('/courses', courseRoutes);
router.use('/courses/:courseId/modules', moduleRoutes);
router.use('/courses/:courseId/modules/:moduleId/lessons', lessonRoutes);

// Explicit absolute-path mapped routers
router.use('/', enrolmentRoutes);
router.use('/', progressRoutes);
router.use('/', quizRoutes);
router.use('/', questionRoutes);
router.use('/', attemptRoutes);
router.use('/', certificateRoutes);
router.use('/', announcementRoutes);
router.use('/media', mediaRoutes);
router.use('/', statsRoutes);
router.use('/', auditRoutes);
router.use('/support', supportRoutes);

module.exports = router;
