import {Navigate} from 'react-router-dom';

import {
  PUBLIC_ROUTES,
  SHARED_ROUTES,
  STUDENT_ROUTES,
  SUPERADMIN_ROUTES,
  TEACHER_ROUTES,
  TENANT_ADMIN_ROUTES,
} from '../constants/routes';

// ── Auth ──
import LoginPage from '../features/auth/LoginPage';
import RegisterPage from '../features/auth/RegisterPage';

// ── Route utilities ──
import {PlaceholderPage} from './routePlaceholders';

// ── SuperAdmin ──
import SuperAdminDashboardPage from '../features/superadmin/SuperAdminDashboardPage';
import SuperAdminUsersPage from '../features/superadmin/UsersPage';
import UserDetailPage from '../features/superadmin/UserDetailPage';
import TenantsPage from '../features/superadmin/TenantsPage';
import TenantDetailPage from '../features/superadmin/TenantDetailPage';
import SuperAdminCoursesPage from '../features/superadmin/CoursesPage';
import SuperAdminCourseDetailPage from '../features/superadmin/CourseDetailPage';

// ── TenantAdmin ──
import TenantAdminDashboardPage from '../features/tenantAdmin/DashboardPage';
import TenantAdminUsersPage from '../features/tenantAdmin/UsersPage';
import TenantAdminCoursesPage from '../features/tenantAdmin/CoursesPage';
import TenantAdminCourseDetailPage from '../features/tenantAdmin/CourseDetailPage';
import EnrolmentsPage from '../features/tenantAdmin/EnrolmentsPage';
import CategoriesPage from '../features/tenantAdmin/CategoriesPage';
import AnnouncementsPage from '../features/tenantAdmin/AnnouncementsPage';
import SettingsPage from '../features/tenantAdmin/SettingsPage';

// ── Teacher ──
import EducatorPage from '../features/educator/EducatorPage';

// ── Student ──
import UserPage from '../features/user/UserPage';

// ── Shared ──
import ProfilePage from '../features/shared/ProfilePage';
import ChangePasswordPage from '../features/shared/ChangePasswordPage';
import AuditLogsPage from '../features/shared/AuditLogsPage';

const page = (eyebrow, title, description) => (
  <PlaceholderPage eyebrow={eyebrow} title={title} description={description} />
);

export const publicRoutes = [
  {
    path: PUBLIC_ROUTES.VERIFY_CERT,
    element: page(
        'Public',
        'Certificate verification',
        'Public certificate verification page for issued course certificates.',
    ),
  },
];

export const authRoutes = [
  {
    path: PUBLIC_ROUTES.LOGIN,
    element: <LoginPage />,
  },
  {
    path: PUBLIC_ROUTES.REGISTER,
    element: <RegisterPage />,
  },
];

export const superadminRoutes = [
  {
    path: SUPERADMIN_ROUTES.ROOT,
    element: <Navigate to={SUPERADMIN_ROUTES.DASHBOARD} replace />,
  },
  {
    path: SUPERADMIN_ROUTES.DASHBOARD,
    element: <SuperAdminDashboardPage />,
  },
  {
    path: SUPERADMIN_ROUTES.TENANTS,
    element: <TenantsPage />,
  },
  {
    path: SUPERADMIN_ROUTES.TENANT_NEW,
    element: page('Super Admin', 'New Tenant', 'Create a tenant workspace.'),
  },
  {
    path: SUPERADMIN_ROUTES.TENANT_DETAIL,
    element: <TenantDetailPage />,
  },
  {
    path: SUPERADMIN_ROUTES.USERS,
    element: <SuperAdminUsersPage />,
  },
  {
    path: '/superadmin/users/:userId',
    element: <UserDetailPage />,
  },
  {
    path: SUPERADMIN_ROUTES.COURSES,
    element: <SuperAdminCoursesPage />,
  },
  {
    path: SUPERADMIN_ROUTES.COURSE_DETAIL,
    element: <SuperAdminCourseDetailPage />,
  },
  {
    path: SUPERADMIN_ROUTES.PROFILE,
    element: page('Super Admin', 'Profile', 'Update administrator profile.'),
  },
  {
    path: SUPERADMIN_ROUTES.AUDIT_LOGS,
    element: <AuditLogsPage />,
  },
];

