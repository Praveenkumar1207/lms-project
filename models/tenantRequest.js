const mongoose = require('mongoose');

const tenantRequestSchema = new mongoose.Schema(
  {
    tenantName: {
      type: String,
      required: [true, 'Tenant name is required'],
      trim: true,
    },
    tenantSlug: {
      type: String,
      required: [true, 'Tenant slug is required'],
      lowercase: true,
      trim: true,
    },
    adminName: {
      type: String,
      required: [true, 'Admin name is required'],
      trim: true,
    },
    adminEmail: {
      type: String,
      required: [true, 'Admin email is required'],
      lowercase: true,
      trim: true,
    },
    adminPassword: {
      type: String,
      required: [true, 'Admin password is required'],
    },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
  },
  {
    timestamps: true,
  },
);

const TenantRequest = mongoose.model('TenantRequest', tenantRequestSchema);

module.exports = TenantRequest;
