import {useCallback, useEffect, useState} from 'react';
import {Button, Card, message} from 'antd';
import {PlusOutlined} from '@ant-design/icons';

import {listAllUsers} from '../../services/userService';
import {listTenants} from '../../services/superAdminService';
import PageHeader from '../shared/components/PageHeader';
import UserTable from './components/UsersPage/UserTable';
import CreateTenantAdminModal from './components/UsersPage/CreateTenantAdminModal';

/**
 * SuperAdmin UsersPage
 *
 * Platform-wide user list with role filter and create-tenant-admin capability.
 */
function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [roleFilter, setRoleFilter] = useState(undefined);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [tenants, setTenants] = useState([]);

  const fetchUsers = useCallback(async (p = 1, role = roleFilter) => {
    setLoading(true);
    try {
      const filters = role ? {role} : {};
      const res = await listAllUsers(p, 20, filters);
      const data = res.data ?? res;
      setUsers(data.users ?? data ?? []);
      setTotal(data.total ?? 0);
      setPage(p);
    } catch {
      message.error('Failed to load users.');
    } finally {
      setLoading(false);
    }
  }, [roleFilter]);

  // Fetch tenant list for the create-admin modal dropdown
  useEffect(() => {
    const fetchTenants = async () => {
      try {
        const res = await listTenants(1, 100);
        const data = res.data ?? res;
        setTenants(data.tenants ?? data ?? []);
      } catch {
        // Non-critical; modal will show empty dropdown
      }
    };
    fetchTenants();
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchUsers(1, roleFilter);
  }, [roleFilter, fetchUsers]);

  const handleRoleFilter = (role) => {
    setRoleFilter(role ?? undefined);
  };

  return (
    <div className='flex flex-col gap-6'>
      <PageHeader
        title='Platform Users'
        subtitle='View and manage all user accounts across all organisations.'
        action={
          <Button
            type='primary'
            icon={<PlusOutlined />}
            onClick={() => setCreateModalOpen(true)}
          >
            Create Tenant Admin
          </Button>
        }
      />

      <Card className='border-border bg-surface shadow-sm'>
        <UserTable
          users={users}
          loading={loading}
          total={total}
          page={page}
          onPageChange={(p) => fetchUsers(p)}
          onRoleFilter={handleRoleFilter}
          onRefresh={() => fetchUsers(page)}
        />
      </Card>

      <CreateTenantAdminModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSuccess={() => {
          setCreateModalOpen(false);
          fetchUsers(page);
        }}
        tenants={tenants}
      />
    </div>
  );
}

export default UsersPage;
