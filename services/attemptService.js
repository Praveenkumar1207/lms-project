const {QuizAttempt} = require('../models');
const {Quiz} = require('../models');
const {Question} = require('../models');
const {Enrolment} = require('../models');
const ApiError = require('../utils/apiError');

const submitAttempt = async (tenantId, studentId, quizId, enrolmentId, studentAnswers) => {
  // 1. Verify enrolment is active
  // eslint-disable-next-line
  const enrolment = await Enrolment.findOne({_id: enrolmentId, tenantId, studentId, status: 'active'});
  if (!enrolment) {
    throw new ApiError(404, 'Active enrolment not found.');
  }

  // 2. Verify quiz exists and is published
  const quiz = await Quiz.findOne({_id: quizId, isPublished: true});
  if (!quiz || quiz.courseId.toString() !== enrolment.courseId.toString()) {
    throw new ApiError(404, 'Quiz not found or is not published.');
  }

  // 3. Check for existing attempts
  const existingAttempt = await QuizAttempt.findOne({
    quizId, studentId, enrolmentId, tenantId: quiz.tenantId,
  });
  if (existingAttempt) {
    if (!quiz.allowRetake) {
      throw new ApiError(422, 'Retakes are not allowed for this quiz.');
    }
    // Delete previous attempt to satisfy unique index constraint for retaking
    await QuizAttempt.deleteOne({_id: existingAttempt._id});
  }

  // 4. Fetch questions to evaluate answers
  const questions = await Question.find({quizId}).sort({order: 1});
  if (questions.length === 0) {
    throw new ApiError(400, 'Quiz contains no questions.');
  }

  let totalMarks = 0;
  let earnedMarks = 0;
  let requiresManualGrading = false;

  const processedAnswers = questions.map((q) => {
    totalMarks += q.marks || 1;

    // Find student answer
    const sAns = studentAnswers.find((ans) => ans.questionId.toString() === q._id.toString());

    const ansObj = {
      questionId: q._id,
      selectedOption: sAns?.selectedOption || '',
      selectedBool: sAns?.selectedBool !== undefined ? sAns.selectedBool : null,
      textAnswer: sAns?.textAnswer || '',
      isCorrect: null,
      marksAwarded: null,
    };

    if (q.type === 'mcq') {
      // eslint-disable-next-line
      const isCorrect = q.correctOption && sAns?.selectedOption && q.correctOption.toUpperCase() === sAns.selectedOption.toUpperCase();
      ansObj.isCorrect = isCorrect;
      ansObj.marksAwarded = isCorrect ? q.marks : 0;
      earnedMarks += ansObj.marksAwarded;
    } else if (q.type === 'true_false') {
      // eslint-disable-next-line
      const isCorrect = q.correctBool !== null && sAns?.selectedBool !== undefined && q.correctBool === sAns.selectedBool;
      ansObj.isCorrect = isCorrect;
      ansObj.marksAwarded = isCorrect ? q.marks : 0;
      earnedMarks += ansObj.marksAwarded;
    } else if (q.type === 'short_answer') {
      requiresManualGrading = true;
    }

    return ansObj;
  });

  const scorePercent = Math.round((earnedMarks / totalMarks) * 100);
  const status = requiresManualGrading ? 'grading' : 'graded';
  const isPassed = !requiresManualGrading ? scorePercent >= quiz.passMark : false;

  const attempt = await QuizAttempt.create({
    tenantId: quiz.tenantId,
    quizId,
    studentId,
    enrolmentId,
    answers: processedAnswers,
    totalMarks,
    earnedMarks,
    scorePercent,
    status,
    isPassed,
    submittedAt: new Date(),
  });

  // eslint-disable-next-line
  // If fully graded automatically, trigger course progress update since quiz pass might complete the course
  if (status === 'graded') {
    const progressService = require('./progressService'); // lazy import
    await progressService.recalculateCourseProgress(tenantId, studentId, enrolment.courseId);
  }

  return attempt;
};

const gradeShortAnswer = async (tenantId, teacherId, attemptId, questionId, marksAwarded) => {
  const attempt = await QuizAttempt.findOne({_id: attemptId, tenantId});
  if (!attempt) {
    throw new ApiError(404, 'Quiz attempt not found.');
  }

  // Find targeted question to check maximum marks limit
  const question = await Question.findById(questionId);
  if (!question) {
    throw new ApiError(404, 'Question not found.');
  }

  if (marksAwarded > question.marks) {
    // eslint-disable-next-line
    throw new ApiError(400, `Awarded marks (${marksAwarded}) cannot exceed maximum question marks (${question.marks}).`);
  }

  // Locate answer in attempt answers array
  const answerIndex = attempt.answers.findIndex((ans) => ans.questionId.toString() === questionId);
  if (answerIndex === -1) {
    throw new ApiError(404, 'Answer for this question not found in attempt.');
  }

  // Apply grades
  attempt.answers[answerIndex].marksAwarded = marksAwarded;
  attempt.answers[answerIndex].isCorrect = marksAwarded > 0;
  attempt.answers[answerIndex].gradedBy = teacherId;
  attempt.answers[answerIndex].gradedAt = new Date();

  // Recalculate attempt score
  let totalEarned = 0;
  let allGraded = true;

  attempt.answers.forEach((ans) => {
    if (ans.marksAwarded === null) {
      allGraded = false;
    } else {
      totalEarned += ans.marksAwarded;
    }
  });

  attempt.earnedMarks = totalEarned;
  attempt.scorePercent = Math.round((totalEarned / attempt.totalMarks) * 100);

  if (allGraded) {
    const quiz = await Quiz.findById(attempt.quizId);
    attempt.status = 'graded';
    attempt.isPassed = attempt.scorePercent >= (quiz?.passMark || 80);
    attempt.gradedAt = new Date();
  } else {
    attempt.status = 'grading';
  }

  await attempt.save();

  // If fully graded, trigger progress recalculation
  if (attempt.status === 'graded') {
    const enrolment = await Enrolment.findById(attempt.enrolmentId);
    if (enrolment) {
      const progressService = require('./progressService'); // lazy import
      // eslint-disable-next-line
      await progressService.recalculateCourseProgress(enrolment.tenantId, attempt.studentId, enrolment.courseId);
    }
  }

  return attempt;
};

const getAttemptsByQuiz = async (tenantId, quizId) => {
  return QuizAttempt.find({quizId, tenantId})
    .populate('studentId', 'name email avatarUrl')
    .sort({submittedAt: -1});
};

const getOwnQuizAttempt = async (tenantId, studentId, quizId) => {
  // eslint-disable-next-line
  const attempt = await QuizAttempt.findOne({quizId, studentId}).populate('quizId', 'title passMark allowRetake');
  if (!attempt) {
    throw new ApiError(404, 'No quiz attempt found.');
  }
  return attempt;
};

module.exports = {
  submitAttempt,
  gradeShortAnswer,
  getAttemptsByQuiz,
  getOwnQuizAttempt,
};
