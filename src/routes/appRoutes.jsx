import {Navigate} from 'react-router-dom';

import {
  PUBLIC_ROUTES,
  SHARED_ROUTES,
  STUDENT_ROUTES,
  SUPERADMIN_ROUTES,
  TEACHER_ROUTES,
  TENANT_ADMIN_ROUTES,
} from '../constants/routes';
import LoginPage from '../features/loginAndSignUp/LoginPage';
import RegisterPage from '../features/loginAndSignUp/RegisterPage';
import {PlaceholderPage} from './routePlaceholders';
import TenantDashboardPage from '../features/tenantAdmin/tenantAdmin';
import SuperAdminDashboardPage from '../features/superadmin/SuperAdminDashboardPage';
import EducatorPage from '../features/educator/Educatorpage';
import UserPage from '../features/user/userPage';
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
    element: page('Super Admin', 'Tenants', 'Manage tenant organisations.'),
  },
  {
    path: SUPERADMIN_ROUTES.TENANT_NEW,
    element: page('Super Admin', 'New Tenant', 'Create a tenant workspace.'),
  },
  {
    path: SUPERADMIN_ROUTES.TENANT_DETAIL,
    element: page('Super Admin', 'Tenant Detail', 'Review tenant activity.'),
  },
  {
    path: SUPERADMIN_ROUTES.USERS,
    element: page('Super Admin', 'Users', 'Manage platform user accounts.'),
  },
  {
    path: SUPERADMIN_ROUTES.PROFILE,
    element: page('Super Admin', 'Profile', 'Update administrator profile.'),
  },
];

export const tenantAdminRoutes = [
  {
    path: TENANT_ADMIN_ROUTES.ROOT,
    element: <Navigate to={TENANT_ADMIN_ROUTES.DASHBOARD} replace />,
  },
  {
    path: TENANT_ADMIN_ROUTES.DASHBOARD,
    element: <TenantDashboardPage />,
  },
  {
    path: TENANT_ADMIN_ROUTES.USERS,
    element: page('Tenant Admin', 'Users', 'Manage teachers and students.'),
  },
  {
    path: TENANT_ADMIN_ROUTES.USER_NEW,
    element: page('Tenant Admin', 'New User', 'Invite a tenant user.'),
  },
  {
    path: TENANT_ADMIN_ROUTES.COURSES,
    element: page('Tenant Admin', 'Courses', 'Review tenant courses.'),
  },
  {
    path: TENANT_ADMIN_ROUTES.COURSE_DETAIL,
    element: page('Tenant Admin', 'Course Detail', 'Read-only course view.'),
  },
  {
    path: TENANT_ADMIN_ROUTES.ENROLMENTS,
    element: page('Tenant Admin', 'Enrolments', 'Manage enrolments.'),
  },
  {
    path: TENANT_ADMIN_ROUTES.CATEGORIES,
    element: page('Tenant Admin', 'Categories', 'Manage course categories.'),
  },
  {
    path: TENANT_ADMIN_ROUTES.ANNOUNCEMENTS,
    element: page('Tenant Admin', 'Announcements', 'Post tenant updates.'),
  },
  {
    path: TENANT_ADMIN_ROUTES.SETTINGS,
    element: page('Tenant Admin', 'Settings', 'Configure organisation.'),
  },
  {
    path: TENANT_ADMIN_ROUTES.PROFILE,
    element: page('Tenant Admin', 'Profile', 'Update your profile.'),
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
    element: page('Profile', 'Profile', 'Shared profile page.'),
  },
  {
    path: SHARED_ROUTES.CHANGE_PASSWORD,
    element: page('Profile', 'Change Password', 'Shared password change page.'),
  },
];
