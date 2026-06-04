import api from './api';
import {API_PATHS} from '../constants/api';

/**
 * Mark a lesson as completed
 * @param {string} lessonId - Lesson ID
 * @param {string} enrolmentId - Enrolment ID
 * @returns {Promise<Object>} updated enrolment and progress details
 */
export const markComplete = (lessonId, enrolmentId) => {
  return api.post(
      API_PATHS.PROGRESS.COMPLETE_LESSON.replace(':lessonId', lessonId),
      {enrolmentId},
  );
};

/**
 * Log video watch time
 * @param {string} lessonId - Lesson ID
 * @param {string} enrolmentId - Enrolment ID
 * @param {number} watchedSeconds - Number of seconds watched
 * @returns {Promise<Object>} updated progress
 */
export const watchProgress = (lessonId, enrolmentId, watchedSeconds) => {
  return api.post(
      API_PATHS.PROGRESS.WATCH_LESSON.replace(':lessonId', lessonId),
      {enrolmentId, watchedSeconds},
  );
};

/**
 * Retrieve own progress details for a course
 * @param {string} courseId - Course ID
 * @returns {Promise<Object>} { enrolment, lessonsProgress }
 */
export const getOwnCourseProgress = (courseId) => {
  return api.get(
      API_PATHS.PROGRESS.COURSE.replace(':courseId', courseId),
  );
};
