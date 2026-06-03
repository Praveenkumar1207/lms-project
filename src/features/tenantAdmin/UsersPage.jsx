import {useCallback, useEffect, useState} from 'react';
import {Button, Card, message} from 'antd';
import {PlusOutlined} from '@ant-design/icons';

import {listTenantUsers} from '../../services/userService';
import PageHeader from '../shared/components/PageHeader';
import UserTable from './components/UsersPage/UserTable';
import CreateUserModal from './components/UsersPage/CreateUserModal';
import UserDetailDrawer from './components/UsersPage/UserDetailDrawer';

/**
 * TenantAdmin UsersPage
 *
 * Tenant-scoped user management: teachers + students.
 */
function UsersPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [roleFilter, setRoleFilter] = useState(undefined);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);

  const fetchUsers = useCallback(async (p = 1, role = roleFilter) => {
    setLoading(true);
    try {
      const filters = role ? {role} : {};
      const res = await listTenantUsers(p, 20, filters);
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

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchUsers(1, roleFilter);
  }, [roleFilter, fetchUsers]);

  return (
    <div className='flex flex-col gap-6'>
      <PageHeader
        title='Users'
        subtitle='Manage educators and students in your organisation.'
        action={
          <Button
            type='primary'
            icon={<PlusOutlined />}
            onClick={() => setCreateModalOpen(true)}
          >
            Invite User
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
          onRoleFilter={setRoleFilter}
          onViewDetail={setSelectedUser}
          onRefresh={() => fetchUsers(page)}
        />
      </Card>

      <CreateUserModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSuccess={() => {
          setCreateModalOpen(false);
          fetchUsers(page);
        }}
      />

      <UserDetailDrawer
        user={selectedUser}
        open={!!selectedUser}
        onClose={() => setSelectedUser(null)}
        onRefresh={() => fetchUsers(page)}
      />
    </div>
  );
}

export default UsersPage;
