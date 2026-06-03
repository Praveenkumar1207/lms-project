import {useCallback, useEffect, useState} from 'react';
import {Button, Card, message} from 'antd';
import {PlusOutlined} from '@ant-design/icons';

import {listTenants} from '../../services/superAdminService';
import PageHeader from '../shared/components/PageHeader';
import TenantList from './components/TenantsPage/TenantList';

/**
 * SuperAdmin TenantsPage
 *
 * Dedicated tenants management page (separate from the dashboard).
 * Uses the TenantList component in standalone (self-fetching) mode.
 */
function TenantsPage() {
  const [tenants, setTenants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);

  const fetchTenants = useCallback(async (p = 1) => {
    setLoading(true);
    try {
      const res = await listTenants(p, 10);
      const data = res.data ?? res;
      setTenants(data.tenants ?? data ?? []);
      setTotal(data.total ?? 0);
      setPage(p);
    } catch {
      message.error('Failed to load organisations.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchTenants(1);
  }, [fetchTenants]);

  return (
    <div className='flex flex-col gap-6'>
      <PageHeader
        title='Organisations'
        subtitle='Manage all registered organisations on the platform.'
      />

      <TenantList
        tenants={tenants}
        loading={loading}
        total={total}
        page={page}
        onPageChange={fetchTenants}
        onRefresh={() => fetchTenants(page)}
      />
    </div>
  );
}

export default TenantsPage;
