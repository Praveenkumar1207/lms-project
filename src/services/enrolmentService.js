import api from './api';
import {API_PATHS} from '../constants/api';

// enrolmentService.js — enrolment-related API calls.

// ── TenantAdmin: enrolment management ──

// List all enrolments within the tenant.
export const listEnrolments = (page = 1, limit = 20, filters = {}) => {
  return api.get(API_PATHS.TENANT.ENROLMENTS, {
    params: {page, limit, ...filters},
  });
};

// Get a single enrolment's detail.
export const getEnrolmentDetail = (enrolmentId) => {
  const url = API_PATHS.TENANT.ENROLMENT_DETAIL.replace(':enrolmentId', enrolmentId);
  return api.get(url);
};

// Bulk-enrol multiple students into a course.
export const bulkEnrol = (payload) => {
  return api.post(API_PATHS.TENANT.BULK_ENROLMENTS, payload);
};

// Admin drop an enrolment by ID.
export const adminDropEnrolment = (enrolmentId) => {
  const url = API_PATHS.TENANT.ENROLMENT_DETAIL
      .replace(':enrolmentId', enrolmentId);
  return api.delete(url);
};

// ── Student: self-enrol in a course ──

// Enrol the current student in a course.
export const enrolInCourse = (courseId) => {
  const url = API_PATHS.COURSES.ENROL.replace(':courseId', courseId);
  return api.post(url);
};

// ── Student: list own enrolments ──

// List all courses the current student is enrolled in.
export const getMyEnrolments = () => {
  return api.get(API_PATHS.ENROLMENTS.MINE);
};

// Drop (un-enrol) from a course.
export const dropSelf = async (courseId) => {
  const url = API_PATHS.COURSES.ENROL.replace(':courseId', courseId);
  const response = await api.delete(url);
  return response.data;
};
