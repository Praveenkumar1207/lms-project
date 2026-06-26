const mongoose = require('mongoose');

const enrolmentSchema = new mongoose.Schema(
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
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Student ID is required'],
      index: true,
    },
    status: {
      type: String,
      enum: ['active', 'completed', 'dropped'],
      default: 'active',
    },
    progressPercent: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    completedLessons: {
      type: Number,
      default: 0,
    },
    lastAccessedLessonId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Lesson',
      default: null,
    },
    enrolledAt: {
      type: Date,
      default: Date.now,
    },
    completedAt: {
      type: Date,
      default: null,
    },
    droppedAt: {
      type: Date,
      default: null,
    },
    enrolledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Enroller ID is required'],
    },
  },
  {
    timestamps: true,
  },
);

// Compound indexes
enrolmentSchema.index({studentId: 1, courseId: 1}, {unique: true}); // Prevent duplicate enrolment
enrolmentSchema.index({tenantId: 1, courseId: 1});
enrolmentSchema.index({tenantId: 1, studentId: 1});
enrolmentSchema.index({tenantId: 1, status: 1});

const Enrolment = mongoose.model('Enrolment', enrolmentSchema);

module.exports = Enrolment;
