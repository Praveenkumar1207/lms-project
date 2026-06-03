import {Button, Select, Space, Tag, Tooltip, message} from 'antd';
import {useState} from 'react';
import {EyeOutlined, CheckCircleOutlined, StopOutlined} from '@ant-design/icons';

import {updateTenantUserStatus} from '../../../../services/userService';
import DataTable from '../../../shared/components/DataTable';
import StatusBadge from '../../../shared/components/StatusBadge';
import {ROLE_LABELS} from '../../../../constants/roles';

const {Option} = Select;

/**
 * TenantAdmin UserTable
 *
 * Tenant-scoped user list with role filter, status badge, and actions.
 *
 * @param {Array}    users
 * @param {boolean}  loading
 * @param {number}   total
 * @param {number}   page
 * @param {Function} onPageChange
 * @param {Function} onRoleFilter
 * @param {Function} onViewDetail  - (user) => void — open drawer
 * @param {Function} onRefresh
 */
function UserTable({users, loading, total, page, onPageChange, onRoleFilter, onViewDetail, onRefresh}) {
  const [togglingId, setTogglingId] = useState(null);

  const handleToggle = async (record) => {
    setTogglingId(record._id);
    try {
      await updateTenantUserStatus(record._id, !record.isActive);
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
          placeholder='Role'
          allowClear
          size='small'
          onChange={(v) => onRoleFilter?.(v ?? undefined)}
          className='w-28'
          popupMatchSelectWidth={false}
        >
          <Option value='teacher'>Educator</Option>
          <Option value='student'>Student</Option>
        </Select>
      ),
      dataIndex: 'role',
      key: 'role',
      render: (role) => (
        <Tag className='m-0 font-mono uppercase'>
          {ROLE_LABELS[role] ?? role}
        </Tag>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'isActive',
      key: 'isActive',
      render: (isActive) => <StatusBadge status={isActive ? 'active' : 'inactive'} />,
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
              onClick={() => onViewDetail?.(record)}
            />
          </Tooltip>
          <Tooltip title={record.isActive ? 'Deactivate' : 'Activate'}>
            <Button
              type='text'
              loading={togglingId === record._id}
              icon={record.isActive ? <StopOutlined /> : <CheckCircleOutlined />}
              onClick={() => handleToggle(record)}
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
      emptyText='No users found for this organisation.'
    />
  );
}

export default UserTable;
