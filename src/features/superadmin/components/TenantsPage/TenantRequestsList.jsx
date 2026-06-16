import React, {useEffect, useState} from 'react';
import {Button, Card, Space, Popconfirm, message} from 'antd';
import {CheckOutlined, CloseOutlined} from '@ant-design/icons';
import {listTenantRequests, resolveTenantRequest} from '../../../../services/superAdminService';
import DataTable from '../../../../components/common/DataTable';

function TenantRequestsList({onRefreshTenants}) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const res = await listTenantRequests();
      setRequests(res.data ?? res ?? []);
    } catch {
      message.error('Failed to load organisation requests.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchRequests();
  }, []);

  const handleResolve = async (requestId, status) => {
    try {
      await resolveTenantRequest(requestId, status);
      message.success(`Request successfully ${status}.`);
      fetchRequests();
      if (status === 'approved') {
        onRefreshTenants?.();
      }
    } catch (err) {
      message.error(err.response?.data?.message ?? 'Failed to resolve request.');
    }
  };

  const columns = [
    {
      title: 'Organisation Name',
      dataIndex: 'tenantName',
      key: 'tenantName',
      render: (text) => <span className='font-medium text-text1'>{text}</span>,
    },
    {
      title: 'Slug',
      dataIndex: 'tenantSlug',
      key: 'tenantSlug',
      render: (text) => <span className='font-mono text-xs text-text2'>{text}</span>,
    },
    {
      title: 'Admin Name',
      dataIndex: 'adminName',
      key: 'adminName',
      render: (text) => <span className='text-text2'>{text}</span>,
    },
    {
      title: 'Admin Email',
      dataIndex: 'adminEmail',
      key: 'adminEmail',
      render: (text) => <span className='text-text2'>{text}</span>,
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space size='small'>
          <Popconfirm
            title='Approve this request?'
            description='This will automatically create the organization and its administrator user.'
            onConfirm={() => handleResolve(record._id, 'approved')}
            okText='Approve'
            cancelText='Cancel'
          >
            <Button
              type='primary'
              size='small'
              icon={<CheckOutlined />}
              className='bg-green-600 hover:bg-green-500 border-none'
            >
              Approve
            </Button>
          </Popconfirm>
          <Popconfirm
            title='Reject this request?'
            onConfirm={() => handleResolve(record._id, 'rejected')}
            okText='Reject'
            okButtonProps={{danger: true}}
            cancelText='Cancel'
          >
            <Button
              danger
              size='small'
              icon={<CloseOutlined />}
            >
              Reject
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <Card
      className='border-border bg-surface shadow-sm'
      title={<span className='text-text1'>Pending Organisation Requests</span>}
    >
      <DataTable
        columns={columns}
        dataSource={requests}
        loading={loading}
        total={requests.length}
        page={1}
        pageSize={requests.length || 10}
        onPageChange={() => {}}
        emptyText='No pending organization requests.'
      />
    </Card>
  );
}

export default TenantRequestsList;
