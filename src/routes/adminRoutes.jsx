import React from 'react';
import {Navigate} from 'react-router-dom';
import {
  SUPERADMIN_ROUTES,
  TENANT_ADMIN_ROUTES,
} from '../constants/routes';
import {PlaceholderPage} from './routePlaceholders';
import TenantDashboardPage from '../features/tenantAdmin/DashboardPage';
import SuperAdminDashboardPage from '../features/superadmin/SuperAdminDashboardPage';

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
