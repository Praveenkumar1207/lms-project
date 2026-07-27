const cloudinary = require('../utils/cloudinary');
const {CLOUDINARY_API_KEY, CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_SECRET} = require('../config');
const {MediaAsset} = require('../models');

// Generate a signed upload signature for direct-to-cloudinary uploads
const generateUploadSignature = async (folder = 'lms', resourceType = 'video') => {
  const timestamp = Math.round(new Date().getTime() / 1000);

  // Graceful fallback for local development if Cloudinary is not configured or uses a placeholder
  // eslint-disable-next-line
  if (!CLOUDINARY_API_SECRET || CLOUDINARY_API_SECRET === 'dev_cloudinary_secret_key' || !CLOUDINARY_API_KEY) {
    return {
      signature: 'mock_signature_for_local_development_only',
      timestamp,
      cloudName: CLOUDINARY_CLOUD_NAME || 'mock_cloud',
      apiKey: CLOUDINARY_API_KEY || 'mock_key',
      folder,
    };
  }

  const paramsToSign = {
    timestamp,
    folder,
  };

  const signature = cloudinary.utils.api_sign_request(paramsToSign, CLOUDINARY_API_SECRET);

  return {
    signature,
    timestamp,
    cloudName: CLOUDINARY_CLOUD_NAME,
    apiKey: CLOUDINARY_API_KEY,
    folder,
  };
};

// Delete a media asset from Cloudinary
const deleteMedia = async (publicId, resourceType = 'image') => {
  if (!CLOUDINARY_API_SECRET || CLOUDINARY_API_SECRET === 'dev_cloudinary_secret_key') {
    return {result: 'ok'};
  }
  return new Promise((resolve, reject) => {
    cloudinary.uploader.destroy(
      publicId,
      {resource_type: resourceType},
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      },
    );
  });
};

const uploadVideo = async (filePath, folder = 'lms/videos') => {
  return cloudinary.uploader.upload(filePath, {
    resource_type: 'video',
    folder,
  });
};

// eslint-disable-next-line
const saveVideoAsset = async (tenantId, uploadedBy, uploadResult, file = {}, folder = 'lms/videos') => {
  return MediaAsset.create({
    tenantId,
    uploadedBy,
    resourceType: uploadResult.resource_type || 'video',
    publicId: uploadResult.public_id,
    url: uploadResult.secure_url,
    duration: Math.ceil(uploadResult.duration || 0),
    bytes: uploadResult.bytes || file.size || 0,
    format: uploadResult.format || '',
    folder,
    originalFilename: file.originalname || '',
  });
};

const uploadAndSaveVideo = async (tenantId, uploadedBy, file, folder = 'lms/videos') => {
  const uploadResult = await uploadVideo(file.path, folder);
  const mediaAsset = await saveVideoAsset(tenantId, uploadedBy, uploadResult, file, folder);

  return {
    uploadResult,
    mediaAsset,
  };
};

const listVideoAssets = async (tenantId, page = 1, limit = 20) => {
  const skip = (page - 1) * limit;
  const query = {tenantId, resourceType: 'video', isDeleted: false};

  const total = await MediaAsset.countDocuments(query);
  const videos = await MediaAsset.find(query)
    .populate('uploadedBy', 'name email role')
    .sort({createdAt: -1})
    .skip(skip)
    .limit(limit);

  return {
    videos,
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
  };
};

const uploadImage = async (filePath, folder = 'lms/thumbnails') => {
  if (!CLOUDINARY_API_SECRET || CLOUDINARY_API_SECRET === 'dev_cloudinary_secret_key') {
    return {
      secure_url: 'https://res.cloudinary.com/lms_mock/image/upload/placeholder.png',
      public_id: 'mock_thumbnail_id',
    };
  }
  return cloudinary.uploader.upload(filePath, {
    resource_type: 'image',
    folder,
  });
};

module.exports = {
  generateUploadSignature,
  deleteMedia,
  uploadVideo,
  saveVideoAsset,
  uploadAndSaveVideo,
  listVideoAssets,
  uploadImage,
};
