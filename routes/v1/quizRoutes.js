const express = require('express');
const router = express.Router();
const quizController = require('../../controllers/quizController');
const authenticate = require('../../middleware/authenticateMiddleware');
const authorize = require('../../middleware/authorizeMiddleware');
const requireOwnership = require('../../middleware/requireOwnershipMiddleware');
const {validateQuiz} = require('../../validations/quizValidation');
const courseService = require('../../services/courseService');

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

// Quiz pre-loader middleware (preloads the course from the quiz to verify course ownership!)
const loadCourseFromQuiz = async (req, res, next) => {
  try {
    const {Quiz} = require('../../models'); // corrected lazy import
    const quizQuery = {_id: req.params.quizId};
    if (req.user.role !== 'superadmin') {
      quizQuery.tenantId = req.user.tenantId;
    }
    const quiz = await Quiz.findOne(quizQuery);
    if (!quiz) {
      return next();
    }
    req.resource = await courseService.getCourse(req.user.tenantId, quiz.courseId, req.user.role);
    next();
  } catch (error) {
    next(error);
  }
};

// ==========================================
// COURSE-SCOPED QUIZZES
// ==========================================
// eslint-disable-next-line
router.post('/courses/:courseId/quizzes', authenticate, authorize('teacher', 'tenantadmin'), loadCourse, requireOwnership, validateQuiz, quizController.createQuiz);
// eslint-disable-next-line
router.get('/courses/:courseId/quizzes', authenticate, authorize('teacher', 'tenantadmin', 'superadmin', 'student'), loadCourse, quizController.listQuizzes);

// ==========================================
// QUIZ-SPECIFIC MANAGEMENT
// ==========================================
router.get('/quizzes/:quizId', authenticate, quizController.getQuiz);
// eslint-disable-next-line
router.patch('/quizzes/:quizId', authenticate, authorize('teacher', 'tenantadmin'), loadCourseFromQuiz, requireOwnership, validateQuiz, quizController.updateQuiz);
// eslint-disable-next-line
router.post('/quizzes/:quizId/publish', authenticate, authorize('teacher', 'tenantadmin'), loadCourseFromQuiz, requireOwnership, quizController.publishQuiz);
// eslint-disable-next-line
router.delete('/quizzes/:quizId', authenticate, authorize('teacher', 'tenantadmin'), loadCourseFromQuiz, requireOwnership, quizController.deleteQuiz);

module.exports = router;
