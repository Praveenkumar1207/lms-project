import api from './api';
import {API_PATHS} from '../constants/api';

/**
 * Retrieve list of modules for a specific course
 * @param {string} courseId - Course ID
 * @returns {Promise<Array>} list of modules
 */
export const getModules = (courseId) => {
  return api.get(API_PATHS.MODULES.LIST.replace(':courseId', courseId));
};

/**
 * Create a new module inside a course
 * @param {string} courseId - Course ID
 * @param {Object} data - { title, description }
 * @returns {Promise<Object>} created module details
 */
export const createModule = (courseId, data) => {
  return api.post(API_PATHS.MODULES.LIST.replace(':courseId', courseId), data);
};

/**
 * Update an existing module
 * @param {string} courseId - Course ID
 * @param {string} moduleId - Module ID
 * @param {Object} data - Module details to update
 * @returns {Promise<Object>} updated module details
 */
export const updateModule = (courseId, moduleId, data) => {
  return api.patch(
      API_PATHS.MODULES.DETAIL
          .replace(':courseId', courseId)
          .replace(':moduleId', moduleId),
      data,
  );
};

/**
 * Delete a module from a course
 * @param {string} courseId - Course ID
 * @param {string} moduleId - Module ID
 * @returns {Promise<Object>} deletion confirmation
 */
export const deleteModule = (courseId, moduleId) => {
  return api.delete(
      API_PATHS.MODULES.DETAIL
          .replace(':courseId', courseId)
          .replace(':moduleId', moduleId),
  );
};

/**
 * Bulk reorder modules in a course
 * @param {string} courseId - Course ID
 * @param {Array<string>} order - Array of module IDs in new sequence
 * @returns {Promise<Object>} reordered modules
 */
export const reorderModules = (courseId, order) => {
  return api.patch(
      API_PATHS.MODULES.REORDER.replace(':courseId', courseId),
      {order},
  );
};
