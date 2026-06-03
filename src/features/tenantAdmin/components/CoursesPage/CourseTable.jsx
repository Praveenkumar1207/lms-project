import {Button, Popconfirm, Select, Space, message} from 'antd';
import {useState} from 'react';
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

  const handleStatusChange = async (courseId, newStatus) => {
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
  );
}

export default CourseTable;
