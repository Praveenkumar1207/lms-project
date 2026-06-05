const fs = require('fs/promises');
const lessonService = require('../services/lessonService');
const mediaService = require('../services/mediaService');
const ApiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const asyncHandler = require('../utils/asyncHandler');

const cleanupUploadedFile = async (filePath) => {
  if (!filePath) return;

  try {
    await fs.unlink(filePath);
  } catch (error) {
    console.warn(`[WARN] Failed to remove temporary upload file: ${error.message}`);
  }
};

const normalizeMultipartLessonBody = (body) => {
  if (typeof body.resources === 'string') {
    try {
      body.resources = JSON.parse(body.resources);
    // eslint-disable-next-line
    } catch (error) {
      throw new ApiError(400, 'resources must be valid JSON when sent as multipart/form-data.');
    }
  }

  if (body.videoDuration !== undefined) {
    body.videoDuration = Number(body.videoDuration);
  }

  if (body.order !== undefined) {
    body.order = Number(body.order);
  }

  if (body.isFreePreview !== undefined) {
    body.isFreePreview = body.isFreePreview === true || body.isFreePreview === 'true';
  }
};

/**
 * Create a new lesson inside a module
 */
const createLesson = asyncHandler(async (req, res) => {
  normalizeMultipartLessonBody(req.body);

  if (req.file) {
    try {
      const {mediaAsset} = await mediaService.uploadAndSaveVideo(
        req.user.tenantId,
        req.user.id,
        req.file,
        'lms/videos',
      );

      req.body.videoUrl = mediaAsset.url;
      req.body.mediaAssetId = mediaAsset._id;
      req.body.videoDuration = mediaAsset.duration;
      req.body.type = req.body.type || 'video';
    } catch (error) {
      throw new ApiError(500, `Video upload failed: ${error.message}`);
    } finally {
      await cleanupUploadedFile(req.file.path);
    }
  }

  const lesson = await lessonService.createLesson(
    req.user.tenantId,
    req.params.courseId,
    req.params.moduleId,
    req.body,
  );
  return ApiResponse.success(res, lesson, 'Lesson created successfully.', 201);
});

/**
 * Fetch a single lesson details
 */
const getLesson = asyncHandler(async (req, res) => {
  const lesson = await lessonService.getLesson(
    req.user.tenantId,
    req.params.courseId,
    req.params.moduleId,
    req.params.lessonId,
    req.user.role,
    req.user.id,
  );
  return ApiResponse.success(res, lesson, 'Lesson details retrieved successfully.');
});

/**
 * Update an existing lesson
 */
const updateLesson = asyncHandler(async (req, res) => {
  normalizeMultipartLessonBody(req.body);

  if (req.file) {
    try {
      const {mediaAsset} = await mediaService.uploadAndSaveVideo(
        req.user.tenantId,
        req.user.id,
        req.file,
        'lms/videos',
      );

      req.body.videoUrl = mediaAsset.url;
      req.body.mediaAssetId = mediaAsset._id;
      req.body.videoDuration = mediaAsset.duration;
      req.body.type = req.body.type || 'video';
    } catch (error) {
      throw new ApiError(500, `Video upload failed: ${error.message}`);
    } finally {
      await cleanupUploadedFile(req.file.path);
    }
  }

  const lesson = await lessonService.updateLesson(
    req.user.tenantId,
    req.params.courseId,
    req.params.moduleId,
    req.params.lessonId,
    req.body,
  );
  return ApiResponse.success(res, lesson, 'Lesson details updated successfully.');
});

/**
 * Soft-delete a lesson
 */
const deleteLesson = asyncHandler(async (req, res) => {
  await lessonService.deleteLesson(
    req.user.tenantId,
    req.params.courseId,
    req.params.moduleId,
    req.params.lessonId,
  );
  return ApiResponse.success(res, null, 'Lesson deleted successfully.');
});

/**
 * Reorder lessons inside a module
 */
const reorderLessons = asyncHandler(async (req, res) => {
  const lessons = await lessonService.reorderLessons(
    req.user.tenantId,
    req.params.courseId,
    req.params.moduleId,
    req.body.order,
  );
  return ApiResponse.success(res, lessons, 'Lessons reordered successfully.');
});

const listLessons = asyncHandler(async (req, res) => {
  const lessons = await lessonService.listLessons(
    req.user.tenantId,
    req.params.courseId,
    req.params.moduleId,
    req.user.role,
    req.user.id,
  );
  return ApiResponse.success(res, lessons, 'Module lessons retrieved successfully.');
});

module.exports = {
  createLesson,
  getLesson,
  listLessons,
  updateLesson,
  deleteLesson,
  reorderLessons,
};
