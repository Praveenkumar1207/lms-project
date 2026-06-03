import {useState} from 'react';
import {Link, useLocation} from 'react-router-dom';
import {Layout, Menu, Typography} from 'antd';
import {
  AppstoreOutlined,
  AuditOutlined,
  BankOutlined,
  BookOutlined,
  BulbOutlined,
  CrownOutlined,
  FileProtectOutlined,
  FundOutlined,
  LeftOutlined,
  RightOutlined,
  SafetyCertificateOutlined,
  SettingOutlined,
  SolutionOutlined,
  TeamOutlined,
  UserOutlined,
} from '@ant-design/icons';
import {useSelector} from 'react-redux';

import {ROLES} from '../../constants/roles';
import {
  STUDENT_ROUTES,
  SUPERADMIN_ROUTES,
  TEACHER_ROUTES,
  TENANT_ADMIN_ROUTES,
} from '../../constants/routes';

const {Sider} = Layout;

/** Menu items keyed by role */
const MENU_ITEMS = {
  [ROLES.SUPERADMIN]: [
    {
      key: SUPERADMIN_ROUTES.DASHBOARD,
      icon: <FundOutlined />,
      label: 'Dashboard',
    },
    {
      key: SUPERADMIN_ROUTES.TENANTS,
      icon: <BankOutlined />,
      label: 'Organisations',
    },
    {
      key: SUPERADMIN_ROUTES.USERS,
      icon: <TeamOutlined />,
      label: 'Users',
    },
    {
      key: SUPERADMIN_ROUTES.COURSES,
      icon: <BookOutlined />,
      label: 'Courses',
    },
    {
      key: SUPERADMIN_ROUTES.AUDIT_LOGS,
      icon: <AuditOutlined />,
      label: 'Audit Logs',
    },
  ],
  [ROLES.TENANTADMIN]: [
    {
      key: TENANT_ADMIN_ROUTES.DASHBOARD,
      icon: <FundOutlined />,
      label: 'Dashboard',
    },
    {
      key: TENANT_ADMIN_ROUTES.USERS,
      icon: <TeamOutlined />,
      label: 'Users',
    },
    {
      key: TENANT_ADMIN_ROUTES.COURSES,
      icon: <BookOutlined />,
      label: 'Courses',
    },
    {
      key: TENANT_ADMIN_ROUTES.ENROLMENTS,
      icon: <SolutionOutlined />,
      label: 'Enrolments',
    },
    {
      key: TENANT_ADMIN_ROUTES.CATEGORIES,
      icon: <AppstoreOutlined />,
      label: 'Categories',
    },
    {
      key: TENANT_ADMIN_ROUTES.ANNOUNCEMENTS,
      icon: <BulbOutlined />,
      label: 'Announcements',
    },
    {
      key: TENANT_ADMIN_ROUTES.SETTINGS,
      icon: <SettingOutlined />,
      label: 'Settings',
    },
    {
      key: TENANT_ADMIN_ROUTES.AUDIT_LOGS,
      icon: <AuditOutlined />,
      label: 'Audit Logs',
    },
  ],
  [ROLES.TEACHER]: [
    {
      key: TEACHER_ROUTES.DASHBOARD,
      icon: <FundOutlined />,
      label: 'Dashboard',
    },
    {
      key: TEACHER_ROUTES.COURSES,
      icon: <BookOutlined />,
      label: 'My Courses',
    },
    {
      key: TEACHER_ROUTES.PROFILE,
      icon: <UserOutlined />,
      label: 'Profile',
    },
  ],
  [ROLES.STUDENT]: [
    {
      key: STUDENT_ROUTES.DASHBOARD,
      icon: <FundOutlined />,
      label: 'Dashboard',
    },
    {
      key: STUDENT_ROUTES.COURSES,
      icon: <BookOutlined />,
      label: 'Courses',
    },
    {
      key: STUDENT_ROUTES.PROGRESS,
      icon: <AuditOutlined />,
      label: 'My Progress',
    },
    {
      key: STUDENT_ROUTES.CERTIFICATES,
      icon: <SafetyCertificateOutlined />,
      label: 'Certificates',
    },
    {
      key: STUDENT_ROUTES.PROFILE,
      icon: <UserOutlined />,
      label: 'Profile',
    },
  ],
};

/** Icon shown at the top of the sidebar per role */
const ROLE_ICONS = {
  [ROLES.SUPERADMIN]: <CrownOutlined className='text-2xl text-primary' />,
  [ROLES.TENANTADMIN]: <SettingOutlined className='text-2xl text-primary' />,
  [ROLES.TEACHER]: <FileProtectOutlined className='text-2xl text-primary' />,
  [ROLES.STUDENT]: <BookOutlined className='text-2xl text-primary' />,
};

/** Human-readable title shown in the sidebar logo area */
const ROLE_TITLES = {
  [ROLES.SUPERADMIN]: 'Super Admin',
  [ROLES.TENANTADMIN]: 'Tenant Admin',
  [ROLES.TEACHER]: 'Educator',
  [ROLES.STUDENT]: 'Student',
};

function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const user = useSelector((state) => state.auth.user);
  const role = user?.role ?? ROLES.STUDENT;

  const menuItems = (MENU_ITEMS[role] ?? []).map((item) => ({
    ...item,
    label: <Link to={item.key}>{item.label}</Link>,
  }));

  // Highlight the active menu item by matching the current path prefix
  const selectedKey = (MENU_ITEMS[role] ?? [])
      .map((item) => item.key)
      .find((key) => location.pathname.startsWith(key)) ?? '';

  return (
    <Sider
      collapsible
      collapsed={collapsed}
      trigger={null}
      width={220}
      collapsedWidth={64}
      className='!bg-surface border-r border-border'
    >
      {/* ── Logo / Brand ── */}
      <div
        className={[
          'flex items-center border-b border-border p-4',
          collapsed ? 'justify-center' : 'gap-3',
        ].join(' ')}
      >
        <span className='shrink-0'>{ROLE_ICONS[role]}</span>
        {!collapsed && (
          <Typography.Text className='truncate font-bold text-text1'>
            {ROLE_TITLES[role]}
          </Typography.Text>
        )}
      </div>

      {/* ── Navigation Menu ── */}
      <Menu
        mode='inline'
        selectedKeys={[selectedKey]}
        items={menuItems}
        className='!border-none !bg-surface'
      />

      {/* ── Collapse Toggle ── */}
      <div
        role='button'
        tabIndex={0}
        onClick={() => setCollapsed((c) => !c)}
        onKeyDown={(e) => e.key === 'Enter' && setCollapsed((c) => !c)}
        className={[
          'absolute bottom-0 left-0 flex h-12 w-full cursor-pointer',
          'items-center justify-center border-t border-border',
          '!bg-surface text-text3 transition-colors hover:text-primary',
        ].join(' ')}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <RightOutlined /> : <LeftOutlined />}
      </div>
    </Sider>
  );
}

export default Sidebar;
