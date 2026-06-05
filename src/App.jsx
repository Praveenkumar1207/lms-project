import {useEffect, useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {Route, Routes} from 'react-router-dom';
import {Spin} from 'antd';

import {getMe} from './services/authService';
import {clearCredentials, setCredentials} from './features/auth/authSlice';
import {
  authRoutes,
  publicRoutes,
  sharedRoutes,
  studentRoutes,
  superadminRoutes,
  teacherRoutes,
  tenantAdminRoutes,
} from './routes/appRoutes';
import ProtectedRoute from './routes/protectedRoutes';
import AuthLayout from './layouts/AuthLayout/AuthLayout';
import DashboardLayout from './layouts/DashboardLayout/DashboardLayout';
import {
  NotFoundPage,
  UnauthorizedPage,
} from './routes/routePlaceholders';
import {PUBLIC_ROUTES} from './constants/routes';
import {ROLES} from './constants/roles';


const renderRoutes = (routes) =>
  routes.map((route) => (
    <Route key={route.path} path={route.path} element={route.element} />
  ));

function App() {
  const dispatch = useDispatch();
  const {accessToken, user} = useSelector((state) => state.auth);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    // Razorpay will be loaded dynamically in CourseDetailPage
  }, []);

  useEffect(() => {
    const initAuth = async () => {
      if (accessToken && !user) {
        try {
          const response = await getMe();
          dispatch(setCredentials({user: response.data}));
        } catch (err) {
          console.error(err);
          dispatch(clearCredentials());
        }
      }
      setIsInitializing(false);
    };

    initAuth();
  }, [accessToken, user, dispatch]);

  if (isInitializing) {
    return (
      <div
        className={
          'flex h-screen w-full items-center justify-center bg-surface2'
        }
      >
        <Spin size="large" />
      </div>
    );
  }

  return (
    <Routes>
      {renderRoutes(publicRoutes)}

      <Route element={<AuthLayout />}>{renderRoutes(authRoutes)}</Route>

      {
        // Super Admin — uses DashboardLayout
      }
      <Route element={<ProtectedRoute roles={[ROLES.SUPERADMIN]} />}>
        <Route element={<DashboardLayout />}>
          {renderRoutes(superadminRoutes)}
        </Route>
      </Route>

      {
        // Tenant Admin — uses DashboardLayout
      }
      <Route element={<ProtectedRoute roles={[ROLES.TENANTADMIN]} />}>
        <Route element={<DashboardLayout />}>
          {renderRoutes(tenantAdminRoutes)}
        </Route>
      </Route>

      {
        // Teacher — uses DashboardLayout
      }
      <Route element={<ProtectedRoute roles={[ROLES.TEACHER]} />}>
        <Route element={<DashboardLayout />}>
          {renderRoutes(teacherRoutes)}
        </Route>
      </Route>

      {
        // Student — uses DashboardLayout
      }
      <Route element={<ProtectedRoute roles={[ROLES.STUDENT]} />}>
        <Route element={<DashboardLayout />}>
          {renderRoutes(studentRoutes)}
        </Route>
      </Route>

      {
        // Shared Routes for All Authenticated Users
      }
      <Route element={<ProtectedRoute roles={[ROLES.SUPERADMIN, ROLES.TENANTADMIN, ROLES.TEACHER, ROLES.STUDENT]} />}>
        <Route element={<DashboardLayout />}>
          {renderRoutes(sharedRoutes)}
        </Route>
      </Route>

      <Route path={PUBLIC_ROUTES.UNAUTHORIZED} element={<UnauthorizedPage />} />
      <Route path={PUBLIC_ROUTES.NOT_FOUND} element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;
