import {Button, Table, Tag, message, Space, Popconfirm} from 'antd';
import {useEffect, useState} from 'react';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  StopOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';

import {
  getTenants,
  deleteTenant,
  setTenantStatus,
} from '../../../services/superAdminService';

import CreateTenantModal from './CreateTenantModal';
import EditTenantModal from './EditTenantModal';

function TenantList() {
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedTenant, setSelectedTenant] = useState(null);

  const fetchTenants = async (page = 1, limit = 10) => {
    setLoading(true);
    try {
      const response = await getTenants(page, limit);
      // Depending on API response structure:
      const data = response.data || response;
      setTenants(data.tenants || data.results || []);

      const total = data.totalCount || data.total || 0;
      setPagination({current: page, pageSize: limit, total});
    } catch (error) {
      console.error(error);
      message.error('Failed to load organizations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchTenants();
  }, []);

  const handleTableChange = (newPagination) => {
    fetchTenants(newPagination.current, newPagination.pageSize);
  };

  const handleModalSuccess = () => {
    setIsModalOpen(false);
    setIsEditModalOpen(false);
    setSelectedTenant(null);
    fetchTenants(pagination.current, pagination.pageSize); // Refresh list
  };

  const handleDelete = async (tenantId) => {
    try {
      await deleteTenant(tenantId);
      message.success('Organization deleted successfully');
      fetchTenants(pagination.current, pagination.pageSize);
    } catch (error) {
      console.error(error);
      message.error(
          error.response?.data?.message || 'Failed to delete organization',
      );
    }
  };

  const handleToggleStatus = async (tenant) => {
    const newStatus = tenant.status === 'active' ? 'suspended' : 'active';
    try {
      await setTenantStatus(tenant._id, newStatus);
      message.success(
          `Organization ${newStatus === 'active' ? 'activated' : 'suspended'} successfully`,
      );
      fetchTenants(pagination.current, pagination.pageSize);
    } catch (error) {
      console.error(error);
      message.error(error.response?.data?.message || 'Failed to update status');
    }
  };

  const openEditModal = (tenant) => {
    setSelectedTenant(tenant);
    setIsEditModalOpen(true);
  };

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      className: 'font-medium',
    },
    {
      title: 'Plan',
      dataIndex: 'plan',
      key: 'plan',
      render: (text) => <span className="capitalize">{text || 'Free'}</span>,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => (
        <Tag
          color={status === 'active' ? 'success' : 'error'}
          className="uppercase"
        >
          {status}
        </Tag>
      ),
    },
    {
      title: 'Created',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date) => (
        <span className="text-text3">
          {new Date(date).toLocaleDateString()}
        </span>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space size="middle">
          <Button
            type="text"
            icon={<EditOutlined />}
            onClick={() => openEditModal(record)}
            className="text-text2 hover:text-primary"
          />
          <Popconfirm
            title={`Are you sure you want to ${record.status === 'active' ? 'suspend' : 'activate'} this organization?`}
            onConfirm={() => handleToggleStatus(record)}
            okText="Yes"
            cancelText="No"
          >
            <Button
              type="text"
              icon={
                record.status === 'active' ? (
                  <StopOutlined />
                ) : (
                  <CheckCircleOutlined />
                )
              }
              className={
                record.status === 'active' ?
                  'text-warning hover:text-warning' :
                  'text-success hover:text-success'
              }
            />
          </Popconfirm>
          <Popconfirm
            title="Are you sure you want to permanently delete this organization?"
            description="This will permanently delete all associated users, courses, and enrolments."
            onConfirm={() => handleDelete(record._id)}
            okText="Yes, Delete"
            okButtonProps={{danger: true}}
            cancelText="No"
          >
            <Button
              type="text"
              danger
              icon={<DeleteOutlined />}
              className="text-danger hover:text-danger"
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div
      className={
        'mt-8 rounded-xl border border-border bg-surface p-6 shadow-sm'
      }
    >
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold text-text1">Organizations</h2>
          <p className="text-sm text-text3">Manage all registered tenants</p>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setIsModalOpen(true)}
        >
          Add Organization
        </Button>
      </div>

      <Table
        dataSource={tenants}
        columns={columns}
        rowKey="_id"
        loading={loading}
        pagination={{
          ...pagination,
          showSizeChanger: true,
        }}
        onChange={handleTableChange}
        scroll={{x: 800}}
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
    </div>
  );
}

export default TenantList;
