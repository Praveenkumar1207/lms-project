import React from 'react';
import {useSelector} from 'react-redux';
import {NavLink, useLocation} from 'react-router-dom';
import {getNavItems} from '../../config/navigation';

function Sidebar({collapsed}) {
  const {user} = useSelector((state) => state.auth);
  const location = useLocation();

  const navItems = getNavItems(user?.role);

  // Styling helpers
  const sidebarWidth = collapsed ? 'w-16' : 'w-[220px]';

  return (
    <aside className={`sidebar-container transition-all duration-300 ${sidebarWidth}`}>
      {/* Sidebar Header/Logo */}
      <div
        className={
          'h-14 border-b border-white/5 flex items-center gap-2.5 px-4 ' +
          `overflow-hidden ${collapsed ? 'justify-center' : ''}`
        }
      >
        <div
          className={
            'sidebar-logo-icon h-7 w-7 rounded-md flex items-center ' +
            'justify-center font-extrabold flex-shrink-0'
          }
        >
          L
        </div>
        {!collapsed && (
          <span className="sidebar-logo-text text-[15px] font-extrabold uppercase tracking-wider whitespace-nowrap">
            LMS Portal
          </span>
        )}
      </div>

      {/* Nav Menu */}
      <nav className="flex-1 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          // Check active state — highlight parent nav item for nested course subroutes
          const isActive = location.pathname === item.path ||
            (item.matchPrefix ?
              location.pathname.startsWith(item.matchPrefix) :
              item.path !== '/teacher/dashboard' &&
                item.path !== '/learn/dashboard' &&
                location.pathname.startsWith(item.path));

          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={
                `sidebar-nav-link ${isActive ? 'sidebar-nav-link-active' : ''} ` +
                `${collapsed ? 'px-0 justify-center mx-2' : ''}`
              }
              title={collapsed ? item.label : undefined}
            >
              <span className={`text-base flex-shrink-0 ${isActive ? 'text-primary' : 'text-text3'}`}>
                {item.icon}
              </span>
              {!collapsed && (
                <span className="whitespace-nowrap transition-opacity duration-200">
                  {item.label}
                </span>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* Footer / Context Info */}
      {!collapsed && user?.role !== 'teacher' && (
        <div className="sidebar-footer-card">
          <div className="text-[10px] uppercase tracking-widest text-text3 flex items-center gap-1.5 select-none">
            <span className="workspace-dot"></span>
            Workspace
          </div>
          <div className="text-xs font-mono text-text2 truncate mt-1">
            {user?.tenantName || user?.tenantId || 'Default Organization'}
          </div>
        </div>
      )}

    </aside>
  );
}

export default Sidebar;
