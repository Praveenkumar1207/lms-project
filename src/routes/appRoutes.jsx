import React from 'react';
import {
  PUBLIC_ROUTES,
  SHARED_ROUTES,
} from '../constants/routes';
import LoginPage from '../features/auth/LoginPage';
import RegisterPage from '../features/auth/RegisterPage';
import {PlaceholderPage} from './routePlaceholders';

import {superadminRoutes, tenantAdminRoutes} from './adminRoutes';
import {teacherRoutes, studentRoutes} from './userRoutes';

export {superadminRoutes, tenantAdminRoutes, teacherRoutes, studentRoutes};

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
