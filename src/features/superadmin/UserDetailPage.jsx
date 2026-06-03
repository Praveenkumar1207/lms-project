import {useEffect, useState} from 'react';
import {useNavigate, useParams} from 'react-router-dom';
import {Button, Card, Descriptions, Tag, message} from 'antd';
import {ArrowLeftOutlined, CheckCircleOutlined, StopOutlined} from '@ant-design/icons';

import {getUserDetail, updateUserStatus} from '../../services/userService';
import PageHeader from '../shared/components/PageHeader';
import StatusBadge from '../shared/components/StatusBadge';
import {ROLE_LABELS} from '../../constants/roles';
import {SUPERADMIN_ROUTES} from '../../constants/routes';

/**
 * SuperAdmin UserDetailPage
 *
 * Shows full details for a single platform user.
 * Allows activating or deactivating the account.
 */
function UserDetailPage() {
  const {userId} = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await getUserDetail(userId);
        setUser(res.data ?? res);
      } catch {
        message.error('Failed to load user details.');
      } finally {
        setLoading(false);
      }
    };
    fetchUser();
  }, [userId]);

  const handleToggleStatus = async () => {
    if (!user) return;
    setToggling(true);
    try {
      await updateUserStatus(userId, !user.isActive);
      setUser((prev) => ({...prev, isActive: !prev.isActive}));
      message.success(`User ${user.isActive ? 'deactivated' : 'activated'}.`);
    } catch (err) {
      message.error(err.response?.data?.message ?? 'Failed to update status.');
    } finally {
      setToggling(false);
    }
  };

  return (
    <div className='flex flex-col gap-6'>
      <PageHeader
        title='User Detail'
        subtitle='Full profile and account management for this user.'
        action={
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate(SUPERADMIN_ROUTES.USERS)}
          >
            Back to Users
          </Button>
        }
      />

      <Card
        loading={loading}
        className='border-border bg-surface shadow-sm'
        extra={
          user && (
            <Button
              icon={user.isActive ? <StopOutlined /> : <CheckCircleOutlined />}
              danger={user.isActive}
              loading={toggling}
              onClick={handleToggleStatus}
            >
              {user.isActive ? 'Deactivate' : 'Activate'}
            </Button>
          )
        }
      >
        {user && (
          <Descriptions column={{xs: 1, sm: 2}} size='small' colon={false}>
            <Descriptions.Item label='Full Name'>
              <span className='font-medium text-text1'>{user.name}</span>
            </Descriptions.Item>
            <Descriptions.Item label='Email'>
              <span className='text-text2'>{user.email}</span>
            </Descriptions.Item>
            <Descriptions.Item label='Role'>
              <Tag className='m-0 font-mono uppercase'>
                {ROLE_LABELS[user.role] ?? user.role}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label='Status'>
              <StatusBadge status={user.isActive ? 'active' : 'inactive'} />
            </Descriptions.Item>
            <Descriptions.Item label='Organisation'>
              <span className='text-text2'>
                {user.tenantId?.name ?? 'Platform-wide'}
              </span>
            </Descriptions.Item>
            <Descriptions.Item label='Joined'>
              <span className='text-text3'>
                {new Date(user.createdAt).toLocaleDateString()}
              </span>
            </Descriptions.Item>
          </Descriptions>
        )}
      </Card>
    </div>
  );
}

export default UserDetailPage;
