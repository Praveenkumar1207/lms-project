const fs = require('fs/promises');
const mediaService = require('../services/mediaService');
const ApiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');
const logger = require('../utils/logger');

const cleanupUploadedFile = async (filePath) => {
  if (!filePath) return;

  try {
    await fs.unlink(filePath);
  } catch (error) {
    logger.warn(`Failed to remove temporary upload file: ${error.message}`);
  }
};

// Handle request to generate a signed upload request to Cloudinary
const signUpload = asyncHandler(async (req, res) => {
  const {folder, resourceType} = req.body;
  const signatureData = await mediaService.generateUploadSignature(folder, resourceType);
  // eslint-disable-next-line
  return ApiResponse.success(res, signatureData, 'Signed upload credentials generated successfully.');
});

const uploadVideo = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Video file is required. Use multipart/form-data field name `video`.');
  }

  try {
    const folder = req.body.folder || 'lms/videos';
    const {uploadResult, mediaAsset} = await mediaService.uploadAndSaveVideo(
      req.user.tenantId,
      req.user.id,
      req.file,
      folder,
    );

    return ApiResponse.success(
      res,
      {
        mediaId: mediaAsset._id,
        videoUrl: mediaAsset.url,
        videoDuration: mediaAsset.duration,
        publicId: mediaAsset.publicId,
        resourceType: mediaAsset.resourceType,
        bytes: mediaAsset.bytes,
        format: mediaAsset.format,
        cloudinary: uploadResult,
      },
      'Video uploaded successfully.',
      201,
    );
  } catch (error) {
    throw new ApiError(500, `Video upload failed: ${error.message}`);
  } finally {
    await cleanupUploadedFile(req.file.path);
  }
});

const listVideos = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 20;
  const result = await mediaService.listVideoAssets(req.user.tenantId, page, limit);

  return ApiResponse.success(res, result, 'Video media library retrieved successfully.');
});

module.exports = {
  signUpload,
  uploadVideo,
  listVideos,
};
