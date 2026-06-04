const express = require('express');
const router = express.Router({mergeParams: true}); // Capture parent :courseId and :moduleId
const lessonController = require('../../controllers/lessonController');
const authenticate = require('../../middleware/authenticateMiddleware');
const authorize = require('../../middleware/authorizeMiddleware');
const requireOwnership = require('../../middleware/requireOwnershipMiddleware');
const upload = require('../../middleware/uploadMiddleware');
const {validateLesson, validateReorder} = require('../../validations/courseValidation');
const courseService = require('../../services/courseService');
const logger = require('../../utils/logger');

// All lesson routes require active session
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

const parseMultipartLesson = (req, res, next) => {
  if (typeof req.body.resources === 'string') {
    try {
      req.body.resources = JSON.parse(req.body.resources);
    } catch (err) {
      // Let validation handle it
      logger.error('Error parsing resources', err);
    }
  }
  if (req.body.isFreePreview !== undefined) {
    req.body.isFreePreview = req.body.isFreePreview === true || req.body.isFreePreview === 'true';
  }
  next();
};

// Open list and retrieval endpoints
router.get('/', lessonController.listLessons);
router.get('/:lessonId', lessonController.getLesson);

// Authoring endpoints require ownership guard
// eslint-disable-next-line
router.post('/', authorize('teacher', 'tenantadmin'), loadCourse, requireOwnership, upload.single('video'), parseMultipartLesson, validateLesson, lessonController.createLesson);
// eslint-disable-next-line
router.patch('/reorder', authorize('teacher', 'tenantadmin'), loadCourse, requireOwnership, validateReorder, lessonController.reorderLessons);
// eslint-disable-next-line
router.patch('/:lessonId', authorize('teacher', 'tenantadmin'), loadCourse, requireOwnership, upload.single('video'), parseMultipartLesson, validateLesson, lessonController.updateLesson);
// eslint-disable-next-line
router.delete('/:lessonId', authorize('teacher', 'tenantadmin'), loadCourse, requireOwnership, lessonController.deleteLesson);

module.exports = router;
