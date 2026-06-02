const express = require('express');
const router = express.Router();
const attemptController = require('../../controllers/attemptController');
const authenticate = require('../../middleware/authenticateMiddleware');
const authorize = require('../../middleware/authorizeMiddleware');
const requireOwnership = require('../../middleware/requireOwnershipMiddleware');
const {validateAttemptSubmit, validateManualGrade} = require('../../validations/attemptValidation');
const courseService = require('../../services/courseService');

// Course pre-loader
const loadCourseFromQuizParam = async (req, res, next) => {
  try {
    const {Quiz} = require('../../models'); // corrected lazy import
    const quiz = await Quiz.findOne({_id: req.params.quizId, tenantId: req.user.tenantId});
    if (!quiz) {
      return next();
    }
    req.resource = await courseService.getCourse(req.user.tenantId, quiz.courseId);
    next();
  } catch (error) {
    next(error);
  }
};

// Student quiz submissions and result inquiry
// eslint-disable-next-line
router.post('/quizzes/:quizId/attempt', authenticate, authorize('student'), validateAttemptSubmit, attemptController.submitAttempt);
// eslint-disable-next-line
router.get('/quizzes/:quizId/attempt/me', authenticate, authorize('student'), attemptController.getOwnQuizAttempt);

// Administrative quiz attempts listings and grading
// eslint-disable-next-line
router.get('/quizzes/:quizId/attempts', authenticate, authorize('teacher', 'tenantadmin'), loadCourseFromQuizParam, requireOwnership, attemptController.listAttempts);
// eslint-disable-next-line
router.patch('/quizzes/:quizId/attempts/:attemptId/grade', authenticate, authorize('teacher'), loadCourseFromQuizParam, requireOwnership, validateManualGrade, attemptController.gradeShortAnswer);

module.exports = router;
