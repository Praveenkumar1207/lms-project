const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tenant',
      required: [true, 'Tenant ID is required'],
      index: true,
    },
    teacherId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Teacher ID is required'],
      index: true,
    },
    educators: {
      type: [{type: mongoose.Schema.Types.ObjectId, ref: 'User'}],
      default: [],
    },
    // Pricing and access control
    price: {
      type: Number,
      default: 0,
    },
    currency: {
      type: String,
      default: 'USD',
    },
    // eslint-disable-next-line
    // saleScope: 'tenant' => only users from same tenant can buy; 'platform' => any tenant users can buy
    saleScope: {
      type: String,
      enum: ['tenant', 'platform'],
      default: 'tenant',
      index: true,
    },
    accessType: {
      type: String,
      enum: ['free_all', 'paid_all', 'paid_tenants'],
      default: 'free_all',
      index: true,
    },
    allowedTenants: {
      type: [{type: mongoose.Schema.Types.ObjectId, ref: 'Tenant'}],
      default: [],
    },
    freeAccessEmails: {
      type: [String],
      default: [],
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      default: null,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Course title is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, 'Course slug is required'],
      trim: true,
      lowercase: true,
    },
    description: {
      type: String,
      required: [true, 'Course description is required'],
      trim: true,
    },
    thumbnailUrl: {
      type: String,
      default: '',
    },
    tags: {
      type: [String],
      default: [],
    },
    difficulty: {
      type: String,
      enum: ['beginner', 'intermediate', 'advanced'],
      default: 'beginner',
    },
    status: {
      type: String,
      enum: ['draft', 'published', 'archived'],
      default: 'draft',
    },
    isSequential: {
      type: Boolean,
      default: false,
    },
    totalLessons: {
      type: Number,
      default: 0,
    },
    tenantName: {
      type: String,
      default: '',
    },
    teacherName: {
      type: String,
      default: '',
    },
    educatorNames: {
      type: [String],
      default: [],
    },
    publishedAt: {
      type: Date,
      default: null,
    },
    archivedAt: {
      type: Date,
      default: null,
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
courseSchema.index({slug: 1, tenantId: 1}, {unique: true});
courseSchema.index({tenantId: 1, status: 1});
courseSchema.index({tenantId: 1, teacherId: 1});
courseSchema.index({tenantId: 1, categoryId: 1});

// Text index for text search capabilities
courseSchema.index({title: 'text', description: 'text'}, {weights: {title: 10, description: 2}});

const Course = mongoose.model('Course', courseSchema);

module.exports = Course;
