import {Button, Descriptions, Drawer, Tag, message} from 'antd';
import {useState} from 'react';
import {CheckCircleOutlined, StopOutlined} from '@ant-design/icons';

import {updateTenantUserStatus} from '../../../../services/userService';
import StatusBadge from '../../../shared/components/StatusBadge';
import {ROLE_LABELS} from '../../../../constants/roles';

/**
 * TenantAdmin UserDetailDrawer
 *
 * Slide-in drawer showing full user info for a tenant user.
 * Includes activate/deactivate action.
 *
 * @param {Object}   user      - User record
 * @param {boolean}  open      - Visibility
 * @param {Function} onClose   - Close handler
 * @param {Function} onRefresh - Refresh parent list
 */
function UserDetailDrawer({user, open, onClose, onRefresh}) {
  const [toggling, setToggling] = useState(false);

  const handleToggleStatus = async () => {
    if (!user) return;
    setToggling(true);
    try {
      await updateTenantUserStatus(user._id, !user.isActive);
      message.success(`User ${user.isActive ? 'deactivated' : 'activated'}.`);
      onRefresh?.();
      onClose?.();
    } catch (err) {
      message.error(err.response?.data?.message ?? 'Failed to update status.');
    } finally {
      setToggling(false);
    }
  };

  const roleColors = {
    teacher: 'cyan',
    student: 'purple',
    tenantadmin: 'blue',
  };

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title='User Detail'
      styles={{wrapper: {width: 400}}}
      extra={
        user && (
          <Button
            size='small'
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
        <Descriptions column={1} size='small' colon={false}>
          <Descriptions.Item label='Name'>
            <span className='font-medium text-text1'>{user.name}</span>
          </Descriptions.Item>
          <Descriptions.Item label='Email'>
            <span className='text-text2'>{user.email}</span>
          </Descriptions.Item>
          <Descriptions.Item label='Role'>
            <Tag
              color={roleColors[user.role] ?? 'default'}
              className='m-0 font-mono uppercase'
            >
              {ROLE_LABELS[user.role] ?? user.role}
            </Tag>
          </Descriptions.Item>
          <Descriptions.Item label='Status'>
            <StatusBadge status={user.isActive ? 'active' : 'inactive'} />
          </Descriptions.Item>
          <Descriptions.Item label='Joined'>
            <span className='text-text3'>
              {new Date(user.createdAt).toLocaleDateString()}
            </span>
          </Descriptions.Item>
        </Descriptions>
      )}
    </Drawer>
  );
}

export default UserDetailDrawer;
