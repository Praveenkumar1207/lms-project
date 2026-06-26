const mongoose = require('mongoose');

const mediaAssetSchema = new mongoose.Schema(
  {
    tenantId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tenant',
      required: [true, 'Tenant ID is required'],
      index: true,
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Uploader user ID is required'],
      index: true,
    },
    resourceType: {
      type: String,
      enum: ['video', 'image', 'raw'],
      default: 'video',
      index: true,
    },
    publicId: {
      type: String,
      required: [true, 'Cloudinary public ID is required'],
      index: true,
    },
    url: {
      type: String,
      required: [true, 'Media URL is required'],
      trim: true,
    },
    duration: {
      type: Number,
      default: 0,
    },
    bytes: {
      type: Number,
      default: 0,
    },
    format: {
      type: String,
      default: '',
    },
    folder: {
      type: String,
      default: 'lms/videos',
    },
    originalFilename: {
      type: String,
      default: '',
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

mediaAssetSchema.index({tenantId: 1, resourceType: 1, createdAt: -1});
mediaAssetSchema.index({tenantId: 1, publicId: 1}, {unique: true});

const MediaAsset = mongoose.model('MediaAsset', mediaAssetSchema);

module.exports = MediaAsset;
