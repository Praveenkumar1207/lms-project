import {useCallback, useEffect, useState} from 'react';
import {Card, message} from 'antd';

import api from '../../services/api';
import {API_PATHS} from '../../constants/api';
import PageHeader from '../shared/components/PageHeader';
import CourseTable from './components/CoursesPage/CourseTable';

/**
 * TenantAdmin CoursesPage
 *
 * Read-only (for the admin) course overview: list with status filter,
 * publish/archive actions.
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
      setCourses(res.data?.courses ?? res.data ?? []);
      setTotal(res.data?.total ?? 0);
      setPage(p);
    } catch {
      message.error('Failed to load courses.');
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
        title='Courses'
        subtitle='Review and manage all courses in your organisation.'
      />

      <Card className='border-border bg-surface shadow-sm'>
        <CourseTable
          courses={courses}
          loading={loading}
          total={total}
          page={page}
          onPageChange={(p) => fetchCourses(p)}
          onStatusFilter={setStatusFilter}
          onRefresh={() => fetchCourses(page)}
        />
      </Card>
    </div>
  );
}

export default CoursesPage;
