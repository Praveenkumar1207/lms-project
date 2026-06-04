const {Quiz} = require('../models');
const {Question} = require('../models');
const {Course} = require('../models');
const {QuizAttempt} = require('../models');
const ApiError = require('../utils/apiError');

// ==========================================
// QUIZ CRUD SERVICES
// ==========================================

const createQuiz = async (tenantId, courseId, data) => {
  const {title, description, passMark, allowRetake, timeLimit, lessonId, moduleId} = data;

  // Verify course
  const course = await Course.findOne({_id: courseId, tenantId, isDeleted: false});
  if (!course) {
    throw new ApiError(404, 'Course not found.');
  }

  const quiz = await Quiz.create({
    tenantId,
    courseId,
    lessonId: lessonId || null,
    moduleId: moduleId || null,
    title,
    description: description || '',
    passMark: passMark !== undefined ? passMark : 80,
    allowRetake: allowRetake || false,
    timeLimit: timeLimit || 0,
  });

  return quiz;
};

const listQuizzes = async (tenantId, courseId, userRole) => {
  const query = {courseId};
  if (userRole !== 'superadmin') {
    if (userRole === 'student') {
      // Students: only show published quizzes for this course.
      // Do NOT filter by tenantId because the student may be from a different tenant
      // than the course owner (cross-tenant / platform-scoped enrollments).
      query.isPublished = true;
    } else {
      // Teachers and admins: scope to their own tenant for security
      query.tenantId = tenantId;
    }
  }
  const quizzes = await Quiz.find(query).sort({createdAt: -1}).lean();
  const quizIds = quizzes.map((q) => q._id);
  const counts = await Question.aggregate([
    {$match: {quizId: {$in: quizIds}}},
    {$group: {_id: '$quizId', count: {$sum: 1}}},
  ]);
  const countMap = {};
  counts.forEach((c) => {
    countMap[c._id.toString()] = c.count;
  });
  return quizzes.map((q) => ({...q, totalQuestions: countMap[q._id.toString()] || 0}));
};

const getQuiz = async (
  tenantId,
  quizId,
  isStudent = false,
  userRole,
  studentId = null,
  isReview = false,
) => {
  const query = {_id: quizId};
  if (userRole !== 'superadmin') {
    if (userRole !== 'student') {
      query.tenantId = tenantId;
    }
  }
  const quiz = await Quiz.findOne(query);
  if (!quiz) {
    throw new ApiError(404, 'Quiz not found.');
  }

  // Projection logic based on student status
  let questionsQuery = Question.find({quizId}).sort({order: 1});
  if (isStudent) {
    let showCorrect = false;
    if (isReview && studentId) {
      const attempt = await QuizAttempt.findOne({quizId, studentId});
      if (attempt) {
        showCorrect = true;
      }
    }
    if (!showCorrect) {
      questionsQuery = questionsQuery.select('-correctOption -correctBool -explanation');
    }
  }

  const questions = await questionsQuery;

  return {
    quiz,
    questions,
  };
};

const updateQuiz = async (tenantId, quizId, data) => {
  const {title, description, passMark, allowRetake, timeLimit, isPublished} = data;
  const updates = {};

  if (title !== undefined) updates.title = title;
  if (description !== undefined) updates.description = description;
  if (passMark !== undefined) updates.passMark = passMark;
  if (allowRetake !== undefined) updates.allowRetake = allowRetake;
  if (timeLimit !== undefined) updates.timeLimit = timeLimit;
  if (isPublished !== undefined) updates.isPublished = isPublished;

  const quiz = await Quiz.findOneAndUpdate(
    {_id: quizId, tenantId},
    updates,
    {new: true, runValidators: true},
  );

  if (!quiz) {
    throw new ApiError(404, 'Quiz not found.');
  }

  return quiz;
};

const deleteQuiz = async (tenantId, quizId) => {
  const quiz = await Quiz.findOneAndDelete({_id: quizId, tenantId});
  if (!quiz) {
    throw new ApiError(404, 'Quiz not found.');
  }

  // Delete all nested questions
  await Question.deleteMany({quizId});

  return quiz;
};

const publishQuiz = async (tenantId, quizId) => {
  return updateQuiz(tenantId, quizId, {isPublished: true});
};

// ==========================================
// QUESTIONS MANAGEMENT SERVICES
// ==========================================

const addQuestion = async (tenantId, quizId, data) => {
  const {type, text, options, correctOption, correctBool, marks, order, explanation} = data;

  // Verify quiz exists
  const quiz = await Quiz.findOne({_id: quizId, tenantId});
  if (!quiz) {
    throw new ApiError(404, 'Quiz not found.');
  }

  let finalOrder = order;
  if (finalOrder === undefined) {
    const lastQuestion = await Question.findOne({quizId}).sort({order: -1});
    finalOrder = lastQuestion ? lastQuestion.order + 1 : 1;
  }

  const question = await Question.create({
    quizId,
    order: finalOrder,
    type,
    text,
    options: options || [],
    correctOption: correctOption || '',
    correctBool: correctBool !== undefined ? correctBool : null,
    marks: marks || 1,
    explanation: explanation || '',
  });

  return question;
};

const updateQuestion = async (tenantId, quizId, questionId, data) => {
  const {type, text, options, correctOption, correctBool, marks, order, explanation} = data;

  // Verify quiz
  const quiz = await Quiz.findOne({_id: quizId, tenantId});
  if (!quiz) {
    throw new ApiError(404, 'Quiz not found.');
  }

  const updates = {};
  if (type !== undefined) updates.type = type;
  if (text !== undefined) updates.text = text;
  if (options !== undefined) updates.options = options;
  if (correctOption !== undefined) updates.correctOption = correctOption;
  if (correctBool !== undefined) updates.correctBool = correctBool;
  if (marks !== undefined) updates.marks = marks;
  if (order !== undefined) updates.order = order;
  if (explanation !== undefined) updates.explanation = explanation;

  const question = await Question.findOneAndUpdate(
    {_id: questionId, quizId},
    updates,
    {new: true, runValidators: true},
  );

  if (!question) {
    throw new ApiError(404, 'Question not found.');
  }

  return question;
};

const deleteQuestion = async (tenantId, quizId, questionId) => {
  const quiz = await Quiz.findOne({_id: quizId, tenantId});
  if (!quiz) {
    throw new ApiError(404, 'Quiz not found.');
  }

  const question = await Question.findOneAndDelete({_id: questionId, quizId});
  if (!question) {
    throw new ApiError(404, 'Question not found.');
  }

  return question;
};

const reorderQuestions = async (tenantId, quizId, orderedQuestionIds) => {
  const quiz = await Quiz.findOne({_id: quizId, tenantId});
  if (!quiz) {
    throw new ApiError(404, 'Quiz not found.');
  }

  const bulkOperations = orderedQuestionIds.map((questionId, index) => {
    return Question.updateOne(
      {_id: questionId, quizId},
      {order: index + 1},
    );
  });

  await Promise.all(bulkOperations);

  return Question.find({quizId}).sort({order: 1});
};

module.exports = {
  createQuiz,
  listQuizzes,
  getQuiz,
  updateQuiz,
  deleteQuiz,
  publishQuiz,
  addQuestion,
  updateQuestion,
  deleteQuestion,
  reorderQuestions,
};
