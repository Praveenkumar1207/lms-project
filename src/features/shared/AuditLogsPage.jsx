import {useEffect, useState} from 'react';
import {useSelector} from 'react-redux';
import {message} from 'antd';
import {Card, Form, Input, Select, Button, Modal, Tag, Tooltip, Space} from 'antd';
import {SearchOutlined, ReloadOutlined, InfoCircleOutlined} from '@ant-design/icons';
import PageHeader from '../../components/common/PageHeader';
import DataTable from '../../components/common/DataTable';
import {getSuperAdminAuditLogs, getTenantAdminAuditLogs} from '../../services/auditService';

function AuditLogsPage() {
  const {user} = useSelector((state) => state.auth);
  const [form] = Form.useForm();
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pageSize] = useState(20);
  const [selectedLog, setSelectedLog] = useState(null);
  const [isModalVisible, setIsModalVisible] = useState(false);

  const fetchLogs = async (pageNum = 1) => {
    setLoading(true);
    try {
      const filters = form.getFieldsValue();
      const params = {
        page: pageNum,
        limit: pageSize,
        ...filters,
      };

      let responseData;
      if (user?.role === 'superadmin') {
        responseData = await getSuperAdminAuditLogs(params);
      } else {
        responseData = await getTenantAdminAuditLogs(params);
      }

      if (responseData?.success) {
        setLogs(responseData.data.logs || []);
        setTotal(responseData.data.total || 0);
        setPage(pageNum);
      }
    } catch (err) {
      message.error(`Failed to load audit logs. ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchLogs(1);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleFilterSubmit = () => {
    fetchLogs(1);
  };

  const handleReset = () => {
    form.resetFields();
    fetchLogs(1);
  };

  const handleRowClick = (record) => {
    setSelectedLog(record);
    setIsModalVisible(true);
  };

  const getActionColor = (action) => {
    if (action.includes('CREATE')) return 'green';
    if (action.includes('UPDATE')) return 'blue';
    if (action.includes('DELETE') || action.includes('SUSPEND') || action.includes('INACTIVE')) return 'red';
    if (action.includes('LOGIN')) return 'cyan';
    if (action.includes('LOGOUT')) return 'orange';
    if (action.includes('PASSWORD')) return 'purple';
    return 'default';
  };

  const columns = [
    {
      title: 'Timestamp',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (text) => new Date(text).toLocaleString(),
    },
    {
      title: 'User',
      dataIndex: 'userName',
      key: 'userName',
      render: (text, record) => (
        <div>
          <span className='font-semibold text-foreground'>{text}</span>
          <div className='text-xs text-muted'>{record.userRole}</div>
        </div>
      ),
    },
    {
      title: 'Action',
      dataIndex: 'action',
      key: 'action',
      render: (action) => (
        <Tag color={getActionColor(action)} className='font-mono text-xs'>
          {action}
        </Tag>
      ),
    },
    {
      title: 'Target Type',
      dataIndex: 'targetType',
      key: 'targetType',
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      className: 'max-w-md truncate',
    },
    {
      title: 'IP Address',
      dataIndex: 'ipAddress',
      key: 'ipAddress',
      render: (ip) => ip || 'N/A',
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Tooltip title='View Log Details'>
          <Button
            type='text'
            icon={<InfoCircleOutlined />}
            onClick={(e) => {
              e.stopPropagation();
              handleRowClick(record);
            }}
          />
        </Tooltip>
      ),
    },
  ];

  return (
    <div className='flex flex-col gap-6'>
      <PageHeader
        title='System Audit Logs'
        subtitle='Monitor administration actions, system changes, and authentication events.'
      />

      <Card className='border-border bg-surface shadow-sm'>
        <Form scrollToFirstError
          form={form}
          layout='inline'
          onFinish={handleFilterSubmit}
          className='flex flex-wrap gap-4'
        >
          <Form.Item name='action' label='Action' className='min-w-[180px]'>
            <Select placeholder='All Actions' allowClear>
              <Select.Option value='USER_LOGIN'>USER_LOGIN</Select.Option>
              <Select.Option value='USER_LOGOUT'>USER_LOGOUT</Select.Option>
              <Select.Option value='USER_CREATE'>USER_CREATE</Select.Option>
              <Select.Option value='USER_STATUS_TOGGLE'>USER_STATUS_TOGGLE</Select.Option>
              <Select.Option value='USER_PASSWORD_RESET'>USER_PASSWORD_RESET</Select.Option>
              <Select.Option value='TENANT_CREATE'>TENANT_CREATE</Select.Option>
              <Select.Option value='TENANT_UPDATE'>TENANT_UPDATE</Select.Option>
              <Select.Option value='TENANT_STATUS'>TENANT_STATUS</Select.Option>
              <Select.Option value='SETTINGS_UPDATE'>SETTINGS_UPDATE</Select.Option>
            </Select>
          </Form.Item>

          <Form.Item name='targetType' label='Target Type' className='min-w-[150px]'>
            <Select placeholder='All Targets' allowClear>
              <Select.Option value='User'>User</Select.Option>
              <Select.Option value='Tenant'>Organization</Select.Option>
              <Select.Option value='Course'>Course</Select.Option>
              <Select.Option value='Settings'>Settings</Select.Option>
            </Select>
          </Form.Item>

          {user?.role === 'superadmin' && (
            <Form.Item name='tenantId' label='Organization ID' className='min-w-[200px]'>
              <Input placeholder='Filter by Organization ID' />
            </Form.Item>
          )}

          <Form.Item name='userId' label='User ID' className='min-w-[200px]'>
            <Input placeholder='Filter by User ID' />
          </Form.Item>

          <Form.Item className='ml-auto'>
            <Space>
              <Button type='primary' htmlType='submit' icon={<SearchOutlined />}>
                Filter
              </Button>
              <Button onClick={handleReset} icon={<ReloadOutlined />}>
                Reset
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>

      <Card className='border-border bg-surface shadow-sm'>
        <DataTable
          columns={columns}
          dataSource={logs}
          loading={loading}
          total={total}
          page={page}
          onPageChange={(p) => fetchLogs(p)}
          onRow={(record) => ({
            onClick: () => handleRowClick(record),
            className: 'cursor-pointer hover:bg-surface2 transition-colors duration-150',
          })}
        />
      </Card>

      <Modal
        title='Audit Log Details'
        open={isModalVisible}
        onCancel={() => setIsModalVisible(false)}
        footer={[
          <Button key='close' onClick={() => setIsModalVisible(false)}>
            Close
          </Button>,
        ]}
        width={750}
        destroyOnClose
      >
        {selectedLog && (
          <div className='flex flex-col gap-4 py-2'>
            <div className='grid grid-cols-2 gap-4 border-b border-border pb-4'>
              <div>
                <span className='text-xs text-muted block'>Timestamp</span>
                <span className='text-sm font-semibold'>{new Date(selectedLog.createdAt).toLocaleString()}</span>
              </div>
              <div>
                <span className='text-xs text-muted block'>Action</span>
                <Tag color={getActionColor(selectedLog.action)} className='font-mono text-xs mt-1'>
                  {selectedLog.action}
                </Tag>
              </div>
              <div>
                <span className='text-xs text-muted block'>Initiated By</span>
                <span className='text-sm font-semibold'>{selectedLog.userName} ({selectedLog.userRole})</span>
                <span className='text-xs text-muted block font-mono'>{selectedLog.userId}</span>
              </div>
              <div>
                <span className='text-xs text-muted block'>Target Resource</span>
                <span className='text-sm font-semibold'>{selectedLog.targetType}</span>
                {selectedLog.targetId && (
                  <span className='text-xs text-muted block font-mono'>{selectedLog.targetId}</span>
                )}
              </div>
              <div>
                <span className='text-xs text-muted block'>IP Address</span>
                <span className='text-sm font-mono'>{selectedLog.ipAddress || 'N/A'}</span>
              </div>
              <div>
                <span className='text-xs text-muted block'>User Agent</span>
                <span className='text-xs font-mono break-all'>{selectedLog.userAgent || 'N/A'}</span>
              </div>
            </div>

            <div>
              <span className='text-xs text-muted block mb-1'>Description</span>
              <p className='text-sm text-foreground bg-surface2 p-3 rounded-lg border border-border font-medium'>
                {selectedLog.description}
              </p>
            </div>

            {selectedLog.changes && (
              <div>
                <span className='text-xs text-muted block mb-2'>Changes Payload</span>
                <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                  <div>
                    <span className='text-xs font-semibold text-red-500 block mb-1'>Before</span>
                    <pre className={
                      'text-xs font-mono bg-surface2 p-3 rounded-lg ' +
                      'border border-border overflow-x-auto max-h-60'
                    }>
                      {JSON.stringify(selectedLog.changes.before, null, 2) || 'null'}
                    </pre>
                  </div>
                  <div>
                    <span className='text-xs font-semibold text-green-500 block mb-1'>After</span>
                    <pre className={
                      'text-xs font-mono bg-surface2 p-3 rounded-lg ' +
                      'border border-border overflow-x-auto max-h-60'
                    }>
                      {JSON.stringify(selectedLog.changes.after, null, 2) || 'null'}
                    </pre>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}

export default AuditLogsPage;
