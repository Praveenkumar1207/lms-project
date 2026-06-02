const quizService = require('../services/quizService');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Add a new question inside a Quiz
 */
const addQuestion = asyncHandler(async (req, res) => {
  const question = await quizService.addQuestion(
    req.user.tenantId,
    req.params.quizId,
    req.body,
  );
  return ApiResponse.success(res, question, 'Question added successfully.', 201);
});

/**
 * Edit an existing quiz question
 */
const updateQuestion = asyncHandler(async (req, res) => {
  const question = await quizService.updateQuestion(
    req.user.tenantId,
    req.params.quizId,
    req.params.questionId,
    req.body,
  );
  return ApiResponse.success(res, question, 'Question details updated successfully.');
});

/**
 * Delete a question from a Quiz
 */
const deleteQuestion = asyncHandler(async (req, res) => {
  await quizService.deleteQuestion(
    req.user.tenantId,
    req.params.quizId,
    req.params.questionId,
  );
  return ApiResponse.success(res, null, 'Question deleted successfully.');
});

/**
 * Bulk reorder questions inside a Quiz
 */
const reorderQuestions = asyncHandler(async (req, res) => {
  const questions = await quizService.reorderQuestions(
    req.user.tenantId,
    req.params.quizId,
    req.body.order,
  );
  return ApiResponse.success(res, questions, 'Questions reordered successfully.');
});

module.exports = {
  addQuestion,
  updateQuestion,
  deleteQuestion,
  reorderQuestions,
};
