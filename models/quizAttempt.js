const mongoose = require('mongoose');

const studentAnswerSchema = new mongoose.Schema({
  questionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Question',
    required: true,
  },
  selectedOption: {
    type: String,
    default: '',
  },
  selectedBool: {
    type: Boolean,
    default: null,
  },
  textAnswer: {
    type: String,
    default: '',
  },
  isCorrect: {
    type: Boolean,
    default: null, // Will be auto-evaluated or manually graded
  },
  marksAwarded: {
    type: Number,
    default: null,
  },
  gradedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    default: null,
  },
  gradedAt: {
    type: Date,
    default: null,
  },
});

const quizAttemptSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tenant',
      required: [true, 'Tenant ID is required'],
    },
    quizId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz',
      required: [true, 'Quiz ID is required'],
      index: true,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Student ID is required'],
      index: true,
    },
    enrolmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Enrolment',
      required: [true, 'Enrolment ID is required'],
      index: true,
    },
    answers: {
      type: [studentAnswerSchema],
      default: [],
    },
    totalMarks: {
      type: Number,
      required: [true, 'Total marks is required'],
    },
    earnedMarks: {
      type: Number,
      default: 0,
    },
    scorePercent: {
      type: Number,
      default: 0,
    },
    status: {
      type: String,
      enum: ['submitted', 'grading', 'graded'],
      default: 'submitted',
    },
    isPassed: {
      type: Boolean,
      default: false,
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
    gradedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

// Compound indexes
quizAttemptSchema.index({quizId: 1, studentId: 1, enrolmentId: 1}, {unique: true});
quizAttemptSchema.index({tenantId: 1, quizId: 1});
quizAttemptSchema.index({tenantId: 1, studentId: 1});

const QuizAttempt = mongoose.model('QuizAttempt', quizAttemptSchema);

module.exports = QuizAttempt;
