import api from './api';
import {API_PATHS} from '../constants/api';

// Mark a lesson as completed
export const markComplete = (lessonId, enrolmentId) => {
  return api.post(
      API_PATHS.PROGRESS.COMPLETE_LESSON.replace(':lessonId', lessonId),
      {enrolmentId},
  );
};

// Log video watch time
export const watchProgress = (lessonId, enrolmentId, watchedSeconds) => {
  return api.post(
      API_PATHS.PROGRESS.WATCH_LESSON.replace(':lessonId', lessonId),
      {enrolmentId, watchedSeconds},
  );
};

// Retrieve own progress details for a course
export const getOwnCourseProgress = (courseId) => {
  return api.get(
      API_PATHS.PROGRESS.COURSE.replace(':courseId', courseId),
  );
};
