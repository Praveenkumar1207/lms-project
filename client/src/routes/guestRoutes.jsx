import {useSelector} from 'react-redux';
import {Navigate, Outlet} from 'react-router-dom';
import {ROLE_DASHBOARD_ROUTES} from '../constants/roles';

function GuestRoute() {
  const {accessToken, user} = useSelector((state) => state.auth);

  // If the user is already logged in, redirect them to their respective dashboard
  if (accessToken && user) {
    const dashboardRoute = ROLE_DASHBOARD_ROUTES[user.role] || '/';
    return <Navigate to={dashboardRoute} replace />;
  }

  // Otherwise, let them see the public/auth pages (Login, Register)
  return <Outlet />;
}

export default GuestRoute;
