const announcementService = require('../services/announcementService');
const ApiResponse = require('../utils/apiResponse');
const asyncHandler = require('../utils/asyncHandler');

/**
 * Create a new announcement (Tenant Admin or Course Teacher)
 */
const createAnnouncement = asyncHandler(async (req, res) => {
  const announcement = await announcementService.createAnnouncement(
    req.user.tenantId,
    req.user.id,
    req.body,
  );
  return ApiResponse.success(res, announcement, 'Announcement notice created successfully.', 201);
});

/**
 * List announcements (org-level or course-level based on filters)
 */
const listAnnouncements = asyncHandler(async (req, res) => {
  const {scope} = req.query;
  const courseId = req.query.courseId || req.params.courseId;
  const list = await announcementService.listAnnouncements(
    req.user.tenantId,
    {scope, courseId},
    req.user.role,
  );
  return ApiResponse.success(res, list, 'Announcements notices list retrieved.');
});

/**
 * Update an existing notice board entry
 */
const updateAnnouncement = asyncHandler(async (req, res) => {
  const announcement = await announcementService.updateAnnouncement(
    req.user.tenantId,
    req.params.announcementId,
    req.user.id,
    req.user.role,
    req.body,
  );
  return ApiResponse.success(res, announcement, 'Announcement updated successfully.');
});

/**
 * Soft delete an announcement
 */
const deleteAnnouncement = asyncHandler(async (req, res) => {
  await announcementService.deleteAnnouncement(
    req.user.tenantId,
    req.params.announcementId,
    req.user.id,
    req.user.role,
  );
  return ApiResponse.success(res, null, 'Announcement deleted successfully.');
});

module.exports = {
  createAnnouncement,
  listAnnouncements,
  updateAnnouncement,
  deleteAnnouncement,
};
