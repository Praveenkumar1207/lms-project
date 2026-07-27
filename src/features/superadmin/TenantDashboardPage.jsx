import {useEffect, useState} from 'react';
import {Alert, Progress, Spin} from 'antd';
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

function StatCard({title, value, icon, description}) {
  return (
    <div
      className={
        'flex flex-col justify-between rounded-xl border border-border ' +
        'bg-surface p-5 shadow-sm transition-shadow hover:shadow-md'
      }
    >
      <div className='flex items-start justify-between'>
        <div className='text-sm font-medium text-text2'>{title}</div>
        <div
          className={
            'rounded-lg border border-border2 bg-surface2 p-2 text-xl ' +
            'text-primary'
          }
        >
          {icon}
        </div>
      </div>
      <div className='mt-4'>
        <div className='text-3xl font-bold text-text1'>{value}</div>
        {description && (
          <div className='mt-1 text-xs text-text3'>{description}</div>
        )}
      </div>
    </div>
  );
}

function TenantDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await getTenantStats();
        setStats(response?.data ?? response);
      } catch (err) {
        console.error(err);
        setError('Failed to load dashboard metrics.');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className='flex h-96 w-full items-center justify-center'>
        <Spin size='large' />
      </div>
    );
  }

  if (error) {
    return <Alert type='error' title={error} showIcon />;
  }

  if (!stats) return null;

  // Format chart data
  const chartData =
    stats.enrolmentTrend?.map((item) => ({
      date: item._id,
      enrolments: item.count,
    })) || [];

  return (
    <div className='flex flex-col gap-6'>
      <div className='mb-2'>
        <h1 className='text-2xl font-bold text-text1'>Tenant Dashboard</h1>
        <p className='text-sm text-text3'>
          Overview of your organisation's learning metrics.
        </p>
      </div>

      {
        // Top Stats Grid
      }
      <div className='grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4'>
        <StatCard
          title='Total Students'
          value={stats.totalStudents}
          icon={<TeamOutlined />}
        />
        <StatCard
          title='Total Teachers'
          value={stats.totalTeachers}
          icon={<UserOutlined />}
        />
        <StatCard
          title='Active Courses'
          value={stats.totalCourses}
          icon={<BookOutlined />}
        />
        <StatCard
          title='Total Enrolments'
          value={stats.totalEnrolments}
          icon={<TrophyOutlined />}
        />
      </div>

      <div className='grid grid-cols-1 gap-6 lg:grid-cols-3'>
        {
          // Left Column - Chart
        }
        <div
          className={
            'rounded-xl border border-border bg-surface p-6 shadow-sm ' +
            'lg:col-span-2'
          }
        >
          <div className='mb-6 flex items-center gap-2'>
            <LineChartOutlined className='text-xl text-primary' />
            <h2 className='text-lg font-semibold text-text1'>
              Enrolment Trend (30 Days)
            </h2>
          </div>

          {chartData.length > 0 ? (
            <div className='h-72 w-full'>
              <ResponsiveContainer width='100%' height='100%'>
                <LineChart
                  data={chartData}
                  margin={{top: 5, right: 20, bottom: 5, left: 0}}
                >
                  <CartesianGrid
                    strokeDasharray='3 3'
                    stroke='var(--color-border)'
                    vertical={false}
                  />
                  <XAxis
                    dataKey='date'
                    stroke='var(--color-text3)'
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke='var(--color-text3)'
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'var(--color-surface)',
                      borderColor: 'var(--color-border)',
                      borderRadius: '8px',
                      color: 'var(--color-text1)',
                    }}
                  />
                  <Line
                    type='monotone'
                    dataKey='enrolments'
                    stroke='var(--color-primary)'
                    strokeWidth={3}
                    dot={{fill: 'var(--color-primary)', strokeWidth: 2}}
                    activeDot={{r: 6}}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div
              className={
                'flex h-72 items-center justify-center rounded-lg border ' +
                'border-dashed border-border bg-surface2 text-text3'
              }
            >
              No enrolment data in the last 30 days
            </div>
          )}
        </div>

        {
          // Right Column - Secondary Metrics
        }
        <div className='flex flex-col gap-6'>
          <div
            className={
              'flex flex-1 flex-col rounded-xl border border-border ' +
              'bg-surface p-6 shadow-sm'
            }
          >
            <h2 className='mb-4 text-lg font-semibold text-text1'>
              Completion Rate
            </h2>
            <div className='flex h-full flex-col items-center justify-center pb-6'>
              <Progress
                type='dashboard'
                percent={stats.completionRate}
                strokeColor='var(--color-success)'
                size={180}
              />
              <p className='mt-4 text-center text-sm text-text3'>
                Percentage of enrolments marked as completed.
              </p>
            </div>
          </div>

          <div
            className={
              'flex flex-row items-center justify-between rounded-xl border ' +
              'border-border bg-surface p-6 shadow-sm'
            }
          >
            <div>
              <h2 className='text-base font-semibold text-text1'>
                Inactive Learners
              </h2>
              <p className='mt-1 text-xs text-text3'>No activity in 14 days</p>
            </div>
            <div
              className={
                'flex h-12 w-12 items-center justify-center rounded-full ' +
                'bg-error/10 text-error'
              }
            >
              <UserDeleteOutlined className='text-xl' />
            </div>
            <div className='ml-4 text-2xl font-bold text-text1'>
              {stats.inactiveLearnersCount}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default TenantDashboardPage;
