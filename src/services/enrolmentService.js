import api from './api';
import {API_PATHS} from '../constants/api';

/**
 * enrolmentService.js — enrolment-related API calls.
 *
 * Ownership: Praveen (Sprint 8).
 * Note: Chandu may add `enrolInCourse` early in Sprint 4 for student catalogue.
 * Coordinate before adding functions — never duplicate.
 */

// ── TenantAdmin: enrolment management ──

/**
 * List all enrolments within the tenant.
 * @param {number} [page=1]
 * @param {number} [limit=20]
 * @param {Object} [filters] - { courseId, studentId, status }
 */
export const listEnrolments = async (page = 1, limit = 20, filters = {}) => {
  const response = await api.get(API_PATHS.TENANT.ENROLMENTS, {
    params: {page, limit, ...filters},
  });
  return response.data;
};

/**
 * Get a single enrolment's detail.
 * @param {string} enrolmentId
 */
export const getEnrolmentDetail = async (enrolmentId) => {
  const url = API_PATHS.TENANT.ENROLMENT_DETAIL.replace(':enrolmentId', enrolmentId);
  const response = await api.get(url);
  return response.data;
};

/**
 * Bulk-enrol multiple students into a course.
 * @param {Object} payload - { courseId, studentIds: string[] }
 */
export const bulkEnrol = async (payload) => {
  const response = await api.post(API_PATHS.TENANT.BULK_ENROLMENTS, payload);
  return response.data;
};

// ── Student: self-enrol in a course (Chandu adds this in Sprint 4) ──

/**
 * Enrol the current student in a course.
 * @param {string} courseId
 */
export const enrolInCourse = async (courseId) => {
  const url = API_PATHS.COURSES.ENROL.replace(':courseId', courseId);
  const response = await api.post(url);
  return response.data;
};

// ── Student: list own enrolments ──

/**
 * List all courses the current student is enrolled in.
 */
export const getMyEnrolments = async () => {
  const response = await api.get(API_PATHS.ENROLMENTS.MINE);
  return response.data;
};

/**
 * Drop (un-enrol) from a course.
 * @param {string} courseId
 */
export const dropSelf = async (courseId) => {
  const url = API_PATHS.COURSES.ENROL.replace(':courseId', courseId);
  const response = await api.delete(url);
  return response.data;
};
