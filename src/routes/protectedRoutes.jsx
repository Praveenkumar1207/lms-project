import {useSelector} from 'react-redux';
import {Navigate, Outlet, useLocation} from 'react-router-dom';

import {PUBLIC_ROUTES} from '../constants/routes';

function ProtectedRoute({roles = []}) {
  const location = useLocation();
  const {accessToken, user} = useSelector((state) => state.auth);
  const isAuthenticated = Boolean(accessToken && user);
  const canAccess = roles.length === 0 || roles.includes(user?.role);

  if (!isAuthenticated) {
    return (
      <Navigate to={PUBLIC_ROUTES.LOGIN} state={{from: location}} replace />
    );
  }

  if (!canAccess) {
    return <Navigate to={PUBLIC_ROUTES.UNAUTHORIZED} replace />;
  }

  return <Outlet />;
}

export default ProtectedRoute;
