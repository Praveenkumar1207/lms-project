import api from './api';
import {API_PATHS} from '../constants/api';

// Retrieve list of lessons inside a module
export const getLessons = (courseId, moduleId) => {
  return api.get(
      API_PATHS.LESSONS.LIST
          .replace(':courseId', courseId)
          .replace(':moduleId', moduleId),
  );
};

// Retrieve a single lesson by ID
export const getLesson = (courseId, moduleId, lessonId) => {
  return api.get(
      API_PATHS.LESSONS.DETAIL
          .replace(':courseId', courseId)
          .replace(':moduleId', moduleId)
          .replace(':lessonId', lessonId),
  );
};

// Create a new lesson inside a module
export const createLesson = (courseId, moduleId, data) => {
  return api.post(
      API_PATHS.LESSONS.LIST
          .replace(':courseId', courseId)
          .replace(':moduleId', moduleId),
      data,
  );
};

// Update an existing lesson details
export const updateLesson = (courseId, moduleId, lessonId, data) => {
  return api.patch(
      API_PATHS.LESSONS.DETAIL
          .replace(':courseId', courseId)
          .replace(':moduleId', moduleId)
          .replace(':lessonId', lessonId),
      data,
  );
};

// Delete a lesson from a module
export const deleteLesson = (courseId, moduleId, lessonId) => {
  return api.delete(
      API_PATHS.LESSONS.DETAIL
          .replace(':courseId', courseId)
          .replace(':moduleId', moduleId)
          .replace(':lessonId', lessonId),
  );
};

// Bulk reorder lessons in a module
export const reorderLessons = (courseId, moduleId, order) => {
  return api.patch(
      API_PATHS.LESSONS.REORDER
          .replace(':courseId', courseId)
          .replace(':moduleId', moduleId),
      {order},
  );
};
