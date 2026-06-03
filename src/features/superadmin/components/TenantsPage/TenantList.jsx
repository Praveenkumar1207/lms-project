import {Button, Card, Space, Popconfirm, message} from 'antd';
import {useState} from 'react';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  StopOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';

import {
  listTenants,
  deleteTenant,
  updateTenantStatus,
} from '../../../../services/superAdminService';
import DataTable from '../../../shared/components/DataTable';
import StatusBadge from '../../../shared/components/StatusBadge';
import CreateTenantModal from './CreateTenantModal';
import EditTenantModal from './EditTenantModal';

/**
 * TenantList
 *
 * Renders the tenant CRUD table. Can operate in two modes:
 *   1. Standalone (no props): self-manages fetching (legacy / TenantsPage use)
 *   2. Controlled (tenants, loading, total, page, onPageChange, onRefresh):
 *      the parent (SuperAdminDashboardPage) owns the data.
 */
function TenantList({
  tenants: tenantsProp,
  loading: loadingProp,
  total: totalProp,
  page: pageProp,
  onPageChange: onPageChangeProp,
  onRefresh,
}) {
  // Internal state used only when no props are passed (standalone mode)
  const [localTenants, setLocalTenants] = useState([]);
  const [localLoading, setLocalLoading] = useState(false);
  const [localTotal, setLocalTotal] = useState(0);
  const [localPage, setLocalPage] = useState(1);

  const isControlled = tenantsProp !== undefined;

  const tenants = isControlled ? tenantsProp : localTenants;
  const loading = isControlled ? loadingProp : localLoading;
  const total = isControlled ? totalProp : localTotal;
  const page = isControlled ? pageProp : localPage;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedTenant, setSelectedTenant] = useState(null);

  // ── Internal fetch (standalone mode only) ──
  const fetchTenants = async (p = 1) => {
    setLocalLoading(true);
    try {
      const res = await listTenants(p, 10);
      const data = res.data ?? res;
      setLocalTenants(data.tenants ?? data.results ?? []);
      setLocalTotal(data.total ?? data.totalCount ?? 0);
      setLocalPage(p);
    } catch {
      message.error('Failed to load organisations.');
    } finally {
      setLocalLoading(false);
    }
  };

  const handlePageChange = isControlled ? onPageChangeProp : fetchTenants;

  const refresh = () => {
    if (isControlled) {
      onRefresh?.();
    } else {
      fetchTenants(page);
    }
  };

  const handleModalSuccess = () => {
    setIsModalOpen(false);
    setIsEditModalOpen(false);
    setSelectedTenant(null);
    refresh();
  };

  const handleDelete = async (tenantId) => {
    try {
      await deleteTenant(tenantId);
      message.success('Organisation deleted.');
      refresh();
    } catch (err) {
      message.error(err.response?.data?.message ?? 'Failed to delete.');
    }
  };

  const handleToggleStatus = async (tenant) => {
    const newStatus = tenant.status === 'active' ? 'suspended' : 'active';
    try {
      await updateTenantStatus(tenant._id, newStatus);
      message.success(`Organisation ${newStatus === 'active' ? 'activated' : 'suspended'}.`);
      refresh();
    } catch (err) {
      message.error(err.response?.data?.message ?? 'Failed to update status.');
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
      title: 'Plan',
      dataIndex: 'plan',
      key: 'plan',
      render: (text) => <span className='capitalize text-text2'>{text ?? 'Free'}</span>,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => <StatusBadge status={status} />,
    },
    {
      title: 'Created',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date) => (
        <span className='text-text3'>{new Date(date).toLocaleDateString()}</span>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space size='small'>
          <Button
            type='text'
            icon={<EditOutlined />}
            onClick={() => {
              setSelectedTenant(record);
              setIsEditModalOpen(true);
            }}
            aria-label={`Edit ${record.name}`}
          />
          <Popconfirm
            title={`${record.status === 'active' ? 'Suspend' : 'Activate'} this organisation?`}
            onConfirm={() => handleToggleStatus(record)}
            okText='Yes'
            cancelText='No'
          >
            <Button
              type='text'
              icon={record.status === 'active' ? <StopOutlined /> : <CheckCircleOutlined />}
              aria-label={record.status === 'active' ? 'Suspend' : 'Activate'}
            />
          </Popconfirm>
          <Popconfirm
            title='Delete this organisation permanently?'
            description='All associated users, courses, and enrolments will be removed.'
            onConfirm={() => handleDelete(record._id)}
            okText='Delete'
            okButtonProps={{danger: true}}
            cancelText='Cancel'
          >
            <Button type='text' danger icon={<DeleteOutlined />} aria-label='Delete' />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Card
      className='border-border bg-surface shadow-sm'
      title={<span className='text-text1'>Organisations</span>}
      extra={
        <Button
          type='primary'
          icon={<PlusOutlined />}
          onClick={() => setIsModalOpen(true)}
        >
          Add Organisation
        </Button>
      }
    >
      <DataTable
        columns={columns}
        dataSource={tenants}
        loading={loading}
        total={total}
        page={page}
        pageSize={10}
        onPageChange={handlePageChange}
        emptyText='No organisations found.'
      />

      <CreateTenantModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={handleModalSuccess}
      />

      <EditTenantModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onSuccess={handleModalSuccess}
        initialData={selectedTenant}
      />
    </Card>
  );
}

export default TenantList;
