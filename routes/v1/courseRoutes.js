const express = require('express');
const router = express.Router();
const courseController = require('../../controllers/courseController');
const authenticate = require('../../middleware/authenticateMiddleware');
const authorize = require('../../middleware/authorizeMiddleware');
const requireOwnership = require('../../middleware/requireOwnershipMiddleware');
const {validateCourse, validatePublishCourse} = require('../../validations/courseValidation');
const courseService = require('../../services/courseService');

// All course routes require authenticated session
router.use(authenticate);

// Course pre-loader middleware
const loadCourse = async (req, res, next) => {
  try {
    const {courseId} = req.params;
    if (courseId) {
      req.resource = await courseService.getCourse(req.user.tenantId, courseId, req.user.role);
    }
    next();
  } catch (error) {
    next(error);
  }
};

// Open list and retrieval endpoints (scoped based on user role inside service)
router.get('/', courseController.listCourses);
router.get('/educators', authorize('teacher', 'tenantadmin'), courseController.getEducators);
router.get('/:courseId', loadCourse, courseController.getCourse);

// Teacher-scoped authoring triggers
router.post('/', authorize('teacher'), validateCourse, courseController.createCourse);
// eslint-disable-next-line
router.patch('/:courseId', authorize('teacher', 'tenantadmin'), loadCourse, requireOwnership, validateCourse, courseController.updateCourse);

// Admin-scoped publishing and deletion overrides
router.patch(
  '/:courseId/status',
  authorize('tenantadmin'),
  validatePublishCourse,
  courseController.publishCourse,
);
router.delete('/:courseId', authorize('tenantadmin'), courseController.deleteCourse);

// Student-scoped course purchase endpoint
router.post('/:courseId/purchase', authorize('student'), courseController.purchaseCourse);

module.exports = router;
