import React, {useEffect, useState} from 'react';
import {useSelector} from 'react-redux';
import {Button, Spin, Card} from 'antd';
import {useNavigate} from 'react-router-dom';
import {
  PlusOutlined,
  BookOutlined,
  SyncOutlined,
} from '@ant-design/icons';
import {getStats} from '../../services/statsService';
import StatsOverview from './components/dashboard/StatsOverview';
import CoursePerformanceTable from './components/dashboard/CoursePerformanceTable';
import {TEACHER_ROUTES} from '../../constants/routes';

function DashboardPage() {
  const navigate = useNavigate();
  const {user} = useSelector((state) => state.auth);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchDashboardStats = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getStats();
      setStats(data?.data ?? data);
    } catch (err) {
      console.error(err);
      setError(err?.message ?? 'Failed to load dashboard metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    const loadData = async () => {
      try {
        const data = await getStats();
        if (active) {
          setStats(data?.data ?? data);
          setLoading(false);
        }
      } catch (err) {
        console.error(err);
        if (active) {
          setError(err?.message ?? 'Failed to load dashboard metrics.');
          setLoading(false);
        }
      }
    };
    loadData();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex h-[60vh] w-full items-center justify-center bg-surface2">
        <Spin size="large" tip="Loading stats..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-[60vh] w-full flex-col items-center justify-center bg-surface2 text-center p-4">
        <h3 className="text-lg font-semibold text-danger">Error Loading Dashboard</h3>
        <p className="mt-2 text-text3 max-w-md">{error}</p>
        <Button
          type="primary"
          icon={<SyncOutlined />}
          className="mt-4 rounded-md"
          onClick={fetchDashboardStats}
        >
          Retry
        </Button>
      </div>
    );
  }

  const courseStats = stats?.courseStats || [];

  return (
    <div className="flex flex-col gap-6 w-full">
      {
        // Page Header
      }
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-text1">
            Welcome back, {user?.name || 'Teacher'} 👋
          </h1>
          <p className="text-sm text-text3">
            Here is what is happening across your courses today.
          </p>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          className="rounded-md self-start sm:self-auto h-10 px-4"
          onClick={() => navigate(TEACHER_ROUTES.COURSE_NEW)}
        >
          Create New Course
        </Button>
      </div>

      {
        // Stats Summary Cards
      }
      <StatsOverview stats={stats} />

      {
        // Course Performance Table
      }
      <Card
        className="border-border bg-surface rounded-lg mt-2"
        title={
          <span className="flex items-center gap-2 text-text1 font-semibold">
            <BookOutlined className="text-primary" />
            Course Performance Summary
          </span>
        }
      >
        {courseStats.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <BookOutlined className="text-5xl text-text3 mb-3" />
            <h3 className="text-lg font-semibold text-text1">No courses found</h3>
            <p className="text-sm text-text3 max-w-sm mt-1">
              You haven't created any learning courses yet. Click the button
              below to publish your first educational content.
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
          <CoursePerformanceTable courseStats={courseStats} />
        )}
      </Card>
    </div>
  );
}

export default DashboardPage;
