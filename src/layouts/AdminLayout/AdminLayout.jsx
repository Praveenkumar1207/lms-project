import {Layout} from 'antd';
import {Outlet} from 'react-router-dom';

function AdminLayout() {
  return (
    <Layout className='flex min-h-screen flex-col !bg-surface2'>
      <Layout.Content className='flex-1 overflow-y-auto !bg-surface2 p-6'>
        <div className='mx-auto max-w-7xl'>
          <Outlet />
        </div>
      </Layout.Content>
    </Layout>
  );
}

export default AdminLayout;
