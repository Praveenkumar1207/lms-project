const express = require('express');
const router = express.Router();
const enrolmentController = require('../../controllers/enrolmentController');
const authenticate = require('../../middleware/authenticateMiddleware');
const authorize = require('../../middleware/authorizeMiddleware');
const {validateBulkEnrol} = require('../../validations/enrolmentValidation');

// ==========================================
// STUDENT SELF-SERVICE
// ==========================================
// eslint-disable-next-line
router.get('/enrolments', authenticate, authorize('student'), enrolmentController.listOwnEnrolments);
// eslint-disable-next-line
router.post('/courses/:courseId/enrol', authenticate, authorize('student'), enrolmentController.enrolSelf);
// eslint-disable-next-line
router.delete('/courses/:courseId/enrol', authenticate, authorize('student'), enrolmentController.dropSelf);

// ==========================================
// ADMINISTRATIVE MANAGEMENT
// ==========================================
// eslint-disable-next-line
router.get('/courses/:courseId/students', authenticate, authorize('teacher', 'tenantadmin', 'superadmin'), enrolmentController.listCourseStudents);
// eslint-disable-next-line
router.get('/tenant/enrolments', authenticate, authorize('tenantadmin'), enrolmentController.listTenantEnrolments);
// eslint-disable-next-line
router.post('/tenant/enrolments/bulk', authenticate, authorize('tenantadmin'), validateBulkEnrol, enrolmentController.bulkEnrol);
// eslint-disable-next-line
router.delete('/tenant/enrolments/:enrolmentId', authenticate, authorize('tenantadmin'), enrolmentController.adminDropEnrolment);

module.exports = router;
