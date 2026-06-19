import React from 'react';
import {Navigate} from 'react-router-dom';
import {
  SUPERADMIN_ROUTES,
  TENANT_ADMIN_ROUTES,
} from '../constants/routes';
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

// ── Shared / Audit Logs ──
import AuditLogsPage from '../features/shared/AuditLogsPage';

const page = (eyebrow, title, description) => (
  <PlaceholderPage eyebrow={eyebrow} title={title} description={description} />
);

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
    element: page('Super Admin', 'New Organization', 'Create an organization workspace.'),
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
    path: SUPERADMIN_ROUTES.USER_DETAIL,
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
    element: page('Organization Admin', 'New User', 'Invite an organization user.'),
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
    element: page('Organization Admin', 'Profile', 'Update your profile.'),
  },
  {
    path: TENANT_ADMIN_ROUTES.AUDIT_LOGS,
    element: <AuditLogsPage />,
  },
];
