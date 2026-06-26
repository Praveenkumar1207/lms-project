import React, {useState} from 'react';
import {useSelector, useDispatch} from 'react-redux';
import {useLocation, useNavigate, NavLink} from 'react-router-dom';
import {Button, Dropdown, Tag, Drawer} from 'antd';
import {
  LogoutOutlined,
  UserOutlined,
  LockOutlined,
  MenuOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons';
import {clearCredentials} from '../../features/auth/authSlice';
import {logout as logoutApi} from '../../services/authService';
import {ROLE_LABELS} from '../../constants/roles';
import {PUBLIC_ROUTES, SHARED_ROUTES} from '../../constants/routes';
import {getNavItems} from '../../constants/navigation';

function Navbar({collapsed, toggleCollapse}) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const {user} = useSelector((state) => state.auth);
  const [drawerVisible, setDrawerVisible] = useState(false);

  const isStudent = user?.role === 'student';
  const navItems = getNavItems(user?.role);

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
    <header
      className={
        `${isStudent ? 'h-16 bg-[#09090c]/95' : 'h-14 bg-surface'} ` +
        'border-b border-border/80 flex items-center justify-between px-6 w-full sticky top-0 z-50'
      }
    >
      {
        // Left side
      }
      <div className="flex items-center gap-6">
        {isStudent ? (
          <>
            <Button
              type="text"
              icon={<MenuOutlined />}
              onClick={() => setDrawerVisible(true)}
              className={
                'md:!hidden text-text2 hover:text-primary rounded-sm h-9 w-9 ' +
                'flex items-center justify-center m-0'
              }
            />


            {
              // Brand logo & name
            }
            <div
              className="flex items-center gap-2.5 cursor-pointer"
              onClick={() => navigate(isStudent ? '/learn' : '/')}
            >
              <div
                className={
                  'sidebar-logo-icon h-7 w-7 rounded-md flex items-center ' +
                  'justify-center font-extrabold flex-shrink-0 text-dark'
                }
              >
                L
              </div>
              <span className="sidebar-logo-text text-[15px] font-extrabold uppercase tracking-wider whitespace-nowrap">
                LMS Portal
              </span>
            </div>

            {
              // Desktop Navigation Links
            }
            <nav className="hidden md:flex items-center gap-1.5 ml-4">
              {navItems.map((item) => {
                const isActive = location.pathname === item.path ||
                  (item.matchPrefix ?
                    location.pathname.startsWith(item.matchPrefix) :
                    item.path !== '/teacher/dashboard' &&
                      item.path !== '/learn/dashboard' &&
                      item.path !== '/learn' &&
                      location.pathname.startsWith(item.path));

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    className={
                      `px-3 py-1.5 rounded-md text-xs font-semibold uppercase ` +
                      `tracking-wider transition-all duration-200 flex items-center gap-2 ${
                        isActive ?
                          'bg-cyan-500/10 text-primary font-bold' :
                          'text-text3 hover:bg-white/5 hover:text-text1'
                      }`
                    }
                  >
                    <span className="text-sm">{item.icon}</span>
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </>
        ) : (
          <>
            <Button
              type="text"
              icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
              onClick={toggleCollapse}
              className={
                'text-text2 hover:text-primary rounded-sm h-9 w-9 ' +
                'flex items-center justify-center m-0'
              }
            />
            <h2 className="text-[15px] font-semibold text-text1 m-0">
              {getPageTitle(location.pathname)}
            </h2>
          </>
        )}
      </div>

      {
        // Right side: Tenant badge + user info
      }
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
            <span
              className={
                'hidden md:inline text-xs font-semibold text-text2 ' +
                'group-hover:text-text1 transition-colors'
              }
            >
              {user?.name}
            </span>
          </div>
        </Dropdown>
      </div>

      {
        // Mobile Drawer Navigation (Only rendered for Student)
      }
      {isStudent && (
        <Drawer
          title={
            <div className="flex items-center gap-2.5">
              <div
                className={
                  'sidebar-logo-icon h-7 w-7 rounded-md flex items-center ' +
                  'justify-center font-extrabold text-dark'
                }
              >
                L
              </div>
              <span className="sidebar-logo-text text-[15px] font-extrabold uppercase tracking-wider">
                LMS Portal
              </span>
            </div>
          }
          placement="left"
          onClose={() => setDrawerVisible(false)}
          open={drawerVisible}
          styles={{
            wrapper: {width: 260},
            body: {
              backgroundColor: '#09090c',
              padding: '16px 8px',
            },
            header: {
              backgroundColor: '#09090c',
              borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
            },
          }}
        >
          <div className="flex flex-col gap-2">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path ||
                (item.matchPrefix ?
                  location.pathname.startsWith(item.matchPrefix) :
                  item.path !== '/teacher/dashboard' &&
                    item.path !== '/learn/dashboard' &&
                    item.path !== '/learn' &&
                    location.pathname.startsWith(item.path));

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={() => setDrawerVisible(false)}
                  className={
                    `px-4 py-3 rounded-lg text-sm font-medium transition-all ` +
                    `duration-200 flex items-center gap-3 ${
                      isActive ?
                        'bg-cyan-500/10 text-primary font-bold' :
                        'text-text2 hover:bg-white/5 hover:text-text1'
                    }`
                  }
                >
                  <span className="text-base">{item.icon}</span>
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </Drawer>
      )}
    </header>
  );
}
export default Navbar;
