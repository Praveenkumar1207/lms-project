import api from './api';
import {API_PATHS} from '../constants/api';

export const getCourseAnnouncements = (courseId) =>
  api.get(API_PATHS.ANNOUNCEMENTS.COURSE_LIST.replace(':courseId', courseId));

export const createCourseAnnouncement = (courseId, data) =>
  api.post(API_PATHS.ANNOUNCEMENTS.COURSE_LIST.replace(':courseId', courseId), data);

export const updateAnnouncement = (courseId, announcementId, data) =>
  api.patch(
      API_PATHS.ANNOUNCEMENTS.COURSE_DETAIL
          .replace(':courseId', courseId)
          .replace(':announcementId', announcementId),
      data,
  );

export const deleteAnnouncement = (courseId, announcementId) =>
  api.delete(
      API_PATHS.ANNOUNCEMENTS.COURSE_DETAIL
          .replace(':courseId', courseId)
          .replace(':announcementId', announcementId),
  );
