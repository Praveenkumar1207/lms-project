import {Avatar, Button, Dropdown, Layout, Tag, Typography} from 'antd';
import {
  LogoutOutlined,
  UserOutlined,
  LockOutlined,
} from '@ant-design/icons';
import {useDispatch, useSelector} from 'react-redux';
import {useNavigate} from 'react-router-dom';

import {clearCredentials} from '../../features/auth/authSlice';
import {logout as logoutApi} from '../../services/authService';
import {ROLE_LABELS} from '../../constants/roles';
import {PUBLIC_ROUTES, SHARED_ROUTES} from '../../constants/routes';

const {Header} = Layout;

/**
 * Generates initials from a full name.
 * @param {string} name
 * @returns {string}
 */
const getInitials = (name = '') =>
  name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0].toUpperCase())
      .join('') || 'U';

/** Role → Ant Design Tag color */
const ROLE_COLORS = {
  superadmin: 'gold',
  tenantadmin: 'blue',
  teacher: 'cyan',
  student: 'purple',
};

/**
 * DashboardNavbar
 *
 * Top navigation bar rendered inside DashboardLayout.
 * Displays:
 *  - Page title (tenant name or LMS platform)
 *  - Role badge
 *  - User avatar + dropdown (Profile / Logout)
 */
function DashboardNavbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {user} = useSelector((state) => state.auth);

  const displayName = user?.name ?? 'User';
  const role = user?.role ?? 'unknown';
  const roleLabel = ROLE_LABELS[role] ?? role;
  const tenantName = user?.tenantName ?? 'LMS Platform';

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

  const dropdownItems = [
    {
      key: 'profile',
      icon: <UserOutlined />,
      label: 'My Profile',
      onClick: () => navigate(SHARED_ROUTES.PROFILE),
    },
    {
      key: 'change-password',
      icon: <LockOutlined />,
      label: 'Change Password',
      onClick: () => navigate(SHARED_ROUTES.CHANGE_PASSWORD),
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      icon: <LogoutOutlined />,
      label: 'Logout',
      danger: true,
      onClick: handleLogout,
    },
  ];

  return (
    <Header
      className={[
        'flex items-center justify-between border-b border-border',
        '!bg-surface px-6 !h-14',
      ].join(' ')}
    >
      {/* ── Left: Page context ── */}
      <div className='flex flex-col'>
        <Typography.Text className='text-sm font-semibold text-text1'>
          {tenantName}
        </Typography.Text>
        <Typography.Text className='text-xs text-text3'>
          Learning operations workspace
        </Typography.Text>
      </div>

      {/* ── Right: Role + User ── */}
      <div className='flex items-center gap-3'>
        <Tag
          color={ROLE_COLORS[role] ?? 'default'}
          className='m-0 font-mono uppercase'
        >
          {roleLabel}
        </Tag>

        <Dropdown
          menu={{items: dropdownItems}}
          placement='bottomRight'
          trigger={['click']}
        >
          <Button
            type='text'
            className='flex h-auto items-center gap-2 p-1'
            aria-label='User menu'
          >
            <Avatar
              size='small'
              icon={<UserOutlined />}
              className='bg-primary/20 font-semibold text-primary'
            >
              {getInitials(displayName)}
            </Avatar>
            <Typography.Text className='hidden text-sm text-text2 sm:block'>
              {displayName}
            </Typography.Text>
          </Button>
        </Dropdown>
      </div>
    </Header>
  );
}

export default DashboardNavbar;
