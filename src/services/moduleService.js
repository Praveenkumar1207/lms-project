import api from './api';
import {API_PATHS} from '../constants/api';

// Retrieve list of modules for a specific course
export const getModules = (courseId) => {
  return api.get(API_PATHS.MODULES.LIST.replace(':courseId', courseId));
};

// Create a new module inside a course
export const createModule = (courseId, data) => {
  return api.post(API_PATHS.MODULES.LIST.replace(':courseId', courseId), data);
};

// Update an existing module
export const updateModule = (courseId, moduleId, data) => {
  return api.patch(
      API_PATHS.MODULES.DETAIL
          .replace(':courseId', courseId)
          .replace(':moduleId', moduleId),
      data,
  );
};

// Delete a module from a course
export const deleteModule = (courseId, moduleId) => {
  return api.delete(
      API_PATHS.MODULES.DETAIL
          .replace(':courseId', courseId)
          .replace(':moduleId', moduleId),
  );
};

// Bulk reorder modules in a course
export const reorderModules = (courseId, order) => {
  return api.patch(
      API_PATHS.MODULES.REORDER.replace(':courseId', courseId),
      {order},
  );
};
