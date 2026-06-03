import {useCallback, useEffect, useState} from 'react';
import {Card, message} from 'antd';

import api from '../../services/api';
import {API_PATHS} from '../../constants/api';
import PageHeader from '../shared/components/PageHeader';
import CourseTable from './components/CoursesPage/CourseTable';

/**
 * SuperAdmin CoursesPage
 *
 * Platform-wide course overview for the SuperAdmin.
 * Lists all courses across all organisations.
 */
function CoursesPage() {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState(undefined);

  const fetchCourses = useCallback(async (p = 1, status = statusFilter) => {
    setLoading(true);
    try {
      const params = {page: p, limit: 20};
      if (status) params.status = status;
      const res = await api.get(API_PATHS.COURSES.LIST, {params});
      const data = res.data ?? res;
      setCourses(data?.data?.courses ?? data?.courses ?? data ?? []);
      setTotal(data?.data?.total ?? data?.total ?? 0);
      setPage(p);
    } catch {
      message.error('Failed to load platform courses.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchCourses(1, statusFilter);
  }, [statusFilter, fetchCourses]);

  return (
    <div className='flex flex-col gap-6'>
      <PageHeader
        title='Platform Courses'
        subtitle='Overview of all courses across all organisations.'
      />

      <Card className='border-border bg-surface shadow-sm'>
        <CourseTable
          courses={courses}
          loading={loading}
          total={total}
          page={page}
          onPageChange={fetchCourses}
          onStatusFilter={setStatusFilter}
        />
      </Card>
    </div>
  );
}

export default CoursesPage;
