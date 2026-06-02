const mongoose = require('mongoose');

const announcementSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tenant',
      required: [true, 'Tenant ID is required'],
    },
    scope: {
      type: String,
      enum: ['org', 'course'],
      required: [true, 'Announcement scope is required'],
    },
    courseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Course',
      default: null,
      index: true,
    },
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Author ID is required'],
    },
    title: {
      type: String,
      required: [true, 'Announcement title is required'],
      trim: true,
    },
    body: {
      type: String,
      required: [true, 'Announcement body content is required'],
      trim: true,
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
announcementSchema.index({tenantId: 1, scope: 1});
announcementSchema.index({tenantId: 1, courseId: 1});

const Announcement = mongoose.model('Announcement', announcementSchema);

module.exports = Announcement;
