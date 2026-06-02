const express = require('express');
const router = express.Router();
const questionController = require('../../controllers/questionController');
const authenticate = require('../../middleware/authenticateMiddleware');
const authorize = require('../../middleware/authorizeMiddleware');
const requireOwnership = require('../../middleware/requireOwnershipMiddleware');
const {validateQuestion} = require('../../validations/quizValidation');
const courseService = require('../../services/courseService');

// Preloads course from the quiz in params to check teacher course-ownership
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

// eslint-disable-next-line
router.post('/quizzes/:quizId/questions', authenticate, authorize('teacher', 'tenantadmin'), loadCourseFromQuizParam, requireOwnership, validateQuestion, questionController.addQuestion);
// eslint-disable-next-line
router.patch('/quizzes/:quizId/questions/reorder', authenticate, authorize('teacher', 'tenantadmin'), loadCourseFromQuizParam, requireOwnership, questionController.reorderQuestions);
// eslint-disable-next-line
router.patch('/quizzes/:quizId/questions/:questionId', authenticate, authorize('teacher', 'tenantadmin'), loadCourseFromQuizParam, requireOwnership, validateQuestion, questionController.updateQuestion);
// eslint-disable-next-line
router.delete('/quizzes/:quizId/questions/:questionId', authenticate, authorize('teacher', 'tenantadmin'), loadCourseFromQuizParam, requireOwnership, questionController.deleteQuestion);

module.exports = router;
