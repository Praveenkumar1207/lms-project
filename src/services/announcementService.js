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
export const listOrgAnnouncements = async () => {
  const response = await api.get(API_PATHS.ANNOUNCEMENTS.ORG_LIST);
  return response.data;
};

/**
 * Create an org-level announcement.
 * @param {Object} data - { title, body }
 */
export const createOrgAnnouncement = async (data) => {
  const response = await api.post(API_PATHS.ANNOUNCEMENTS.ORG_LIST, data);
  return response.data;
};

/**
 * Update an org-level announcement.
 * @param {string} announcementId
 * @param {Object} data
 */
export const updateOrgAnnouncement = async (announcementId, data) => {
  const url = API_PATHS.ANNOUNCEMENTS.ORG_DETAIL.replace(':announcementId', announcementId);
  const response = await api.patch(url, data);
  return response.data;
};

/**
 * Delete an org-level announcement.
 * @param {string} announcementId
 */
export const deleteOrgAnnouncement = async (announcementId) => {
  const url = API_PATHS.ANNOUNCEMENTS.ORG_DETAIL.replace(':announcementId', announcementId);
  const response = await api.delete(url);
  return response.data;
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

