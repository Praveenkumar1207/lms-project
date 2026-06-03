import React from 'react';
import {
  DashboardOutlined,
  BookOutlined,
  SettingOutlined,
  FolderOutlined,
  TeamOutlined,
  SolutionOutlined,
  NotificationOutlined,
  TrophyOutlined,
  LineChartOutlined,
  BankOutlined,
  AuditOutlined,
} from '@ant-design/icons';
import {ROLES} from '../constants/roles';
import {
  TEACHER_ROUTES,
  STUDENT_ROUTES,
  TENANT_ADMIN_ROUTES,
  SUPERADMIN_ROUTES,
} from '../constants/routes';

export const getNavItems = (role) => {
  switch (role) {
    case ROLES.SUPERADMIN:
      return [
        {
          label: 'Dashboard',
          path: SUPERADMIN_ROUTES.DASHBOARD,
          icon: <DashboardOutlined />,
        },
        {
          label: 'Tenants',
          path: SUPERADMIN_ROUTES.TENANTS,
          icon: <BankOutlined />,
        },
        {
          label: 'Users',
          path: SUPERADMIN_ROUTES.USERS,
          icon: <TeamOutlined />,
        },
        {
          label: 'Courses',
          path: SUPERADMIN_ROUTES.COURSES,
          icon: <BookOutlined />,
        },
        {
          label: 'Audit Logs',
          path: SUPERADMIN_ROUTES.AUDIT_LOGS,
          icon: <AuditOutlined />,
        },
      ];
    case ROLES.TEACHER:
      return [
        {
          label: 'Dashboard',
          path: TEACHER_ROUTES.DASHBOARD,
          icon: <DashboardOutlined />,
        },
        {
          label: 'My Courses',
          path: TEACHER_ROUTES.COURSES,
          matchPrefix: '/teacher/courses',
          icon: <BookOutlined />,
        },
      ];
    case ROLES.STUDENT:
      return [
        {
          label: 'Dashboard',
          path: STUDENT_ROUTES.DASHBOARD,
          icon: <DashboardOutlined />,
        },
        {
          label: 'Course Catalogue',
          path: STUDENT_ROUTES.COURSES,
          icon: <BookOutlined />,
        },
        {
          label: 'Progress',
          path: STUDENT_ROUTES.PROGRESS,
          icon: <LineChartOutlined />,
        },
        {
          label: 'Certificates',
          path: STUDENT_ROUTES.CERTIFICATES,
          icon: <TrophyOutlined />,
        },
      ];
    case ROLES.TENANTADMIN:
      return [
        {
          label: 'Dashboard',
          path: TENANT_ADMIN_ROUTES.DASHBOARD,
          icon: <DashboardOutlined />,
        },
        {
          label: 'Users',
          path: TENANT_ADMIN_ROUTES.USERS,
          icon: <TeamOutlined />,
        },
        {
          label: 'Courses',
          path: TENANT_ADMIN_ROUTES.COURSES,
          icon: <BookOutlined />,
        },
        {
          label: 'Enrolments',
          path: TENANT_ADMIN_ROUTES.ENROLMENTS,
          icon: <SolutionOutlined />,
        },
        {
          label: 'Categories',
          path: TENANT_ADMIN_ROUTES.CATEGORIES,
          icon: <FolderOutlined />,
        },
        {
          label: 'Announcements',
          path: TENANT_ADMIN_ROUTES.ANNOUNCEMENTS,
          icon: <NotificationOutlined />,
        },
        {
          label: 'Settings',
          path: TENANT_ADMIN_ROUTES.SETTINGS,
          icon: <SettingOutlined />,
        },
        {
          label: 'Audit Logs',
          path: TENANT_ADMIN_ROUTES.AUDIT_LOGS,
          icon: <AuditOutlined />,
        },
      ];
    default:
      return [];
  }
};
