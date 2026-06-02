const express = require('express');
const router = express.Router({mergeParams: true}); // Capture parent :courseId and :moduleId
const lessonController = require('../../controllers/lessonController');
const authenticate = require('../../middleware/authenticateMiddleware');
const authorize = require('../../middleware/authorizeMiddleware');
const requireOwnership = require('../../middleware/requireOwnershipMiddleware');
const upload = require('../../middleware/uploadMiddleware');
const {validateLesson, validateReorder} = require('../../validations/courseValidation');
const courseService = require('../../services/courseService');

// All lesson routes require active session
router.use(authenticate);

// Course pre-loader middleware
const loadCourse = async (req, res, next) => {
  try {
    const {courseId} = req.params;
    if (courseId) {
      req.resource = await courseService.getCourse(req.user.tenantId, courseId);
    }
    next();
  } catch (error) {
    next(error);
  }
};

// Open list and retrieval endpoints
router.get('/', lessonController.listLessons);
router.get('/:lessonId', lessonController.getLesson);

// Authoring endpoints require ownership guard
// eslint-disable-next-line
router.post('/', authorize('teacher', 'tenantadmin'), loadCourse, requireOwnership, upload.single('video'), lessonController.createLesson);
// eslint-disable-next-line
router.patch('/reorder', authorize('teacher', 'tenantadmin'), loadCourse, requireOwnership, validateReorder, lessonController.reorderLessons);
// eslint-disable-next-line
router.patch('/:lessonId', authorize('teacher', 'tenantadmin'), loadCourse, requireOwnership, validateLesson, lessonController.updateLesson);
// eslint-disable-next-line
router.delete('/:lessonId', authorize('teacher', 'tenantadmin'), loadCourse, requireOwnership, lessonController.deleteLesson);

module.exports = router;
