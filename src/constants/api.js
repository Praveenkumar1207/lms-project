import {env} from '../config/index.js';

export const API_BASE_URL = env.API_URL ?? '';

export const API_PATHS = {
  AUTH: {
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    REFRESH: '/auth/refresh',
    LOGOUT: '/auth/logout',
    ME: '/auth/me',
    CHANGE_PASSWORD: '/auth/me/change-password',
    GOOGLE: '/auth/google',
    FORGOT_PASSWORD: '/auth/forgot-password',
    RESET_PASSWORD: '/auth/reset-password',
  },
  PUBLIC_TENANTS: '/tenants/public',
  STATS: '/stats',

  SUPERADMIN: {
    TENANTS: '/admin/tenants',
    TENANT_DETAIL: '/admin/tenants/:tenantId',
    TENANT_STATUS: '/admin/tenants/:tenantId/status',
    TENANT_USERS: '/admin/tenants/:tenantId/users',
    STATS: '/admin/stats',
    STATS_ACTIVITY: '/admin/stats/activity',
    HEALTH: '/admin/health',
    CREATE_TENANT_ADMIN: '/admin/users/tenant-admin',
    USERS: '/admin/users',
    USER_DETAIL: '/admin/users/:userId',
    USER_STATUS: '/admin/users/:userId/status',
    USER_RESET_PASSWORD: '/admin/users/:userId/reset-password',
    AUDIT_LOGS: '/admin/audit-logs',
  },

  TENANT: {
    PROFILE: '/tenant/profile',
    SETTINGS: '/tenant/settings',
    STATS: '/tenant/stats',
    STATS_ACTIVITY: '/tenant/stats/activity',
    INACTIVE_STUDENTS: '/tenant/stats/inactive-students',
    USERS: '/tenant/users',
    TEACHERS: '/tenant/users/teachers',
    STUDENTS: '/tenant/users/students',
    USER_DETAIL: '/tenant/users/:userId',
    USER_STATUS: '/tenant/users/:userId/status',
    USER_RESET_PASSWORD: '/tenant/users/:userId/reset-password',
    ENROLMENTS: '/tenant/enrolments',
    BULK_ENROLMENTS: '/tenant/enrolments/bulk',
    ENROLMENT_DETAIL: '/tenant/enrolments/:enrolmentId',
    AUDIT_LOGS: '/tenant/audit-logs',
  },

  CATEGORIES: {
    LIST: '/categories',
    DETAIL: '/categories/:categoryId',
  },

  COURSES: {
    LIST: '/courses',
    DETAIL: '/courses/:courseId',
    STATUS: '/courses/:courseId/status',
    PURCHASE: '/courses/:courseId/purchase',
    TEACHER: '/courses/:courseId/teacher',
    STUDENTS: '/courses/:courseId/students',
    STUDENT_PROGRESS: '/courses/:courseId/students/:studentId/progress',
    ANALYTICS: '/courses/:courseId/analytics',
    ENROL: '/courses/:courseId/enrol',
    EDUCATORS: '/courses/educators',
  },

  MODULES: {
    LIST: '/courses/:courseId/modules',
    DETAIL: '/courses/:courseId/modules/:moduleId',
    REORDER: '/courses/:courseId/modules/reorder',
  },

  LESSONS: {
    LIST: '/courses/:courseId/modules/:moduleId/lessons',
    DETAIL: '/courses/:courseId/modules/:moduleId/lessons/:lessonId',
    REORDER: '/courses/:courseId/modules/:moduleId/lessons/reorder',
  },

  MEDIA: {
    SIGN: '/media/sign',
  },

  ENROLMENTS: {
    MINE: '/enrolments',
  },

  PROGRESS: {
    COMPLETE_LESSON: '/progress/lessons/:lessonId/complete',
    WATCH_LESSON: '/progress/lessons/:lessonId/watch',
    COURSE: '/progress/courses/:courseId',
  },

  QUIZZES: {
    COURSE_LIST: '/courses/:courseId/quizzes',
    DETAIL: '/quizzes/:quizId',
    PUBLISH: '/quizzes/:quizId/publish',
    QUESTIONS: '/quizzes/:quizId/questions',
    QUESTION_DETAIL: '/quizzes/:quizId/questions/:questionId',
    QUESTIONS_REORDER: '/quizzes/:quizId/questions/reorder',
    ATTEMPT: '/quizzes/:quizId/attempt',
    MY_ATTEMPT: '/quizzes/:quizId/attempt/me',
    ATTEMPTS: '/quizzes/:quizId/attempts',
    GRADE_ATTEMPT: '/quizzes/:quizId/attempts/:attemptId/grade',
  },

  CERTIFICATES: {
    LIST: '/certificates',
    DETAIL: '/certificates/:certificateId',
    DOWNLOAD: '/certificates/:certificateId/download',
    VERIFY: '/verify/:verificationCode',
  },

  ANNOUNCEMENTS: {
    ORG_LIST: '/announcements',
    ORG_DETAIL: '/announcements/:announcementId',
    COURSE_LIST: '/courses/:courseId/announcements',
    COURSE_DETAIL: '/courses/:courseId/announcements/:announcementId',
  },
};
