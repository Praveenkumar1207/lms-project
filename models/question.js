const mongoose = require('mongoose');

const optionSchema = new mongoose.Schema({
  label: {
    type: String,
    required: [true, 'Option label is required (e.g. A, B, C, D)'],
    trim: true,
  },
  text: {
    type: String,
    required: [true, 'Option text is required'],
    trim: true,
  },
});

const questionSchema = new mongoose.Schema(
  {
    quizId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Quiz',
      required: [true, 'Quiz ID is required'],
      index: true,
    },
    order: {
      type: Number,
      required: [true, 'Question order index is required'],
    },
    type: {
      type: String,
      enum: ['mcq', 'true_false', 'short_answer'],
      required: [true, 'Question type is required'],
    },
    text: {
      type: String,
      required: [true, 'Question text content is required'],
      trim: true,
    },
    options: {
      type: [optionSchema],
      default: [], // Applicable only for MCQ type
    },
    correctOption: {
      type: String,
      default: '', // Applicable for MCQ (e.g., 'A', 'B')
    },
    correctBool: {
      type: Boolean,
      default: null, // Applicable for true_false type
    },
    marks: {
      type: Number,
      default: 1,
      min: 1,
    },
    explanation: {
      type: String,
      default: '',
    },
  },
  {
    timestamps: true,
  },
);

// Indexes
questionSchema.index({quizId: 1, order: 1});

const Question = mongoose.model('Question', questionSchema);

module.exports = Question;
