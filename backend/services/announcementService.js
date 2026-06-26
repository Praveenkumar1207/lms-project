const {Announcement} = require('../models');
const {Course} = require('../models');
const ApiError = require('../utils/apiError');

const createAnnouncement = async (tenantId, authorId, data) => {
  const {scope, courseId, title, body} = data;

  if (scope === 'course') {
    if (!courseId) {
      throw new ApiError(400, 'courseId is required for course-scoped announcements.');
    }
    // Verify course exists
    const course = await Course.findOne({_id: courseId, tenantId, isDeleted: false});
    if (!course) {
      throw new ApiError(404, 'Course not found.');
    }
  }

  const announcement = await Announcement.create({
    tenantId,
    scope,
    courseId: scope === 'course' ? courseId : null,
    authorId,
    title,
    body,
  });

  return announcement;
};

const listAnnouncements = async (tenantId, queryParams, userRole) => {
  const {scope, courseId} = queryParams;

  const query = {isDeleted: false};
  if (userRole !== 'superadmin') {
    query.tenantId = tenantId;
  }
  if (scope) query.scope = scope;
  if (courseId) query.courseId = courseId;

  return Announcement.find(query)
    .populate('authorId', 'name email role avatarUrl')
    .sort({createdAt: -1});
};

const updateAnnouncement = async (tenantId, announcementId, authorId, role, data) => {
  const {title, body} = data;

  // eslint-disable-next-line
  const announcement = await Announcement.findOne({_id: announcementId, tenantId, isDeleted: false});
  if (!announcement) {
    throw new ApiError(404, 'Announcement not found.');
  }

  // Permission check: only author or Tenant Admin can modify
  if (role !== 'tenantadmin' && announcement.authorId.toString() !== authorId.toString()) {
    throw new ApiError(403, 'Access Denied. You cannot modify this announcement.');
  }

  if (title !== undefined) announcement.title = title;
  if (body !== undefined) announcement.body = body;

  await announcement.save();

  return announcement;
};

const deleteAnnouncement = async (tenantId, announcementId, authorId, role) => {
  // eslint-disable-next-line
  const announcement = await Announcement.findOne({_id: announcementId, tenantId, isDeleted: false});
  if (!announcement) {
    throw new ApiError(404, 'Announcement not found.');
  }

  // Permission check: only author or Tenant Admin can delete
  if (role !== 'tenantadmin' && announcement.authorId.toString() !== authorId.toString()) {
    throw new ApiError(403, 'Access Denied. You cannot delete this announcement.');
  }

  announcement.isDeleted = true;
  await announcement.save();

  return announcement;
};

module.exports = {
  createAnnouncement,
  listAnnouncements,
  updateAnnouncement,
  deleteAnnouncement,
};
