import {Outlet, Link} from 'react-router-dom';
import {ArrowLeftOutlined} from '@ant-design/icons';
import {PUBLIC_ROUTES} from '../../constants/routes';

function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-surface2">
      {
        // Top Navbar
      }
      <header className="w-full backdrop-blur-md bg-surface2/80 border-b border-border/50 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to={PUBLIC_ROUTES.HOME} className="flex items-center
          gap-2 text-text1 hover:text-primary transition-colors">
            <ArrowLeftOutlined className="text-base" />
            <span className="text-sm font-semibold">Back to Home</span>
          </Link>
          <div className="flex items-center gap-2.5">
            <div className="sidebar-logo-icon h-7 w-7
            rounded-md flex items-center justify-center font-extrabold text-xs">
              L
            </div>
            <span className="sidebar-logo-text text-sm font-extrabold uppercase tracking-wider">
              LMS Portal
            </span>
          </div>
        </div>
      </header>

      {
        // Main Content
      }
      <div className="flex flex-1 items-center justify-center p-4">
        <div className="w-full max-w-md">
          <Outlet />
        </div>
      </div>
    </div>
  );
}

export default AuthLayout;
