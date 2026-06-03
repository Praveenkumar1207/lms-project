import {Button, Select, Space, Tag, Tooltip, message} from 'antd';
import {useState} from 'react';
import {
  CheckCircleOutlined,
  EyeOutlined,
  StopOutlined,
} from '@ant-design/icons';
import {useNavigate} from 'react-router-dom';

import {updateUserStatus} from '../../../../services/userService';
import DataTable from '../../../shared/components/DataTable';
import StatusBadge from '../../../shared/components/StatusBadge';
import {ROLE_LABELS} from '../../../../constants/roles';
import {SUPERADMIN_ROUTES} from '../../../../constants/routes';

const {Option} = Select;

/** Role → Tag color */
const ROLE_COLORS = {
  superadmin: 'gold',
  tenantadmin: 'blue',
  teacher: 'cyan',
  student: 'purple',
};

/**
 * SuperAdmin UserTable
 *
 * Platform-wide user list with role filter, status badge, and actions.
 *
 * @param {Array}    users          - User records
 * @param {boolean}  loading        - Table loading state
 * @param {number}   total          - Total count for pagination
 * @param {number}   page           - Current page
 * @param {Function} onPageChange   - (page) => void
 * @param {Function} onRoleFilter   - (role) => void
 * @param {Function} onRefresh      - Refresh parent data
 */
function UserTable({users, loading, total, page, onPageChange, onRoleFilter, onRefresh}) {
  const navigate = useNavigate();
  const [togglingId, setTogglingId] = useState(null);

  const handleToggleStatus = async (record) => {
    setTogglingId(record._id);
    try {
      await updateUserStatus(record._id, !record.isActive);
      message.success(`User ${record.isActive ? 'deactivated' : 'activated'}.`);
      onRefresh?.();
    } catch (err) {
      message.error(err.response?.data?.message ?? 'Failed to update status.');
    } finally {
      setTogglingId(null);
    }
  };

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (text) => <span className='font-medium text-text1'>{text}</span>,
    },
    {
      title: 'Email',
      dataIndex: 'email',
      key: 'email',
      render: (text) => <span className='text-text2'>{text}</span>,
    },
    {
      title: (
        <Select
          placeholder='Filter by role'
          allowClear
          size='small'
          onChange={onRoleFilter}
          className='w-32'
          popupMatchSelectWidth={false}
        >
          <Option value='superadmin'>Super Admin</Option>
          <Option value='tenantadmin'>Tenant Admin</Option>
          <Option value='teacher'>Teacher</Option>
          <Option value='student'>Student</Option>
        </Select>
      ),
      dataIndex: 'role',
      key: 'role',
      render: (role) => (
        <Tag color={ROLE_COLORS[role] ?? 'default'} className='m-0 font-mono uppercase'>
          {ROLE_LABELS[role] ?? role}
        </Tag>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (isActive) => (
        <StatusBadge status={isActive ? 'active' : 'inactive'} />
      ),
    },
    {
      title: 'Tenant',
      dataIndex: ['tenantId', 'name'],
      key: 'tenant',
      render: (_, record) => (
        <span className='text-sm text-text3'>
          {record.tenantId?.name ?? 'Platform'}
        </span>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space size='small'>
          <Tooltip title='View detail'>
            <Button
              type='text'
              icon={<EyeOutlined />}
              onClick={() =>
                navigate(
                    SUPERADMIN_ROUTES.USERS + '/' + record._id,
                )
              }
            />
          </Tooltip>
          <Tooltip title={record.isActive ? 'Deactivate' : 'Activate'}>
            <Button
              type='text'
              loading={togglingId === record._id}
              icon={
                record.isActive ? <StopOutlined /> : <CheckCircleOutlined />
              }
              onClick={() => handleToggleStatus(record)}
            />
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <DataTable
      columns={columns}
      dataSource={users}
      loading={loading}
      total={total}
      page={page}
      pageSize={20}
      onPageChange={onPageChange}
      emptyText='No users found.'
    />
  );
}

export default UserTable;
