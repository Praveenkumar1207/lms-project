import React, {useEffect, useState} from 'react';
import {useSelector} from 'react-redux';
import {Button, Spin, Pagination} from 'antd';
import {useNavigate} from 'react-router-dom';
import {
  PlusOutlined,
  BookOutlined,
  SyncOutlined,
} from '@ant-design/icons';
import {getCourses, getCategories} from '../../services/courseService';
import CourseCard from './components/courses/CourseCard';
import CoursesFilterBar from './components/courses/CoursesFilterBar';
import {TEACHER_ROUTES} from '../../constants/routes';

function CoursesPage() {
  const navigate = useNavigate();
  const {user} = useSelector((state) => state.auth);
  const [courses, setCourses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [categoryId, setCategoryId] = useState(undefined);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [debouncedSearch, setDebouncedSearch] = useState('');

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(handler);
  }, [search]);

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const response = await getCategories();
        setCategories(response?.data ?? response ?? []);
      } catch (err) {
        console.error('Failed to load categories', err);
      }
    };
    loadCategories();
  }, []);

  // Load Courses when filters/page change
  useEffect(() => {
    let active = true;
    const loadCourses = async () => {
      if (!user?.id && !user?._id) return;
      setLoading(true);
      setError('');
      try {
        const params = {
          teacherId: user?.id || user?._id,
          page,
          limit: 8,
        };

        if (debouncedSearch) params.search = debouncedSearch;
        if (status !== 'all') params.status = status;
        if (categoryId) params.categoryId = categoryId;

        const response = await getCourses(params);
        const data = response?.data ?? response;
        if (active) {
          setCourses(data?.courses ?? []);
          setTotal(data?.total ?? 0);
          setTotalPages(data?.totalPages ?? 1);
          setLoading(false);
        }
      } catch (err) {
        console.error(err);
        if (active) {
          setError(err?.message ?? 'Failed to load courses.');
          setLoading(false);
        }
      }
    };
    loadCourses();
    return () => {
      active = false;
    };
  }, [debouncedSearch, status, categoryId, page, user]);

  const handleStatusChange = (e) => {
    setStatus(e.target.value);
    setPage(1);
  };

  const handleCategoryChange = (val) => {
    setCategoryId(val);
    setPage(1);
  };

  const handlePageChange = (p) => {
    setPage(p);
  };

  const emptyContainerClass = 'flex flex-col items-center justify-center ' +
    'py-16 text-center bg-surface border border-border rounded-lg';

  return (
    <div className="flex flex-col gap-6 w-full">
      {
        // Page Header
      }
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text1">My Courses</h1>
          <p className="text-sm text-text3">
            Create, builder, and publish educational modules.
          </p>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          className="rounded-md self-start sm:self-auto h-10 px-4"
          onClick={() => navigate(TEACHER_ROUTES.COURSE_NEW)}
        >
          Create Course
        </Button>
      </div>

      {
        // Filters Bar
      }
      <CoursesFilterBar
        search={search}
        setSearch={setSearch}
        categoryId={categoryId}
        handleCategoryChange={handleCategoryChange}
        categories={categories}
        status={status}
        handleStatusChange={handleStatusChange}
      />

      {
        // Courses List / Results
      }
      {loading ? (
        <div className="flex h-[40vh] w-full items-center justify-center bg-surface2">
          <Spin size="large" tip="Loading courses..." />
        </div>
      ) : error ? (
        <div className="flex h-[40vh] w-full flex-col items-center justify-center bg-surface2 text-center p-4">
          <h3 className="text-lg font-semibold text-danger">Error Loading Courses</h3>
          <p className="mt-2 text-text3 max-w-md">{error}</p>
          <Button
            type="primary"
            icon={<SyncOutlined />}
            className="mt-4 rounded-md"
            onClick={() => window.location.reload()}
          >
            Retry
          </Button>
        </div>
      ) : courses.length === 0 ? (
        <div className={emptyContainerClass}>
          <BookOutlined className="text-5xl text-text3 mb-3" />
          <h3 className="text-lg font-semibold text-text1">No courses match filters</h3>
          <p className="text-sm text-text3 max-w-sm mt-1">
            Try adjusting your filters, clearing your search, or create a brand new course now.
          </p>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            className="mt-4 rounded-md h-10"
            onClick={() => navigate(TEACHER_ROUTES.COURSE_NEW)}
          >
            Create Course
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {courses.map((course) => (
              <CourseCard key={course._id} course={course} />
            ))}
          </div>

          {
            // Pagination
          }
          {totalPages > 1 && (
            <div className="flex justify-center mt-6">
              <Pagination
                current={page}
                total={total}
                pageSize={8}
                onChange={handlePageChange}
                showSizeChanger={false}
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default CoursesPage;
