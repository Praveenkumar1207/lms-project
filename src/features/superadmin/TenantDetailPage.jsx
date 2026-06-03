import {useEffect, useState} from 'react';
import {useNavigate, useParams} from 'react-router-dom';
import {Button, Card, Col, Descriptions, Row, Tag, message} from 'antd';
import {ArrowLeftOutlined, CheckCircleOutlined, StopOutlined} from '@ant-design/icons';

import {updateTenantStatus} from '../../services/superAdminService';
import api from '../../services/api';
import {API_PATHS} from '../../constants/api';
import PageHeader from '../shared/components/PageHeader';
import StatusBadge from '../shared/components/StatusBadge';
import StatCard from '../shared/components/StatCard';
import {SUPERADMIN_ROUTES} from '../../constants/routes';
import {TeamOutlined, BookOutlined, SolutionOutlined} from '@ant-design/icons';

/**
 * SuperAdmin TenantDetailPage
 *
 * Detailed view of a single tenant including stats and status management.
 */
function TenantDetailPage() {
  const {tenantId} = useParams();
  const navigate = useNavigate();
  const [tenant, setTenant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);

  useEffect(() => {
    const fetchTenant = async () => {
      try {
        const url = API_PATHS.SUPERADMIN.TENANT_DETAIL.replace(':tenantId', tenantId);
        const res = await api.get(url);
        setTenant(res.data?.data ?? res.data);
      } catch {
        message.error('Failed to load organisation details.');
      } finally {
        setLoading(false);
      }
    };
    fetchTenant();
  }, [tenantId]);

  const handleToggleStatus = async () => {
    if (!tenant) return;
    const newStatus = tenant.status === 'active' ? 'suspended' : 'active';
    setToggling(true);
    try {
      await updateTenantStatus(tenantId, newStatus);
      setTenant((prev) => ({...prev, status: newStatus}));
      message.success(`Organisation ${newStatus}.`);
    } catch (err) {
      message.error(err.response?.data?.message ?? 'Failed to update status.');
    } finally {
      setToggling(false);
    }
  };

  const stats = tenant?.stats ?? {};

  return (
    <div className='flex flex-col gap-6'>
      <PageHeader
        title={tenant?.name ?? 'Organisation Detail'}
        subtitle='Full overview and management of this organisation.'
        action={
          <div className='flex gap-2'>
            <Button
              icon={<ArrowLeftOutlined />}
              onClick={() => navigate(SUPERADMIN_ROUTES.TENANTS)}
            >
              Back
            </Button>
            {tenant && (
              <Button
                icon={tenant.status === 'active' ? <StopOutlined /> : <CheckCircleOutlined />}
                danger={tenant.status === 'active'}
                loading={toggling}
                onClick={handleToggleStatus}
              >
                {tenant.status === 'active' ? 'Suspend' : 'Activate'}
              </Button>
            )}
          </div>
        }
      />

      <Card loading={loading} className='border-border bg-surface shadow-sm'>
        {tenant && (
          <Descriptions column={{xs: 1, sm: 2}} size='small' colon={false}>
            <Descriptions.Item label='Name'>
              <span className='font-medium text-text1'>{tenant.name}</span>
            </Descriptions.Item>
            <Descriptions.Item label='Status'>
              <StatusBadge status={tenant.status} />
            </Descriptions.Item>
            <Descriptions.Item label='Slug'>
              <code className='text-xs text-text3'>{tenant.slug}</code>
            </Descriptions.Item>
            <Descriptions.Item label='Plan'>
              <Tag className='m-0'>{tenant.plan ?? 'Free'}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label='Created'>
              <span className='text-text3'>
                {new Date(tenant.createdAt).toLocaleDateString()}
              </span>
            </Descriptions.Item>
          </Descriptions>
        )}
      </Card>

      {tenant && (
        <Row gutter={[16, 16]}>
          <Col xs={24} sm={8}>
            <StatCard
              icon={<TeamOutlined />}
              label='Total Users'
              value={stats.totalUsers ?? '—'}
              color='text-primary'
            />
          </Col>
          <Col xs={24} sm={8}>
            <StatCard
              icon={<BookOutlined />}
              label='Total Courses'
              value={stats.totalCourses ?? '—'}
              color='text-blue-400'
            />
          </Col>
          <Col xs={24} sm={8}>
            <StatCard
              icon={<SolutionOutlined />}
              label='Enrolments'
              value={stats.totalEnrolments ?? '—'}
              color='text-orange-400'
            />
          </Col>
        </Row>
      )}
    </div>
  );
}

export default TenantDetailPage;
