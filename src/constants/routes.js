export const PUBLIC_ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  VERIFY_CERT: '/verify/:verificationCode',
  UNAUTHORIZED: '/unauthorized',
  NOT_FOUND: '*',
};

export const SUPERADMIN_ROUTES = {
  ROOT: '/superadmin',
  DASHBOARD: '/superadmin/dashboard',
  TENANTS: '/superadmin/tenants',
  TENANT_NEW: '/superadmin/tenants/new',
  TENANT_DETAIL: '/superadmin/tenants/:tenantId',
  USERS: '/superadmin/users',
  USER_DETAIL: '/superadmin/users/:userId',
  COURSES: '/superadmin/courses',
  COURSE_DETAIL: '/superadmin/courses/:courseId',
  PROFILE: '/superadmin/profile',
  AUDIT_LOGS: '/superadmin/audit-logs',
};

export const TENANT_ADMIN_ROUTES = {
  ROOT: '/admin',
  DASHBOARD: '/admin/dashboard',
  USERS: '/admin/users',
  USER_NEW: '/admin/users/new',
  COURSES: '/admin/courses',
  COURSE_DETAIL: '/admin/courses/:courseId',
  ENROLMENTS: '/admin/enrolments',
  CATEGORIES: '/admin/categories',
  ANNOUNCEMENTS: '/admin/announcements',
  SETTINGS: '/admin/settings',
  PROFILE: '/admin/profile',
  AUDIT_LOGS: '/admin/audit-logs',
};

export const TEACHER_ROUTES = {
  ROOT: '/teacher',
  DASHBOARD: '/teacher/dashboard',
  COURSES: '/teacher/courses',
  COURSE_NEW: '/teacher/courses/new',
  COURSE_EDIT: '/teacher/courses/:courseId/edit',
  COURSE_BUILD: '/teacher/courses/:courseId/build',
  LESSON_EDIT:
    '/teacher/courses/:courseId/modules/:moduleId/lessons/:lessonId/edit',
  COURSE_QUIZZES: '/teacher/courses/:courseId/quizzes',
  COURSE_STUDENTS: '/teacher/courses/:courseId/students',
  COURSE_ANNOUNCEMENTS: '/teacher/courses/:courseId/announcements',
  QUIZ_ATTEMPTS: '/teacher/quizzes/:quizId/attempts',
  PROFILE: '/teacher/profile',
};

export const STUDENT_ROUTES = {
  ROOT: '/learn',
  DASHBOARD: '/learn/dashboard',
  COURSES: '/learn/courses',
  COURSE_DETAIL: '/learn/courses/:courseId',
  COURSE_LEARN: '/learn/courses/:courseId/learn',
  LESSON_LEARN: '/learn/courses/:courseId/learn/:lessonId',
  QUIZ_ATTEMPT: '/learn/courses/:courseId/quiz/:quizId',
  QUIZ_RESULT: '/learn/courses/:courseId/quiz/:quizId/result',
  PROGRESS: '/learn/progress',
  CERTIFICATES: '/learn/certificates',
  PROFILE: '/learn/profile',
};

export const SHARED_ROUTES = {
  PROFILE: '/profile',
  CHANGE_PASSWORD: '/profile/change-password',
};

export const ROUTES = {
  ...PUBLIC_ROUTES,
  SUPERADMIN: SUPERADMIN_ROUTES,
  TENANT_ADMIN: TENANT_ADMIN_ROUTES,
  TEACHER: TEACHER_ROUTES,
  STUDENT: STUDENT_ROUTES,
  SHARED: SHARED_ROUTES,

  SUPERADMIN_DASHBOARD: SUPERADMIN_ROUTES.DASHBOARD,
  TENANTADMIN_DASHBOARD: TENANT_ADMIN_ROUTES.DASHBOARD,
  TEACHER_DASHBOARD: TEACHER_ROUTES.DASHBOARD,
  STUDENT_DASHBOARD: STUDENT_ROUTES.DASHBOARD,
};
