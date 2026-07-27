import React, {useEffect, useState, useCallback} from 'react';
import {Col, Row, Input, Select, Spin, Empty, Pagination, message} from 'antd';
import {SearchOutlined, BookOutlined} from '@ant-design/icons';

import {getCourses, getCategories} from '../../services/courseService';
import {getMyEnrolments} from '../../services/enrolmentService';

import PageHeader from '../../components/common/PageHeader';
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
    // eslint-disable-next-line no-unused-vars
    } catch (error) {
      message.error('Successfully enrolled, but failed to refresh the enrolments list.');
    }
  };

  const getCourseEnrolment = (courseId) => {
    return enrolments.find((e) => e.courseId?._id === courseId && e.status !== 'dropped');
  };

  return (
    <div className="flex flex-col gap-6">
      <style>{`
        .custom-search-container {
          background-color: #1a1a1f;
          border: 1px solid #27272a;
          border-radius: 0.75rem;
          padding: 0.25rem;
        }
        .custom-search-input.ant-input-affix-wrapper {
          background-color: transparent !important;
          border: none !important;
          box-shadow: none !important;
        }
        .custom-search-input input {
          background-color: transparent !important;
          color: white !important;
        }
        .custom-dark-select .ant-select-selector {
          background-color: transparent !important;
          border: none !important;
          box-shadow: none !important;
          color: white !important;
        }
        .custom-dark-select .ant-select-selection-placeholder {
          color: #a1a1aa !important;
        }
        .custom-dark-select .ant-select-arrow,
        .custom-dark-select .ant-select-clear {
          color: #a1a1aa !important;
        }
      `}</style>
      <PageHeader
        title="Course Catalogue"
        subtitle="Explore and enrol in public or tenant-restricted courses."
      />

      {/* Filters Bar */}
      <div className="custom-search-container flex flex-col md:flex-row items-center gap-1 w-full max-w-3xl">
        <Input
          placeholder="Search courses..."
          size="large"
          prefix={<SearchOutlined className="text-text3 mr-1" />}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="flex-1 custom-search-input text-text1"
          allowClear
        />
        <div className="hidden md:block w-px h-6 bg-white/10 mx-1"></div>
        <Select
          size="large"
          placeholder="All Categories"
          value={categoryFilter || undefined}
          onChange={(val) => {
            setCategoryFilter(val);
            setPage(1);
          }}
          className="w-full md:w-48 custom-dark-select"
          allowClear
        >
          {categories.map((c) => (
            <Select.Option key={c._id} value={c._id}>
              {c.name}
            </Select.Option>
          ))}
        </Select>
        <div className="hidden md:block w-px h-6 bg-white/10 mx-1"></div>
        <Select
          size="large"
          placeholder="All Levels"
          value={difficultyFilter || undefined}
          onChange={(val) => {
            setDifficultyFilter(val);
            setPage(1);
          }}
          className="w-full md:w-40 custom-dark-select"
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
