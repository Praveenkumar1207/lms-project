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

// ── Course-level announcements (Teacher) — Chandu uses these ──

/**
 * List announcements for a specific course.
 * @param {string} courseId
 */
export const listCourseAnnouncements = async (courseId) => {
  const url = API_PATHS.ANNOUNCEMENTS.COURSE_LIST.replace(':courseId', courseId);
  const response = await api.get(url);
  return response.data;
};

/**
 * Create a course-level announcement.
 * @param {string} courseId
 * @param {Object} data - { title, body }
 */
export const createCourseAnnouncement = async (courseId, data) => {
  const url = API_PATHS.ANNOUNCEMENTS.COURSE_LIST.replace(':courseId', courseId);
  const response = await api.post(url, data);
  return response.data;
};

/**
 * Delete a course announcement.
 * @param {string} courseId
 * @param {string} announcementId
 */
export const deleteCourseAnnouncement = async (courseId, announcementId) => {
  const url = API_PATHS.ANNOUNCEMENTS.COURSE_DETAIL
      .replace(':courseId', courseId)
      .replace(':announcementId', announcementId);
  const response = await api.delete(url);
  return response.data;
};
