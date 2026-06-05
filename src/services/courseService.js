import api from './api';
import {API_PATHS} from '../constants/api';

/**
 * Course Service
 * Contains all the API calls related to course management and course catalogues
 */

/**
 * Retrieve courses with filters (scoping handled by backend role)
 * @param {Object} params - { difficulty, categoryId, teacherId, status, search, page, limit }
 * @returns {Promise<Object>} list of courses + pagination meta
 */
export const getCourses = (params) => {
  return api.get(API_PATHS.COURSES.LIST, {params});
};

/**
 * Get details of a single course by ID
 * @param {string} courseId - Course ID
 * @returns {Promise<Object>} course details
 */
export const getCourse = (courseId) => {
  return api.get(API_PATHS.COURSES.DETAIL.replace(':courseId', courseId));
};

/**
 * Create a new course in draft mode (Teacher only)
 * @param {Object} data - { title, description, difficulty, categoryId, thumbnailUrl, tags, isSequential }
 * @returns {Promise<Object>} created course object
 */
export const createCourse = (data) => {
  return api.post(API_PATHS.COURSES.LIST, data);
};

/**
 * Update course details (Teacher owner or Tenant Admin)
 * @param {string} courseId - Course ID
 * @param {Object} data - Course details to update
 * @returns {Promise<Object>} updated course object
 */
export const updateCourse = (courseId, data) => {
  return api.patch(API_PATHS.COURSES.DETAIL.replace(':courseId', courseId), data);
};

/**
 * Retrieve list of course categories
 * @returns {Promise<Array>} list of categories
 */
export const getCategories = () => {
  return api.get(API_PATHS.CATEGORIES.LIST);
};

/**
 * Retrieve list of educators in the same organization
 * @returns {Promise<Array>} list of educators
 */
export const getEducators = () => {
  return api.get(API_PATHS.COURSES.EDUCATORS);
};

/**
 * Purchase a course using a payment ID (simulated Razorpay capture)
 * @param {string} courseId - Course ID
 * @param {string} paymentId - Payment transaction ID
 * @returns {Promise<Object>} purchase and enrolment details
 */
export const purchaseCourse = (courseId, paymentId) => {
  return api.post(API_PATHS.COURSES.PURCHASE.replace(':courseId', courseId), {paymentId});
};
