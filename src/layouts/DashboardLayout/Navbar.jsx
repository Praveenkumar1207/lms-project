import React from 'react';
import {useSelector, useDispatch} from 'react-redux';
import {useLocation, useNavigate} from 'react-router-dom';
import {Button, Dropdown, Tag} from 'antd';
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
  LogoutOutlined,
  UserOutlined,
  LockOutlined,
} from '@ant-design/icons';
import {clearCredentials} from '../../features/auth/authSlice';
import {logout as logoutApi} from '../../services/authService';
import {ROLE_LABELS} from '../../constants/roles';
import {PUBLIC_ROUTES, SHARED_ROUTES} from '../../constants/routes';

function Navbar({collapsed, toggleCollapse}) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const {user} = useSelector((state) => state.auth);

  const handleLogout = async () => {
    try {
      const refreshToken = localStorage.getItem('refreshToken');
      if (refreshToken) await logoutApi(refreshToken);
    } catch {
      // Proceed regardless — clear local state
    } finally {
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      dispatch(clearCredentials());
      navigate(PUBLIC_ROUTES.LOGIN, {replace: true});
    }
  };

  // Derive dynamic page title from pathname
  const getPageTitle = (path) => {
    if (path.includes('/dashboard')) return 'Dashboard';
    if (path.endsWith('/courses')) return 'My Courses';
    if (path.endsWith('/courses/new')) return 'Create New Course';
    if (path.includes('/build')) return 'Course Builder';
    if (path.includes('/edit')) return 'Edit Course Details';
    if (path.includes('/lessons')) return 'Lesson Editor';
    if (path.includes('/students')) return 'Student Progress';
    if (path.includes('/profile/change-password')) return 'Change Password';
    if (path.includes('/profile')) return 'User Profile';
    if (path.includes('/settings')) return 'Settings';
    if (path.includes('/categories')) return 'Categories';
    if (path.includes('/enrolments')) return 'Enrolment Management';
    if (path.includes('/tenants')) return 'Organisations';
    if (path.includes('/users')) return 'Users';
    if (path.includes('/audit-logs')) return 'Audit Logs';
    return 'LMS Workspace';
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'superadmin':
        return 'red';
      case 'tenantadmin':
        return 'purple';
      case 'teacher':
        return 'blue';
      case 'student':
        return 'green';
      default:
        return 'default';
    }
  };

  const menuItems = [
    {
      key: 'profile',
      label: 'My Profile',
      icon: <UserOutlined />,
      onClick: () => navigate(SHARED_ROUTES.PROFILE),
    },
    {
      key: 'change-password',
      label: 'Change Password',
      icon: <LockOutlined />,
      onClick: () => navigate(SHARED_ROUTES.CHANGE_PASSWORD),
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      label: 'Sign out',
      icon: <LogoutOutlined />,
      danger: true,
      onClick: handleLogout,
    },
  ];

  const getInitials = (name = '') => {
    return name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0].toUpperCase())
        .join('') || 'U';
  };

  const tagClass = 'hidden sm:inline-flex font-mono text-xs uppercase m-0 ' +
    'border-cyan-800/30 bg-cyan-950/20 text-cyan-400';

  const avatarClass = 'w-8 h-8 rounded-full bg-accent-light text-primary ' +
    'flex items-center justify-center text-xs font-bold border ' +
    'border-accent/20 select-none group-hover:border-accent/40 transition-colors';

  return (
    <header className="h-14 bg-surface border-b border-border flex items-center justify-between px-4 w-full">
      {/* Left side: Toggle button + title */}
      <div className="flex items-center gap-3">
        <Button
          type="text"
          icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          onClick={toggleCollapse}
          className="text-text2 hover:text-primary rounded-sm h-9 w-9 flex items-center justify-center"
        />
        <h2 className="text-[15px] font-semibold text-text1 m-0">
          {getPageTitle(location.pathname)}
        </h2>
      </div>

      {/* Right side: Tenant badge + user info */}
      <div className="flex items-center gap-3">
        {user?.tenantName && (
          <Tag color="cyan" className={tagClass}>
            {user.tenantName}
          </Tag>
        )}
        <Tag color={getRoleColor(user?.role)} className="font-mono text-xs uppercase m-0">
          {ROLE_LABELS[user?.role] || user?.role}
        </Tag>
        <Dropdown menu={{items: menuItems}} trigger={['click']} placement="bottomRight">
          <div className="flex items-center gap-2 cursor-pointer group">
            <div className={avatarClass}>
              {getInitials(user?.name)}
            </div>
            <span className="hidden md:inline text-xs font-medium text-text2 group-hover:text-text1 transition-colors">
              {user?.name}
            </span>
          </div>
        </Dropdown>
      </div>
    </header>
  );
}

export default Navbar;
