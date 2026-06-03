import {useEffect, useState} from 'react';
import {useSelector} from 'react-redux';
import {Col, Row, message} from 'antd';
import {
  BookOutlined,
  CheckCircleOutlined,
  SolutionOutlined,
  TeamOutlined,
  UserOutlined,
} from '@ant-design/icons';

import {getTenantStats} from '../../services/statsService';
import StatCard from '../shared/components/StatCard';
import PageHeader from '../shared/components/PageHeader';

/**
 * TenantAdminDashboardPage
 *
 * Real dashboard with live stat cards fetched from /api/v1/tenant/stats.
 */
function TenantAdminDashboardPage() {
  const {user} = useSelector((state) => state.auth);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await getTenantStats();
        setStats(res.data ?? res);
      } catch {
        message.error('Failed to load dashboard statistics.');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  return (
    <div className='flex flex-col gap-6'>
      <PageHeader
        title='Tenant Admin Dashboard'
        subtitle={`Welcome back, ${user?.name ?? 'Admin'}. Manage your organisation's learning operations.`}
      />

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} xl={8}>
          <StatCard
            icon={<TeamOutlined />}
            label='Total Users'
            value={stats?.totalUsers ?? '—'}
            loading={loading}
            color='text-primary'
          />
        </Col>
        <Col xs={24} sm={12} xl={8}>
          <StatCard
            icon={<UserOutlined />}
            label='Teachers'
            value={stats?.totalTeachers ?? '—'}
            loading={loading}
            color='text-cyan-400'
          />
        </Col>
        <Col xs={24} sm={12} xl={8}>
          <StatCard
            icon={<BookOutlined />}
            label='Students'
            value={stats?.totalStudents ?? '—'}
            loading={loading}
            color='text-purple-400'
          />
        </Col>
        <Col xs={24} sm={12} xl={8}>
          <StatCard
            icon={<BookOutlined />}
            label='Published Courses'
            value={stats?.publishedCourses ?? stats?.totalCourses ?? '—'}
            loading={loading}
            color='text-blue-400'
          />
        </Col>
        <Col xs={24} sm={12} xl={8}>
          <StatCard
            icon={<SolutionOutlined />}
            label='Active Enrolments'
            value={stats?.activeEnrolments ?? stats?.totalEnrolments ?? '—'}
            loading={loading}
            color='text-orange-400'
          />
        </Col>
        <Col xs={24} sm={12} xl={8}>
          <StatCard
            icon={<CheckCircleOutlined />}
            label='Completion Rate'
            value={
              stats?.completionRate !== undefined ?
                `${stats.completionRate}%` :
                '—'
            }
            loading={loading}
            color='text-green-500'
          />
        </Col>
      </Row>
    </div>
  );
}

export default TenantAdminDashboardPage;
