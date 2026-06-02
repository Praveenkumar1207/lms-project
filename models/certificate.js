const mongoose = require('mongoose');

const certificateSchema = new mongoose.Schema(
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
    },
    teacherId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Teacher ID is required'],
    },
    certificateNumber: {
      type: String,
      required: [true, 'Certificate number is required'],
      unique: true,
    },
    verificationCode: {
      type: String,
      required: [true, 'Verification code is required'],
      unique: true,
    },
    issuedAt: {
      type: Date,
      default: Date.now,
    },
    pdfUrl: {
      type: String,
      default: '',
    },
    studentName: {
      type: String,
      required: [true, 'Student name snapshot is required'],
      trim: true,
    },
    courseName: {
      type: String,
      required: [true, 'Course name snapshot is required'],
      trim: true,
    },
    tenantName: {
      type: String,
      required: [true, 'Tenant name snapshot is required'],
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

// Indexes
certificateSchema.index({tenantId: 1, courseId: 1});

const Certificate = mongoose.model('Certificate', certificateSchema);

module.exports = Certificate;
