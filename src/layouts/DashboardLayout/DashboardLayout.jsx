import React, {useState} from 'react';
import {useSelector} from 'react-redux';
import {Outlet} from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

function DashboardLayout() {
  const {user} = useSelector((state) => state.auth);
  const [collapsed, setCollapsed] = useState(false);

  const toggleCollapse = () => {
    setCollapsed(!collapsed);
  };

  const isStudent = user?.role === 'student';

  if (isStudent) {
    return (
      <div className="flex flex-col h-screen w-full bg-surface2 overflow-hidden">
        {
          // Navbar Header
        }
        <Navbar />

        {
          // Dynamic Page Content Scroll Wrapper
        }
        <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-surface2">
          <div className="w-full">
            <Outlet />
          </div>
        </main>

      </div>
    );
  }

  return (
    <div className="flex h-screen w-full bg-surface2 overflow-hidden">
      {
        // Sidebar Navigation
      }
      <Sidebar collapsed={collapsed} />

      {
        // Main Workspace Area
      }
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        {
          // Navbar Header
        }
        <Navbar collapsed={collapsed} toggleCollapse={toggleCollapse} />

        {
          // Dynamic Page Content Scroll Wrapper
        }
        <main className="flex-1 overflow-y-auto p-4 md:p-6 bg-surface2">
          <div className="mx-auto max-w-7xl w-full">
            <Outlet />
          </div>
        </main>

      </div>
    </div>
  );
}

export default DashboardLayout;