export const tenantAdminRoutes = [
  {
    path: TENANT_ADMIN_ROUTES.ROOT,
    element: <Navigate to={TENANT_ADMIN_ROUTES.DASHBOARD} replace />,
  },
  {
    path: TENANT_ADMIN_ROUTES.DASHBOARD,
    element: <TenantAdminDashboardPage />,
  },
  {
    path: TENANT_ADMIN_ROUTES.USERS,
    element: <TenantAdminUsersPage />,
  },
  {
    path: TENANT_ADMIN_ROUTES.USER_NEW,
    element: page('Tenant Admin', 'New User', 'Invite a tenant user.'),
  },
  {
    path: TENANT_ADMIN_ROUTES.COURSES,
    element: <TenantAdminCoursesPage />,
  },
  {
    path: TENANT_ADMIN_ROUTES.COURSE_DETAIL,
    element: <TenantAdminCourseDetailPage />,
  },
  {
    path: TENANT_ADMIN_ROUTES.ENROLMENTS,
    element: <EnrolmentsPage />,
  },
  {
    path: TENANT_ADMIN_ROUTES.CATEGORIES,
    element: <CategoriesPage />,
  },
  {
    path: TENANT_ADMIN_ROUTES.ANNOUNCEMENTS,
    element: <AnnouncementsPage />,
  },
  {
    path: TENANT_ADMIN_ROUTES.SETTINGS,
    element: <SettingsPage />,
  },
  {
    path: TENANT_ADMIN_ROUTES.PROFILE,
    element: page('Tenant Admin', 'Profile', 'Update your profile.'),
  },
  {
    path: TENANT_ADMIN_ROUTES.AUDIT_LOGS,
    element: <AuditLogsPage />,
  },
];

export const teacherRoutes = [
  {
    path: TEACHER_ROUTES.ROOT,
    element: <Navigate to={TEACHER_ROUTES.DASHBOARD} replace />,
  },
  {
    path: TEACHER_ROUTES.DASHBOARD,
    element: <EducatorPage />,
  },
  {
    path: TEACHER_ROUTES.COURSES,
    element: page('Teacher', 'My Courses', 'Manage owned courses.'),
  },
  {
    path: TEACHER_ROUTES.COURSE_NEW,
    element: page('Teacher', 'New Course', 'Create course metadata.'),
  },
  {
    path: TEACHER_ROUTES.COURSE_EDIT,
    element: page('Teacher', 'Edit Course', 'Update course metadata.'),
  },
  {
    path: TEACHER_ROUTES.COURSE_BUILD,
    element: page('Teacher', 'Course Builder', 'Manage modules and lessons.'),
  },
  {
    path: TEACHER_ROUTES.LESSON_EDIT,
    element: page('Teacher', 'Lesson Editor', 'Edit lesson content.'),
  },
  {
    path: TEACHER_ROUTES.COURSE_QUIZZES,
    element: page('Teacher', 'Quiz Builder', 'Create and update quizzes.'),
  },
  {
    path: TEACHER_ROUTES.COURSE_STUDENTS,
    element: page('Teacher', 'Student Progress', 'Review learner progress.'),
  },
  {
    path: TEACHER_ROUTES.COURSE_ANNOUNCEMENTS,
    element: page('Teacher', 'Announcements', 'Post course updates.'),
  },
  {
    path: TEACHER_ROUTES.QUIZ_ATTEMPTS,
    element: page('Teacher', 'Quiz Attempts', 'Review quiz submissions.'),
  },
  {
    path: TEACHER_ROUTES.PROFILE,
    element: page('Teacher', 'Profile', 'Update your teacher profile.'),
  },
];

export const studentRoutes = [
  {
    path: STUDENT_ROUTES.ROOT,
    element: <Navigate to={STUDENT_ROUTES.DASHBOARD} replace />,
  },
  {
    path: STUDENT_ROUTES.DASHBOARD,
    element: <UserPage />,
  },
  {
    path: STUDENT_ROUTES.COURSES,
    element: page('Student', 'Course Catalogue', 'Browse published courses.'),
  },
  {
    path: STUDENT_ROUTES.COURSE_DETAIL,
    element: page('Student', 'Course Detail', 'Preview course information.'),
  },
  {
    path: STUDENT_ROUTES.COURSE_LEARN,
    element: page('Student', 'Learn', 'Lesson viewer and progress tools.'),
  },
  {
    path: STUDENT_ROUTES.LESSON_LEARN,
    element: page('Student', 'Lesson', 'Continue a specific lesson.'),
  },
  {
    path: STUDENT_ROUTES.QUIZ_ATTEMPT,
    element: page('Student', 'Quiz Attempt', 'Take an assigned quiz.'),
  },
  {
    path: STUDENT_ROUTES.QUIZ_RESULT,
    element: page('Student', 'Quiz Result', 'Review submitted results.'),
  },
  {
    path: STUDENT_ROUTES.PROGRESS,
    element: page('Student', 'Progress', 'Track enrolled course progress.'),
  },
  {
    path: STUDENT_ROUTES.CERTIFICATES,
    element: page('Student', 'Certificates', 'View earned certificates.'),
  },
  {
    path: STUDENT_ROUTES.PROFILE,
    element: page('Student', 'Profile', 'Update your learner profile.'),
  },
];

export const sharedRoutes = [
  {
    path: SHARED_ROUTES.PROFILE,
    element: <ProfilePage />,
  },
  {
    path: SHARED_ROUTES.CHANGE_PASSWORD,
    element: <ChangePasswordPage />,
  },
];
