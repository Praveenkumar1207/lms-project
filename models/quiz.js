const mongoose = require('mongoose');

const quizSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tenant',
      required: [true, 'Tenant ID is required'],
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      required: [true, 'Course ID is required'],
      index: true,
    },
    lessonId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lesson',
      default: null,
      index: true,
    },
    moduleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Module',
      default: null,
    },
    title: {
      type: String,
      required: [true, 'Quiz title is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    passMark: {
      type: Number,
      required: [true, 'Passing percentage is required'],
      min: 0,
      max: 100,
      default: 80,
    },
    allowRetake: {
      type: Boolean,
      default: false,
    },
    timeLimit: {
      type: Number,
      default: 0, // In minutes, 0 = no time limit
    },
    isPublished: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

// Compound indexes
quizSchema.index({tenantId: 1, courseId: 1});

const Quiz = mongoose.model('Quiz', quizSchema);

module.exports = Quiz;
