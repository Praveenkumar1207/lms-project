import {Button, Popconfirm, Select, Space, message, Modal, Form, Input, InputNumber} from 'antd';
import {useState, useEffect} from 'react';
import {EyeOutlined, DeleteOutlined} from '@ant-design/icons';
import {useNavigate} from 'react-router-dom';

import api from '../../../../services/api';
import {API_PATHS} from '../../../../constants/api';
import DataTable from '../../../shared/components/DataTable';
import StatusBadge from '../../../shared/components/StatusBadge';
import {TENANT_ADMIN_ROUTES} from '../../../../constants/routes';

const {Option} = Select;

/**
 * TenantAdmin CourseTable
 *
 * Course list with status filter and publish/archive actions.
 *
 * @param {Array}    courses
 * @param {boolean}  loading
 * @param {number}   total
 * @param {number}   page
 * @param {Function} onPageChange
 * @param {Function} onStatusFilter
 * @param {Function} onRefresh
 */
function CourseTable({courses, loading, total, page, onPageChange, onStatusFilter, onRefresh}) {
  const navigate = useNavigate();
  const [updatingId, setUpdatingId] = useState(null);
  const [tenants, setTenants] = useState([]);
  const [publishModalVisible, setPublishModalVisible] = useState(false);
  const [publishCourseId, setPublishCourseId] = useState(null);
  const [form] = Form.useForm();
  const [publishAccessType, setPublishAccessType] = useState('free_all');

  useEffect(() => {
    const fetchTenants = async () => {
      try {
        const res = await api.get(API_PATHS.PUBLIC_TENANTS);
        setTenants(res.data?.data ?? res.data ?? res ?? []);
      } catch (err) {
        console.error('Failed to load tenants', err);
      }
    };
    fetchTenants();
  }, []);

  const handleStatusChange = async (courseId, newStatus) => {
    if (newStatus === 'published') {
      setPublishCourseId(courseId);
      form.resetFields();
      setPublishAccessType('free_all');
      setPublishModalVisible(true);
      return;
    }
    setUpdatingId(courseId);
    try {
      const url = API_PATHS.COURSES.STATUS.replace(':courseId', courseId);
      await api.patch(url, {status: newStatus});
      message.success(`Course ${newStatus}.`);
      onRefresh?.();
    } catch (err) {
      message.error(err.response?.data?.message ?? 'Failed to update status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handlePublishSubmit = async (values) => {
    setUpdatingId(publishCourseId);
    try {
      const url = API_PATHS.COURSES.STATUS.replace(':courseId', publishCourseId);
      const emails = values.freeAccessEmails ?
        values.freeAccessEmails.split(',').map((e) => e.trim()).filter(Boolean) :
        [];
      const payload = {
        status: 'published',
        price: values.accessType === 'free_all' ? 0 : Number(values.price || 0),
        accessType: values.accessType,
        allowedTenants: values.accessType === 'paid_tenants' ? values.allowedTenants : [],
        freeAccessEmails: emails,
      };
      await api.patch(url, payload);
      message.success('Course published successfully.');
      setPublishModalVisible(false);
      onRefresh?.();
    } catch (err) {
      message.error(err.response?.data?.message ?? 'Failed to publish course.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDeleteCourse = async (courseId) => {
    setUpdatingId(courseId);
    try {
      const url = API_PATHS.COURSES.DETAIL.replace(':courseId', courseId);
      await api.delete(url);
      message.success('Course deleted successfully.');
      onRefresh?.();
    } catch (err) {
      message.error(err.response?.data?.message ?? 'Failed to delete course.');
    } finally {
      setUpdatingId(null);
    }
  };

  const columns = [
    {
      title: 'Title',
      dataIndex: 'title',
      key: 'title',
      render: (text) => <span className='font-medium text-text1'>{text}</span>,
    },
    {
      title: 'Teacher',
      key: 'teacher',
      render: (_, r) => (
        <span className='text-text2'>{r.teacherId?.name ?? '—'}</span>
      ),
    },
    {
      title: (
        <Select
          placeholder='Status'
          allowClear
          size='small'
          onChange={(v) => onStatusFilter?.(v ?? undefined)}
          className='w-28'
          popupMatchSelectWidth={false}
        >
          <Option value='draft'>Draft</Option>
          <Option value='published'>Published</Option>
          <Option value='archived'>Archived</Option>
        </Select>
      ),
      dataIndex: 'status',
      key: 'status',
      render: (status) => <StatusBadge status={status} />,
    },
    {
      title: 'Modules',
      dataIndex: 'moduleCount',
      key: 'moduleCount',
      render: (n) => <span className='text-text3'>{n ?? 0}</span>,
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space size='small'>
          <Button
            type='text'
            icon={<EyeOutlined />}
            onClick={() =>
              navigate(TENANT_ADMIN_ROUTES.COURSE_DETAIL.replace(':courseId', record._id))
            }
          />
          {record.status === 'draft' && (
            <Popconfirm
              title='Publish this course?'
              onConfirm={() => handleStatusChange(record._id, 'published')}
              okText='Publish'
            >
              <Button
                type='text'
                size='small'
                loading={updatingId === record._id}
                className='text-green-500'
              >
                Publish
              </Button>
            </Popconfirm>
          )}
          {record.status === 'published' && (
            <Popconfirm
              title='Archive this course?'
              onConfirm={() => handleStatusChange(record._id, 'archived')}
              okText='Archive'
            >
              <Button
                type='text'
                size='small'
                loading={updatingId === record._id}
                className='text-text3'
              >
                Archive
              </Button>
            </Popconfirm>
          )}
          <Popconfirm
            title='Delete this course?'
            description='Are you sure you want to delete this course? This action cannot be undone.'
            onConfirm={() => handleDeleteCourse(record._id)}
            okText='Delete'
            okButtonProps={{danger: true}}
          >
            <Button
              type='text'
              danger
              icon={<DeleteOutlined />}
              loading={updatingId === record._id}
            />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <>
      <DataTable
        columns={columns}
        dataSource={courses}
        loading={loading}
        total={total}
        page={page}
        pageSize={20}
        onPageChange={onPageChange}
        emptyText='No courses found.'
      />

      <Modal
        title='Publishing Options'
        open={publishModalVisible}
        onCancel={() => setPublishModalVisible(false)}
        onOk={() => form.submit()}
        confirmLoading={updatingId === publishCourseId}
        destroyOnClose
      >
        <Form
          form={form}
          layout='vertical'
          initialValues={{accessType: 'free_all', price: 0}}
          onFinish={handlePublishSubmit}
          onValuesChange={(changed) => {
            if (changed.accessType) setPublishAccessType(changed.accessType);
          }}
        >
          <Form.Item
            name='accessType'
            label='Access Type'
            rules={[{required: true, message: 'Please select access type'}]}
          >
            <Select>
              <Option value='free_all'>Free for All Users</Option>
              <Option value='paid_all'>Paid for All Users</Option>
              <Option value='paid_tenants'>Paid for Users of Selected Tenant(s)</Option>
            </Select>
          </Form.Item>

          {publishAccessType !== 'free_all' && (
            <Form.Item
              name='price'
              label='Course Price (INR)'
              rules={[{required: true, message: 'Please specify course price'}]}
            >
              <InputNumber min={0} className='w-full' />
            </Form.Item>
          )}

          {publishAccessType === 'paid_tenants' && (
            <Form.Item
              name='allowedTenants'
              label='Allowed Tenant(s)'
              rules={[{required: true, message: 'Please select at least one organization'}]}
            >
              <Select mode='multiple' placeholder='Select organizations'>
                {tenants.map((t) => (
                  <Option key={t._id} value={t._id}>
                    {t.name}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          )}

          <Form.Item
            name='freeAccessEmails'
            label='Free Access Emails (Optional)'
            help='Comma-separated emails for users who can bypass payment (e.g. user1@test.com, user2@test.com)'
          >
            <Input.TextArea placeholder='Enter emails separated by commas' />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}

export default CourseTable;
