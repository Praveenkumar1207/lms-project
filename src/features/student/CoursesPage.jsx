import React, {useEffect, useState, useCallback} from 'react';
import {Col, Row, Input, Select, Spin, Empty, Pagination, message} from 'antd';
import {SearchOutlined, BookOutlined} from '@ant-design/icons';

import {getCourses, getCategories} from '../../services/courseService';
import {getMyEnrolments} from '../../services/enrolmentService';

import PageHeader from '../shared/components/PageHeader';
import CatalogCourseCard from './components/CatalogCourseCard';

function CoursesPage() {
  const [courses, setCourses] = useState([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [totalCourses, setTotalCourses] = useState(0);

  const [categories, setCategories] = useState([]);
  const [enrolments, setEnrolments] = useState([]);

  // Filter states
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('');
  const [page, setPage] = useState(1);
  const limit = 8; // 8 items per page

  // Fetch initial helper data (categories & student enrolments)
  useEffect(() => {
    const fetchHelpers = async () => {
      try {
        const [catRes, enrolRes] = await Promise.all([
          getCategories(),
          getMyEnrolments(),
        ]);
        setCategories(catRes.data ?? catRes ?? []);
        setEnrolments(enrolRes.data ?? enrolRes ?? []);
      } catch {
        // Silent error
      }
    };
    fetchHelpers();
  }, []);

  // Fetch courses with filters
  const fetchCourses = useCallback(async () => {
    setCoursesLoading(true);
    try {
      const params = {
        status: 'published', // only published courses for student catalogue
        page,
        limit,
      };
      if (search) params.search = search;
      if (categoryFilter) params.categoryId = categoryFilter;
      if (difficultyFilter) params.difficulty = difficultyFilter;

      const res = await getCourses(params);
      const data = res.data ?? res;
      setCourses(data.courses ?? data ?? []);
      setTotalCourses(data.total ?? 0);
    } catch {
      message.error('Failed to load courses catalogue.');
    } finally {
      setCoursesLoading(false);
    }
  }, [search, categoryFilter, difficultyFilter, page]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchCourses();
  }, [fetchCourses]);

  // Refresh student enrolments after enrolling
  const handleEnrolSuccess = async () => {
    try {
      const enrolRes = await getMyEnrolments();
      setEnrolments(enrolRes.data ?? enrolRes ?? []);
    } catch {
      // Silent error
    }
  };

  const getCourseEnrolment = (courseId) => {
    return enrolments.find((e) => e.courseId?._id === courseId && e.status !== 'dropped');
  };

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Course Catalogue"
        subtitle="Explore and enrol in public or tenant-restricted courses."
      />

      {
        // Filters Bar
      }
      <div className="flex flex-wrap items-center gap-4 bg-surface p-4 rounded-xl border border-border shadow-sm">
        <Input
          placeholder="Search courses..."
          prefix={<SearchOutlined className="text-text3" />}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="max-w-xs"
          allowClear
        />

        <Select
          placeholder="All Categories"
          value={categoryFilter}
          onChange={(val) => {
            setCategoryFilter(val);
            setPage(1);
          }}
          className="w-48"
          allowClear
        >
          {categories.map((c) => (
            <Select.Option key={c._id} value={c._id}>
              {c.name}
            </Select.Option>
          ))}
        </Select>

        <Select
          placeholder="All Levels"
          value={difficultyFilter}
          onChange={(val) => {
            setDifficultyFilter(val);
            setPage(1);
          }}
          className="w-40"
          allowClear
        >
          <Select.Option value="beginner">Beginner</Select.Option>
          <Select.Option value="intermediate">Intermediate</Select.Option>
          <Select.Option value="advanced">Advanced</Select.Option>
        </Select>
      </div>

      {
        // Catalogue Courses Grid
      }
      {coursesLoading ? (
        <div className="flex justify-center items-center py-32">
          <Spin size="large" />
        </div>
      ) : courses.length === 0 ? (
        <div className="bg-surface py-20 border border-border rounded-xl flex items-center justify-center">
          <Empty
            description="No courses matching your search criteria."
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          />
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          <Row gutter={[16, 16]}>
            {courses.map((course) => (
              <Col xs={24} sm={12} md={8} xl={6} key={course._id}>
                <CatalogCourseCard
                  course={course}
                  enrolment={getCourseEnrolment(course._id)}
                  onEnrolSuccess={handleEnrolSuccess}
                />
              </Col>
            ))}
          </Row>

          {
            // Pagination
          }
          {totalCourses > limit && (
            <div className="flex justify-end mt-4">
              <Pagination
                current={page}
                pageSize={limit}
                total={totalCourses}
                onChange={setPage}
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
