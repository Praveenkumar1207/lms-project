const mongoose = require('mongoose');

const resourceSchema = new mongoose.Schema({
  label: {
    type: String,
    required: [true, 'Resource label is required'],
    trim: true,
  },
  url: {
    type: String,
    required: [true, 'Resource URL is required'],
    trim: true,
  },
  type: {
    type: String,
    enum: ['file', 'link'],
    default: 'file',
  },
});

const lessonSchema = new mongoose.Schema(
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
    moduleId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Module',
      required: [true, 'Module ID is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Lesson title is required'],
      trim: true,
    },
    order: {
      type: Number,
      required: [true, 'Lesson order is required'],
    },
    type: {
      type: String,
      enum: ['video', 'text', 'resource', 'mixed'],
      required: [true, 'Lesson type is required'],
    },
    videoUrl: {
      type: String,
      default: '',
    },
    mediaAssetId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'MediaAsset',
      default: null,
    },
    videoDuration: {
      type: Number,
      default: 0, // In seconds
    },
    textContent: {
      type: String,
      default: '',
    },
    resources: {
      type: [resourceSchema],
      default: [],
    },
    isFreePreview: {
      type: Boolean,
      default: false,
    },
    isDeleted: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  {
    timestamps: true,
  },
);

// Indexes
lessonSchema.index({moduleId: 1, order: 1});
lessonSchema.index({tenantId: 1, courseId: 1});
lessonSchema.index({mediaAssetId: 1});

const Lesson = mongoose.model('Lesson', lessonSchema);

module.exports = Lesson;
