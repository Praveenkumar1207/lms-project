import {useCallback, useEffect, useState} from 'react';
import {Button, Card, Popconfirm, Space, message} from 'antd';
import {DeleteOutlined, UsergroupAddOutlined} from '@ant-design/icons';

import {
  adminDropEnrolment,
  listEnrolments,
} from '../../services/enrolmentService';
import {getCourses} from '../../services/courseService';
import {listTenantUsers} from '../../services/userService';
import PageHeader from '../shared/components/PageHeader';
import DataTable from '../shared/components/DataTable';
import StatusBadge from '../shared/components/StatusBadge';
import BulkEnrolModal from './components/EnrolmentsPage/BulkEnrolModal';

/**
 * TenantAdmin EnrolmentsPage
 *
 * Lists all enrolments in the tenant with bulk-enrol
 * and admin-drop capabilities.
 */
function EnrolmentsPage() {
  const [enrolments, setEnrolments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [bulkModalOpen, setBulkModalOpen] = useState(false);
  const [courses, setCourses] = useState([]);
  const [students, setStudents] = useState([]);

  const fetchEnrolments = useCallback(async (p = 1) => {
    setLoading(true);
    try {
      const res = await listEnrolments(p, 20);
      setEnrolments(res.data?.enrolments ?? res.data ?? []);
      setTotal(res.data?.total ?? 0);
      setPage(p);
    } catch {
      message.error('Failed to load enrolments.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchEnrolments(1);
  }, [fetchEnrolments]);

  // Fetch courses + students for bulk enrol modal
  const openBulkModal = async () => {
    try {
      const [coursesRes, studentsRes] = await Promise.all([
        getCourses({status: 'published', limit: 100}),
        listTenantUsers(1, 200, {role: 'student'}),
      ]);
      setCourses(
          coursesRes.data?.courses ?? coursesRes.data ?? [],
      );
      setStudents(
          studentsRes.data?.users ?? studentsRes.data ?? [],
      );
    } catch {
      message.error('Failed to load data for enrol modal.');
    }
    setBulkModalOpen(true);
  };

  const handleDrop = async (enrolmentId) => {
    try {
      await adminDropEnrolment(enrolmentId);
      message.success('Enrolment dropped.');
      fetchEnrolments(page);
    } catch {
      message.error('Failed to drop enrolment.');
    }
  };

  const columns = [
    {
      title: 'Student',
      key: 'student',
      render: (_, r) => (
        <span className='font-medium text-text1'>
          {r.studentId?.name ?? '—'}
        </span>
      ),
    },
    {
      title: 'Course',
      key: 'course',
      render: (_, r) => (
        <span className='text-text2'>
          {r.courseId?.title ?? '—'}
        </span>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status) => <StatusBadge status={status} />,
    },
    {
      title: 'Progress',
      dataIndex: 'progress',
      key: 'progress',
      render: (p) => (
        <span className='text-text3'>{p ?? 0}%</span>
      ),
    },
    {
      title: 'Enrolled',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (d) => (
        <span className='text-text3'>
          {new Date(d).toLocaleDateString()}
        </span>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Space size='small'>
          {record.status !== 'dropped' && (
            <Popconfirm
              title='Drop this enrolment?'
              description='The student will lose access.'
              onConfirm={() => handleDrop(record._id)}
              okText='Drop'
              okButtonProps={{danger: true}}
            >
              <Button
                type='text'
                danger
                size='small'
                icon={<DeleteOutlined />}
              >
                Drop
              </Button>
            </Popconfirm>
          )}
        </Space>
      ),
    },
  ];

  return (
    <div className='flex flex-col gap-6'>
      <PageHeader
        title='Enrolments'
        subtitle='Manage student enrolments across all courses.'
        action={
          <Button
            type='primary'
            icon={<UsergroupAddOutlined />}
            onClick={openBulkModal}
          >
            Bulk Enrol
          </Button>
        }
      />

      <Card className='border-border bg-surface shadow-sm'>
        <DataTable
          columns={columns}
          dataSource={enrolments}
          loading={loading}
          total={total}
          page={page}
          pageSize={20}
          onPageChange={fetchEnrolments}
          emptyText='No enrolments found.'
        />
      </Card>

      <BulkEnrolModal
        open={bulkModalOpen}
        onClose={() => setBulkModalOpen(false)}
        onSuccess={() => {
          setBulkModalOpen(false);
          fetchEnrolments(page);
        }}
        courses={courses}
        students={students}
      />
    </div>
  );
}

export default EnrolmentsPage;
