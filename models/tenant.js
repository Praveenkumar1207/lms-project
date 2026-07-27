const mongoose = require('mongoose');

const tenantSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Tenant name is required'],
      trim: true,
    },
    slug: {
      type: String,
      required: [true, 'Tenant slug is required'],
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    logoUrl: {
      type: String,
      default: '',
    },
    primaryContact: {
      type: String,
      lowercase: true,
      trim: true,
    },
    plan: {
      type: String,
      enum: ['free', 'basic', 'pro'],
      default: 'free',
    },
    status: {
      type: String,
      enum: ['active', 'suspended'],
      default: 'active',
      index: true,
    },
    settings: {
      allowSelfEnrolment: {
        type: Boolean,
        default: true,
      },
      allowStudentSignup: {
        type: Boolean,
        default: true,
      },
    },
  },
  {
    timestamps: true,
  },
);
const Tenant = mongoose.model('Tenant', tenantSchema);

module.exports = Tenant;
