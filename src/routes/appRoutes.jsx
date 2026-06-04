import React from 'react';
import {
  PUBLIC_ROUTES,
  SHARED_ROUTES,
} from '../constants/routes';

// ── Auth ──
import LoginPage from '../features/auth/LoginPage';
import RegisterPage from '../features/auth/RegisterPage';
import LandingPage from '../features/auth/LandingPage';

// ── Shared ──
import ProfilePage from '../features/shared/ProfilePage';
import ChangePasswordPage from '../features/shared/ChangePasswordPage';
import VerifyCertificatePage from '../features/shared/VerifyCertificatePage';

// ── Role Specific Routes from modular files ──
import {superadminRoutes, tenantAdminRoutes} from './adminRoutes';
import {teacherRoutes, studentRoutes} from './userRoutes';

export {superadminRoutes, tenantAdminRoutes, teacherRoutes, studentRoutes};

export const publicRoutes = [
  {
    path: PUBLIC_ROUTES.HOME,
    element: <LandingPage />,
  },
  {
    path: PUBLIC_ROUTES.VERIFY_CERT,
    element: <VerifyCertificatePage />,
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
