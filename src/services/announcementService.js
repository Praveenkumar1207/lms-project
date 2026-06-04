import api from './api';
import {API_PATHS} from '../constants/api';

/**
 * announcementService.js — org & course announcement CRUD.
 * Ownership: Praveen (Sprint 9). Also used by Chandu for course announcements.
 */

// ── Org-level announcements (TenantAdmin) ──

/**
 * List all org-level announcements.
 */
export const listOrgAnnouncements = () => {
  return api.get(API_PATHS.ANNOUNCEMENTS.ORG_LIST);
};

/**
 * Create an org-level announcement.
 * @param {Object} data - { title, body }
 */
export const createOrgAnnouncement = (data) => {
  return api.post(API_PATHS.ANNOUNCEMENTS.ORG_LIST, data);
};

/**
 * Update an org-level announcement.
 * @param {string} announcementId
 * @param {Object} data
 */
export const updateOrgAnnouncement = (announcementId, data) => {
  const url = API_PATHS.ANNOUNCEMENTS.ORG_DETAIL.replace(':announcementId', announcementId);
  return api.patch(url, data);
};

/**
 * Delete an org-level announcement.
 * @param {string} announcementId
 */
export const deleteOrgAnnouncement = (announcementId) => {
  const url = API_PATHS.ANNOUNCEMENTS.ORG_DETAIL.replace(':announcementId', announcementId);
  return api.delete(url);
};

// ── Course-level announcements (Teacher) ──

export const getCourseAnnouncements = (courseId) =>
  api.get(API_PATHS.ANNOUNCEMENTS.COURSE_LIST.replace(':courseId', courseId));

export const createCourseAnnouncement = (courseId, data) =>
  api.post(API_PATHS.ANNOUNCEMENTS.COURSE_LIST.replace(':courseId', courseId), data);

export const updateAnnouncement = (courseId, announcementId, data) =>
  api.patch(
      API_PATHS.ANNOUNCEMENTS.COURSE_DETAIL
          .replace(':courseId', courseId)
          .replace(':announcementId', announcementId),
      data,
  );

export const deleteAnnouncement = (courseId, announcementId) =>
  api.delete(
      API_PATHS.ANNOUNCEMENTS.COURSE_DETAIL
          .replace(':courseId', courseId)
          .replace(':announcementId', announcementId),
  );
