const attemptService = require('../services/attemptService');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Student submit a quiz attempt
 */
const submitAttempt = asyncHandler(async (req, res) => {
  const {enrolmentId, answers} = req.body;
  const attempt = await attemptService.submitAttempt(
    req.user.tenantId,
    req.user.id,
    req.params.quizId,
    enrolmentId,
    answers,
  );
  return ApiResponse.success(res, attempt, 'Quiz attempt submitted successfully.', 201);
});

/**
 * Student get their own attempt result for a quiz
 */
const getOwnQuizAttempt = asyncHandler(async (req, res) => {
  const attempt = await attemptService.getOwnQuizAttempt(
    req.user.tenantId,
    req.user.id,
    req.params.quizId,
  );
  return ApiResponse.success(res, attempt, 'Own quiz attempt result retrieved successfully.');
});

/**
 * Teacher or Admin list all attempts for a quiz
 */
const listAttempts = asyncHandler(async (req, res) => {
  const attempts = await attemptService.getAttemptsByQuiz(req.user.tenantId, req.params.quizId);
  return ApiResponse.success(res, attempts, 'Quiz attempts list retrieved successfully.');
});

/**
 * Teacher manually grade a student's short-answer question response
 */
const gradeShortAnswer = asyncHandler(async (req, res) => {
  const {questionId, marksAwarded} = req.body;
  const attempt = await attemptService.gradeShortAnswer(
    req.user.tenantId,
    req.user.id,
    req.params.attemptId,
    questionId,
    marksAwarded,
  );
  return ApiResponse.success(res, attempt, 'Short answer question manually graded successfully.');
});

module.exports = {
  submitAttempt,
  getOwnQuizAttempt,
  listAttempts,
  gradeShortAnswer,
};
