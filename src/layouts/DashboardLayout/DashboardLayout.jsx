import {Layout} from 'antd';
import {Outlet} from 'react-router-dom';

import Sidebar from './Sidebar';
import DashboardNavbar from './Navbar';

const {Content} = Layout;

/**
 * DashboardLayout
 *
 * The main shell for all authenticated role dashboards:
 *   - SuperAdmin  (/superadmin/*)
 *   - TenantAdmin (/admin/*)
 *   - Teacher     (/teacher/*)
 *   - Student     (/learn/*)
 *
 * Structure:
 *   <Layout>
 *     <Sidebar />          ← collapsible, role-aware nav
 *     <Layout vertical>
 *       <DashboardNavbar />  ← top bar: role badge + user + logout
 *       <Content>
 *         <Outlet />       ← page content rendered here
 *       </Content>
 *     </Layout>
 *   </Layout>
 *
 * DashboardLayout does NOT contain any data-fetching logic.
 * Pages are responsible for their own API calls.
 */
function DashboardLayout() {
  return (
    <Layout className='h-screen overflow-hidden !bg-surface2'>
      <Sidebar />

      <Layout className='h-screen overflow-hidden !bg-surface2'>
        <DashboardNavbar />

        <Content className='h-[calc(100vh-64px)] overflow-y-auto p-6'>
          <div className='mx-auto max-w-7xl'>
            <Outlet />
          </div>
        </Content>
      </Layout>
    </Layout>
  );
}

export default DashboardLayout;
