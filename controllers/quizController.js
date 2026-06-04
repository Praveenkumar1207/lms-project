const quizService = require('../services/quizService');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Create a new quiz attached to a course
 */
const createQuiz = asyncHandler(async (req, res) => {
  const quiz = await quizService.createQuiz(
    req.user.tenantId,
    req.params.courseId,
    req.body,
  );
  return ApiResponse.success(res, quiz, 'Quiz created successfully in draft mode.', 201);
});

/**
 * List all quizzes inside a course
 */
const listQuizzes = asyncHandler(async (req, res) => {
  const quizzes = await quizService.listQuizzes(req.user.tenantId,
    req.params.courseId, req.user.role);
  return ApiResponse.success(res, quizzes, 'Course quizzes list retrieved.');
});

/**
 * Fetch a single quiz details with nested questions (scoping student vs teacher answers projection)
 */
const getQuiz = asyncHandler(async (req, res) => {
  const isStudent = req.user.role === 'student';
  const isReview = req.query.review === 'true';
  const result = await quizService.getQuiz(
    req.user.tenantId,
    req.params.quizId,
    isStudent,
    req.user.role,
    req.user.id,
    isReview,
  );
  return ApiResponse.success(res, result, 'Quiz details retrieved successfully.');
});

/**
 * Update quiz configurations
 */
const updateQuiz = asyncHandler(async (req, res) => {
  const quiz = await quizService.updateQuiz(req.user.tenantId, req.params.quizId, req.body);
  return ApiResponse.success(res, quiz, 'Quiz configurations updated successfully.');
});

/**
 * Delete a quiz
 */
const deleteQuiz = asyncHandler(async (req, res) => {
  await quizService.deleteQuiz(req.user.tenantId, req.params.quizId);
  return ApiResponse.success(res, null, 'Quiz deleted successfully.');
});

/**
 * Publish a quiz
 */
const publishQuiz = asyncHandler(async (req, res) => {
  const quiz = await quizService.publishQuiz(req.user.tenantId, req.params.quizId);
  return ApiResponse.success(res, quiz, 'Quiz published successfully.');
});

module.exports = {
  createQuiz,
  listQuizzes,
  getQuiz,
  updateQuiz,
  deleteQuiz,
  publishQuiz,
};
