import api from './api';
import {API_PATHS} from '../constants/api';

/**
 * Retrieve list of lessons inside a module
 * @param {string} courseId - Course ID
 * @param {string} moduleId - Module ID
 * @returns {Promise<Array>} list of lessons
 */
export const getLessons = (courseId, moduleId) => {
  return api.get(
      API_PATHS.LESSONS.LIST
          .replace(':courseId', courseId)
          .replace(':moduleId', moduleId),
  );
};

/**
 * Retrieve a single lesson by ID
 */
export const getLesson = (courseId, moduleId, lessonId) => {
  return api.get(
      API_PATHS.LESSONS.DETAIL
          .replace(':courseId', courseId)
          .replace(':moduleId', moduleId)
          .replace(':lessonId', lessonId),
  );
};

/**
 * Create a new lesson inside a module
 * @param {string} courseId - Course ID
 * @param {string} moduleId - Module ID
 * @param {Object} data - Lesson details (title, type, isFreePreview)
 * @returns {Promise<Object>} created lesson details
 */
export const createLesson = (courseId, moduleId, data) => {
  return api.post(
      API_PATHS.LESSONS.LIST
          .replace(':courseId', courseId)
          .replace(':moduleId', moduleId),
      data,
  );
};

/**
 * Update an existing lesson details
 * @param {string} courseId - Course ID
 * @param {string} moduleId - Module ID
 * @param {string} lessonId - Lesson ID
 * @param {Object} data - Lesson details to update
 * @returns {Promise<Object>} updated lesson details
 */
export const updateLesson = (courseId, moduleId, lessonId, data) => {
  return api.patch(
      API_PATHS.LESSONS.DETAIL
          .replace(':courseId', courseId)
          .replace(':moduleId', moduleId)
          .replace(':lessonId', lessonId),
      data,
  );
};

/**
 * Delete a lesson from a module
 * @param {string} courseId - Course ID
 * @param {string} moduleId - Module ID
 * @param {string} lessonId - Lesson ID
 * @returns {Promise<Object>} deletion confirmation
 */
export const deleteLesson = (courseId, moduleId, lessonId) => {
  return api.delete(
      API_PATHS.LESSONS.DETAIL
          .replace(':courseId', courseId)
          .replace(':moduleId', moduleId)
          .replace(':lessonId', lessonId),
  );
};

/**
 * Bulk reorder lessons in a module
 * @param {string} courseId - Course ID
 * @param {string} moduleId - Module ID
 * @param {Array<string>} order - Array of lesson IDs in new sequence
 * @returns {Promise<Object>} reordered lessons
 */
export const reorderLessons = (courseId, moduleId, order) => {
  return api.patch(
      API_PATHS.LESSONS.REORDER
          .replace(':courseId', courseId)
          .replace(':moduleId', moduleId),
      {order},
  );
};
