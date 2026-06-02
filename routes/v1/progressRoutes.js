const express = require('express');
const router = express.Router();
const progressController = require('../../controllers/progressController');
const authenticate = require('../../middleware/authenticateMiddleware');
const authorize = require('../../middleware/authorizeMiddleware');
const {validateWatchProgress} = require('../../validations/enrolmentValidation');

// ==========================================
// STUDENT ACTION & INQUIRIES
// ==========================================
// eslint-disable-next-line
router.post('/progress/lessons/:lessonId/complete', authenticate, authorize('student'), progressController.markComplete);
// eslint-disable-next-line
router.post('/progress/lessons/:lessonId/watch', authenticate, authorize('student'), validateWatchProgress, progressController.watchProgress);
// eslint-disable-next-line
router.get('/progress/courses/:courseId', authenticate, authorize('student'), progressController.getOwnCourseProgress);

// ==========================================
// TEACHER & ADMIN INQUIRIES
// ==========================================
// eslint-disable-next-line
router.get('/courses/:courseId/students/:studentId/progress', authenticate, authorize('teacher', 'tenantadmin'), progressController.getStudentCourseProgress);

module.exports = router;
