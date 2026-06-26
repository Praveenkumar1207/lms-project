import {useEffect, useState} from 'react';
import {useSelector} from 'react-redux';
import {Col, Row, Card, Progress, Spin, message} from 'antd';
import {
  BookOutlined,
  LineChartOutlined,
  TeamOutlined,
  TrophyOutlined,
  UserDeleteOutlined,
  UserOutlined,
} from '@ant-design/icons';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

import {getTenantStats} from '../../services/statsService';
import StatCard from '../../components/common/StatCard';
import PageHeader from '../../components/common/PageHeader';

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

  if (loading) {
    return (
      <div className="flex h-96 w-full items-center justify-center">
        <Spin size="large" />
      </div>
    );
  }

  if (!stats) return null;

  const chartData =
    stats.enrolmentTrend?.map((item) => ({
      date: item._id,
      enrolments: item.count,
    })) || [];

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Organization Admin Dashboard"
        subtitle={`Welcome back, ${user?.name ?? 'Admin'}. Manage your organisation's learning operations.`}
      />

      {
        // Top Stats Grid
      }
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} xl={6}>
          <StatCard
            icon={<TeamOutlined />}
            label="Total Students"
            value={stats.totalStudents ?? '—'}
            loading={loading}
            color="text-primary"
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <StatCard
            icon={<UserOutlined />}
            label="Total Teachers"
            value={stats.totalTeachers ?? '—'}
            loading={loading}
            color="text-cyan-400"
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <StatCard
            icon={<BookOutlined />}
            label="Active Courses"
            value={stats.totalCourses ?? '—'}
            loading={loading}
            color="text-purple-400"
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <StatCard
            icon={<TrophyOutlined />}
            label="Total Enrolments"
            value={stats.totalEnrolments ?? '—'}
            loading={loading}
            color="text-blue-400"
          />
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        {
          // Enrolment Chart
        }
        <Col xs={24} lg={16}>
          <Card
            title={
              <span className="font-semibold text-text1">
                <LineChartOutlined className="mr-2 text-primary" /> Enrolment Trend (30 Days)
              </span>
            }
            className="border-border bg-surface shadow-sm h-full"
          >
            {chartData.length > 0 ? (
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={chartData}
                    margin={{top: 5, right: 20, bottom: 5, left: 0}}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#27272a"
                      vertical={false}
                    />
                    <XAxis
                      dataKey="date"
                      stroke="#a1a1aa"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="#a1a1aa"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#18181b',
                        borderColor: '#27272a',
                        borderRadius: '8px',
                        color: '#fafafa',
                      }}
                    />
                    <Line
                      type="monotone"
                      dataKey="enrolments"
                      stroke="#0cdeed"
                      strokeWidth={3}
                      dot={{fill: '#0cdeed', strokeWidth: 2}}
                      activeDot={{r: 6}}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="flex h-72 items-center justify-center
              rounded-lg border border-dashed border-border bg-surface2 text-text3">
                No enrolment data in the last 30 days
              </div>
            )}
          </Card>
        </Col>

        {
          // Completion & Activity
        }
        <Col xs={24} lg={8}>
          <div className="flex flex-col gap-6 h-full">
            <Card
              title={<span className="font-semibold text-text1">Completion Rate</span>}
              className="border-border bg-surface shadow-sm flex-1"
            >
              <div className="flex flex-col items-center justify-center py-4">
                <Progress
                  type="dashboard"
                  percent={stats.completionRate || 0}
                  strokeColor="#10b981"
                  size={140}
                />
                <p className="mt-4 text-center text-xs text-text3 m-0">
                  Percentage of enrolments marked as completed.
                </p>
              </div>
            </Card>

            <Card className="border-border bg-surface shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-text1 m-0">
                    Inactive Learners
                  </h3>
                  <p className="text-[11px] text-text3 m-0 mt-0.5">No activity in 14 days</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-500/10 text-red-500">
                    <UserDeleteOutlined className="text-lg" />
                  </div>
                  <div className="text-xl font-bold text-text1">
                    {stats.inactiveLearnersCount ?? 0}
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </Col>
      </Row>
    </div>
  );
}

export default TenantAdminDashboardPage;
