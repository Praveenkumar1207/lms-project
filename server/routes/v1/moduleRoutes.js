const express = require('express');
const router = express.Router({mergeParams: true}); // Must merge params to capture :courseId
const moduleController = require('../../controllers/moduleController');
const authenticate = require('../../middleware/authenticateMiddleware');
const authorize = require('../../middleware/authorizeMiddleware');
const requireOwnership = require('../../middleware/requireOwnershipMiddleware');
const {validateModule, validateReorder} = require('../../validations/courseValidation');
const courseService = require('../../services/courseService');

// All module routes require active session
router.use(authenticate);

// Course pre-loader middleware to populate req.resource for requireOwnership checks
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

// GET modules is open to all enrolled/scope users
router.get('/', moduleController.listModules);

// Authoring routes are guarded by teacher ownership or tenantadmin bypass
// eslint-disable-next-line
router.post('/', authorize('teacher', 'tenantadmin'), loadCourse, requireOwnership, validateModule, moduleController.createModule);
// eslint-disable-next-line
router.patch('/reorder', authorize('teacher', 'tenantadmin'), loadCourse, requireOwnership, validateReorder, moduleController.reorderModules);
// eslint-disable-next-line
router.patch('/:moduleId', authorize('teacher', 'tenantadmin'), loadCourse, requireOwnership, validateModule, moduleController.updateModule);
// eslint-disable-next-line
router.delete('/:moduleId', authorize('teacher', 'tenantadmin'), loadCourse, requireOwnership, moduleController.deleteModule);

module.exports = router;
