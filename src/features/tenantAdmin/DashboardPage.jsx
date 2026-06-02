import {useSelector} from 'react-redux';
import {Avatar, Card, Descriptions, Tag} from 'antd';
import {
  BankOutlined,
  MailOutlined,
  SafetyOutlined,
  SettingOutlined,
  UserOutlined,
} from '@ant-design/icons';

import {ROLE_LABELS} from '../../constants/roles';

/**
 * Generates initials from a full name string.
 * @param {string} name - The full name
 * @returns {string} One or two character initials
 */
const getInitials = (name = '') => {
  return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('') || 'TA';
};

/**
 * TenantAdminDashboardPage
 *
 * Renders the Tenant Admin dashboard after a successful login.
 * Reads user data and tokens from the Redux auth slice.
 *
 * This role is scoped to a single tenant — the user's `tenantId`
 * determines which organisation's data they can access.
 */
function TenantAdminDashboardPage() {
  const {user, accessToken, status} = useSelector((state) => state.auth);

  return (
    <div className="flex flex-col gap-6">
      {/* ── Page Header ── */}
      <div className="mb-2">
        <h1 className="text-2xl font-bold text-text1">
          Tenant Admin Dashboard
        </h1>
        <p className="text-sm text-text3">
          Manage your organisation's users, courses, and enrolments.
        </p>
      </div>

      {/* ── User Profile Card ── */}
      <Card
        className="border-border bg-surface"
        title={
          <span className="flex items-center gap-2 text-text1">
            <SettingOutlined className="text-primary" />
            Logged-In User Details
          </span>
        }
      >
        <div className="flex items-start gap-6">
          <Avatar
            size={72}
            className="bg-primary/20 text-xl font-bold text-primary"
          >
            {getInitials(user?.name)}
          </Avatar>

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
              <Tag color="blue" className="m-0 font-mono uppercase">
                {ROLE_LABELS[user?.role] ?? user?.role ?? '—'}
              </Tag>
            </Descriptions.Item>

            <Descriptions.Item
              label={
                <span className="flex items-center gap-1 text-text3">
                  <BankOutlined /> Tenant ID
                </span>
              }
            >
              <span className="font-mono text-xs text-text2">
                {user?.tenantId ?? '—'}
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

      {/* ── Quick Info ── */}
      <Card className="border-border bg-surface">
        <p className="m-0 text-sm text-text3">
          You are logged in as <strong className="text-text1">
            {user?.name}
          </strong> with the role{' '}
          <Tag color="blue" className="m-0 font-mono">
            {user?.role}
          </Tag>.
          Your tenant scope is{' '}
          <code className="text-primary">{user?.tenantId ?? 'unknown'}</code>.
          All API requests from this session will be scoped to this tenant.
        </p>
      </Card>
    </div>
  );
}

export default TenantAdminDashboardPage;
