import {useSelector} from 'react-redux';
import {Avatar, Card, Descriptions, Tag} from 'antd';
import {
  BankOutlined,
  CrownOutlined,
  MailOutlined,
  SafetyOutlined,
  UserOutlined,
} from '@ant-design/icons';

import {ROLE_LABELS} from '../../constants/roles';

/**
 * Generates initials from a full name string.
 * Example: "Praveen Kumar" → "PK"
 * @param {string} name - The full name
 * @returns {string} One or two character initials
 */
const getInitials = (name = '') => {
  return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('') || 'SA';
};

/**
 * SuperAdminDashboardPage
 *
 * Renders the Super Admin dashboard after a successful login.
 * Reads user data and tokens from the Redux auth slice — this is the
 * same object that was dispatched by `setCredentials()` in LoginPage.
 *
 * Data available in Redux state.auth:
 *   - user: { id, name, email, role, avatarUrl }
 *   - accessToken: string (JWT)
 *   - status: 'idle' | 'loading' | 'succeeded' | 'failed'
 *   - error: string | null
 */
function SuperAdminDashboardPage() {
  // ── Pull complete auth data from Redux store ──
  const {user, accessToken, status} = useSelector((state) => state.auth);

  return (
    <div className="flex flex-col gap-6">
      {/* ── Page Header ── */}
      <div className="mb-2">
        <h1 className="text-2xl font-bold text-text1">
          Super Admin Dashboard
        </h1>
        <p className="text-sm text-text3">
          Platform-wide administration and oversight.
        </p>
      </div>

      {/* ── User Profile Card ── */}
      <Card
        className="border-border bg-surface"
        title={
          <span className="flex items-center gap-2 text-text1">
            <CrownOutlined className="text-primary" />
            Logged-In User Details
          </span>
        }
      >
        <div className="flex items-start gap-6">
          {/* Avatar */}
          <Avatar
            size={72}
            className="bg-primary/20 text-xl font-bold text-primary"
          >
            {getInitials(user?.name)}
          </Avatar>

          {/* User metadata passed from login response */}
          <Descriptions
            column={{xs: 1, sm: 2, lg: 3}}
            size="small"
            colon={false}
          >
            <Descriptions.Item
              label={
                <span className="flex items-center gap-1 text-text3">
                  <UserOutlined /> Name
                </span>
              }
            >
              <span className="font-medium text-text1">
                {user?.name ?? '—'}
              </span>
            </Descriptions.Item>

            <Descriptions.Item
              label={
                <span className="flex items-center gap-1 text-text3">
                  <MailOutlined /> Email
                </span>
              }
            >
              <span className="text-text2">{user?.email ?? '—'}</span>
            </Descriptions.Item>

            <Descriptions.Item
              label={
                <span className="flex items-center gap-1 text-text3">
                  <SafetyOutlined /> Role
                </span>
              }
            >
              <Tag color="gold" className="m-0 font-mono uppercase">
                {ROLE_LABELS[user?.role] ?? user?.role ?? '—'}
              </Tag>
            </Descriptions.Item>

            <Descriptions.Item
              label={
                <span className="flex items-center gap-1 text-text3">
                  <BankOutlined /> Tenant
                </span>
              }
            >
              <span className="text-text2">
                {user?.tenantId ?? 'Platform-wide (no tenant)'}
              </span>
            </Descriptions.Item>

            <Descriptions.Item
              label={
                <span className="flex items-center gap-1 text-text3">
                  <SafetyOutlined /> Auth Status
                </span>
              }
            >
              <Tag
                color={status === 'succeeded' ? 'green' : 'default'}
                className="m-0"
              >
                {status}
              </Tag>
            </Descriptions.Item>

            <Descriptions.Item
              label={
                <span className="flex items-center gap-1 text-text3">
                  <SafetyOutlined /> Token
                </span>
              }
            >
              <span className="font-mono text-xs text-text3">
                {accessToken ?
                  `${accessToken.substring(0, 20)}...` :
                  'No token'}
              </span>
            </Descriptions.Item>
          </Descriptions>
        </div>
      </Card>

      {/* ── Quick Info Card ── */}
      <Card className="border-border bg-surface">
        <p className="m-0 text-sm text-text3">
          You are logged in as <strong className="text-text1">
            {user?.name}
          </strong> with the role{' '}
          <Tag color="gold" className="m-0 font-mono">
            {user?.role}
          </Tag>.
          This page was rendered because your role is{' '}
          <code className="text-primary">superadmin</code>.
          The complete user object, access token, and auth status are available
          globally via the Redux <code className="text-primary">
            state.auth
          </code> slice.
        </p>
      </Card>
    </div>
  );
}

export default SuperAdminDashboardPage;
