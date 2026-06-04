import React from 'react';
import {Navigate} from 'react-router-dom';
import {
  PUBLIC_ROUTES,
  SHARED_ROUTES,
} from '../constants/routes';

// ── Auth ──
import LoginPage from '../features/auth/LoginPage';
import RegisterPage from '../features/auth/RegisterPage';
import LandingPage from '../features/auth/LandingPage';

// ── Route utilities ──
import {PlaceholderPage} from './routePlaceholders';

// ── Shared ──
import ProfilePage from '../features/shared/ProfilePage';
import ChangePasswordPage from '../features/shared/ChangePasswordPage';

// ── Role Specific Routes from modular files ──
import {superadminRoutes, tenantAdminRoutes} from './adminRoutes';
import {teacherRoutes, studentRoutes} from './userRoutes';

export {superadminRoutes, tenantAdminRoutes, teacherRoutes, studentRoutes};

const page = (eyebrow, title, description) => (
  <PlaceholderPage eyebrow={eyebrow} title={title} description={description} />
);

export const publicRoutes = [
  {
    path: PUBLIC_ROUTES.HOME,
    element: <LandingPage />,
  },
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
    element: <ProfilePage />,
  },
  {
    path: SHARED_ROUTES.CHANGE_PASSWORD,
    element: <ChangePasswordPage />,
  },
];
