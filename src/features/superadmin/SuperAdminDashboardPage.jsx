/* eslint-disable no-undef */
import {useEffect, useState} from 'react';
import {useSelector} from 'react-redux';
import {Col, Row, Card, Descriptions, Spin, message} from 'antd';
import {
  BankOutlined,
  CheckCircleOutlined,
  StopOutlined,
  TeamOutlined,
  DollarOutlined,
  BookOutlined,
  DatabaseOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';

import {getSuperAdminStats, getSystemHealth} from '../../services/statsService';
import {listTenants} from '../../services/superAdminService';
import StatCard from '../shared/components/StatCard';
import PageHeader from '../shared/components/PageHeader';
import TenantList from './components/TenantsPage/TenantList';
import TenantRequestsList from './components/TenantsPage/TenantRequestsList';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

/**
 * SuperAdminDashboardPage
 *
 * Real dashboard with live stat cards, system health monitors, and tenant listing.
 */
function SuperAdminDashboardPage() {
  const {user} = useSelector((state) => state.auth);

  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [health, setHealth] = useState(null);
  const [healthLoading, setHealthLoading] = useState(true);
  const [tenants, setTenants] = useState([]);
  const [tenantsLoading, setTenantsLoading] = useState(true);
  const [tenantsTotal, setTenantsTotal] = useState(0);
  const [page, setPage] = useState(1);

  const chartData =
    stats?.enrolmentTrend?.map((item) => ({
      date: item._id,
      enrolments: item.count,
    })) || [];

  // ── Fetch platform stats ──
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await getSuperAdminStats();
        setStats(res.data ?? res);
      } catch {
        message.error('Failed to load platform statistics.');
      } finally {
        setStatsLoading(false);
      }
    };
    fetchStats();
  }, []);

  // ── Fetch system health ──
  useEffect(() => {
    const fetchHealth = async () => {
      try {
        const res = await getSystemHealth();
        setHealth(res.data ?? res);
      } catch {
        // Fail silently
      } finally {
        setHealthLoading(false);
      }
    };
    fetchHealth();
  }, []);

  // ── Fetch tenants list ──
  useEffect(() => {
    const fetchTenants = async () => {
      setTenantsLoading(true);
      try {
        const res = await listTenants(page, 10);
        const data = res.data ?? res;
        setTenants(data.tenants ?? data ?? []);
        setTenantsTotal(data.total ?? 0);
      } catch {
        message.error('Failed to load organisations.');
      } finally {
        setTenantsLoading(false);
      }
    };
    fetchTenants();
  }, [page]);

  // Callback to refresh tenants after create/update/delete
  const refreshTenants = () => setPage((p) => (p === 1 ? 0.1 : 1));

  return (
    <div className='flex flex-col gap-6'>
      <PageHeader
        title='Super Admin Dashboard'
        subtitle={`Welcome back, ${user?.name ?? 'Admin'}. Platform-wide overview.`}
      />

      {/* ── Primary Stat Cards ── */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} xl={6}>
          <StatCard
            icon={<BankOutlined />}
            label='Total Organisations'
            value={stats?.totalTenants ?? '—'}
            loading={statsLoading}
            color='text-primary'
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <StatCard
            icon={<TeamOutlined />}
            label='Total Users'
            value={stats?.totalUsers ?? '—'}
            loading={statsLoading}
            color='text-blue-400'
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <StatCard
            icon={<BookOutlined />}
            label='Total Courses'
            value={stats?.totalCourses ?? '—'}
            loading={statsLoading}
            color='text-purple-500'
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <StatCard
            icon={<DollarOutlined />}
            label='Total Revenue'
            value={stats?.totalRevenue !== undefined ? `₹${stats.totalRevenue}` : '—'}
            loading={statsLoading}
            color='text-green-500'
          />
        </Col>
      </Row>

      {/* ── System Status & Organisation Health ── */}
      <Row gutter={[16, 16]}>
        <Col xs={24} lg={16}>
          <Card
            title={
              <span className="font-semibold text-text1">
                // eslint-disable-next-line no-undef
                <LineChartOutlined className="mr-2 text-primary" /> Platform Enrolment Trend (30 Days)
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

        <Col xs={24} lg={8}>
          <Card
            title={
              <span className='font-semibold text-text1'>
                <DatabaseOutlined className='mr-2' /> System Health
              </span>
            }
            className='border-border bg-surface shadow-sm h-full'
          >
            {healthLoading ? (
              <div className='flex justify-center py-4'><Spin size='small' /></div>
            ) : (
              <Descriptions column={1} size='small' colon={false}>
                <Descriptions.Item label='Database Status'>
                  <span className={`font-semibold capitalize
                    ${health?.database?.status === 'healthy' ? 'text-green-500' : 'text-red-500'}`}>
                    {health?.database?.status ?? 'Unknown'}
                  </span>
                </Descriptions.Item>
                <Descriptions.Item label='Server Uptime'>
                  <span className='font-medium text-text2 flex items-center gap-1.5'>
                    <ClockCircleOutlined /> {health?.server?.uptime ?? '—'}
                  </span>
                </Descriptions.Item>
                <Descriptions.Item label='Total Database Users'>
                  <span className='font-medium text-text2'>{health?.database?.users ?? '—'}</span>
                </Descriptions.Item>
              </Descriptions>
            )}
          </Card>
        </Col>
      </Row>

      {/* ── Pending Requests List ── */}
      <TenantRequestsList onRefreshTenants={refreshTenants} />

      {/* ── Tenant List ── */}
      <TenantList
        tenants={tenants}
        loading={tenantsLoading}
        total={tenantsTotal}
        page={page}
        onPageChange={setPage}
        onRefresh={refreshTenants}
      />
    </div>
  );
}

export default SuperAdminDashboardPage;
