const courseService = require('../services/courseService');
const userService = require('../services/userService');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');
const mediaService = require('../services/mediaService');
const ApiError = require('../utils/apiError');
const logger = require('../utils/logger');
const fs = require('fs/promises');

const cleanupUploadedFile = async (filePath) => {
  if (!filePath) return;
  try {
    await fs.unlink(filePath);
  } catch (error) {
    logger.warn(`Failed to remove temporary upload file: ${error.message}`);
  }
};

// Create a new course (Teacher only)
const createCourse = asyncHandler(async (req, res) => {
  if (req.file) {
    try {
      const uploadResult = await mediaService.uploadImage(req.file.path, 'lms/thumbnails');
      req.body.thumbnailUrl = uploadResult.secure_url;
    } catch (error) {
      throw new ApiError(500, `Thumbnail upload failed: ${error.message}`);
    } finally {
      await cleanupUploadedFile(req.file.path);
    }
  }

  const course = await courseService.createCourse(req.user.tenantId, req.user.id, req.body);
  return ApiResponse.success(res, course, 'Course created successfully in draft mode.', 201);
});

// List courses with tenant and role scoping
const listCourses = asyncHandler(async (req, res) => {
  const {difficulty, categoryId, teacherId, status, search, page, limit} = req.query;
  const pageNum = parseInt(page, 10) || 1;
  const limitNum = parseInt(limit, 10) || 20;

  const result = await courseService.listCourses(
    req.user.tenantId,
    {difficulty, categoryId, teacherId, status, search},
    pageNum,
    limitNum,
    req.user.role,
    req.user.id,
  );

  return ApiResponse.success(res, result, 'Courses list retrieved successfully.');
});

// Get details of a single course
const getCourse = asyncHandler(async (req, res) => {
  // If preloaded by a middleware, use it
  // eslint-disable-next-line
  const course = req.resource || await courseService.getCourse(req.user.tenantId, req.params.courseId, req.user.role);
  return ApiResponse.success(res, course, 'Course details retrieved successfully.');
});

// Update course details (Teacher owner or Tenant Admin)
const updateCourse = asyncHandler(async (req, res) => {
  if (req.file) {
    try {
      const uploadResult = await mediaService.uploadImage(req.file.path, 'lms/thumbnails');
      req.body.thumbnailUrl = uploadResult.secure_url;
    } catch (error) {
      throw new ApiError(500, `Thumbnail upload failed: ${error.message}`);
    } finally {
      await cleanupUploadedFile(req.file.path);
    }
  }

  const course = await courseService.updateCourse(req.user.tenantId, req.params.courseId, req.body);
  return ApiResponse.success(res, course, 'Course details updated successfully.');
});

// Publish a course (Tenant Admin only)
const publishCourse = asyncHandler(async (req, res) => {
  const course = await courseService.publishCourse(
    req.user.tenantId,
    req.params.courseId,
    req.body,
  );
  return ApiResponse.success(res, course, 'Course published successfully.');
});

// Archive a course (Tenant Admin only)
const archiveCourse = asyncHandler(async (req, res) => {
  const course = await courseService.archiveCourse(req.user.tenantId, req.params.courseId);
  return ApiResponse.success(res, course, 'Course archived successfully.');
});

// Soft delete a course (Tenant Admin only)
const deleteCourse = asyncHandler(async (req, res) => {
  await courseService.deleteCourse(req.user.tenantId, req.params.courseId);
  return ApiResponse.success(res, null, 'Course soft-deleted successfully.');
});

// List all educators in the same tenant
const getEducators = asyncHandler(async (req, res) => {
  const educators = await userService.listTenantEducators(req.user.tenantId);
  return ApiResponse.success(res, educators, 'Educators list retrieved successfully.');
});

// Purchase a paid course (Student only)
const purchaseCourse = asyncHandler(async (req, res) => {
  const result = await courseService.purchaseCourse(
    req.user.tenantId,
    req.user.id,
    req.params.courseId,
    req.body,
  );
  return ApiResponse.success(res, result, 'Course purchased successfully.', 201);
});

module.exports = {
  createCourse,
  listCourses,
  getCourse,
  updateCourse,
  publishCourse,
  archiveCourse,
  deleteCourse,
  getEducators,
  purchaseCourse,
};
