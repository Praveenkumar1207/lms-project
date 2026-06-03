import {Button, Select, Space, Tag} from 'antd';
import {EyeOutlined} from '@ant-design/icons';
import {useNavigate} from 'react-router-dom';

import DataTable from '../../../shared/components/DataTable';
import StatusBadge from '../../../shared/components/StatusBadge';
import {SUPERADMIN_ROUTES} from '../../../../constants/routes';

const {Option} = Select;

/**
 * SuperAdmin CourseTable (Platform-wide)
 *
 * @param {Array}    courses
 * @param {boolean}  loading
 * @param {number}   total
 * @param {number}   page
 * @param {Function} onPageChange
 * @param {Function} onStatusFilter
 */
function CourseTable({courses, loading, total, page, onPageChange, onStatusFilter}) {
  const navigate = useNavigate();

  const columns = [
    {
      title: 'Title',
      dataIndex: 'title',
      key: 'title',
      render: (text) => <span className='font-medium text-text1'>{text}</span>,
    },
    {
      title: 'Organisation',
      dataIndex: ['tenantId', 'name'],
      key: 'tenant',
      render: (_, r) => (
        <span className='text-sm text-text2'>{r.tenantId?.name ?? r.tenantName ?? '—'}</span>
      ),
    },
    {
      title: 'Teacher',
      key: 'teacher',
      render: (_, r) => (
        <span className='text-text2'>{r.teacherId?.name ?? r.teacherName ?? '—'}</span>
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
              navigate(SUPERADMIN_ROUTES.COURSE_DETAIL.replace(':courseId', record._id))
            }
          />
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
      emptyText='No courses found on the platform.'
    />
  );
}

export default CourseTable;
