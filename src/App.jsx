import {useEffect, useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {Route, Routes} from 'react-router-dom';
import {Spin} from 'antd';

import {getMe} from './services/authService';
import {clearCredentials, setCredentials} from './features/loginAndSignUp/authSlice';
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
import AdminLayout from './layouts/AdminLayout/AdminLayout';
import {
  HomeRedirect,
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
      <Route path={PUBLIC_ROUTES.HOME} element={<HomeRedirect />} />

      {renderRoutes(publicRoutes)}

      <Route element={<AuthLayout />}>{renderRoutes(authRoutes)}</Route>

      <Route element={<ProtectedRoute roles={[ROLES.SUPERADMIN]} />}>
        <Route element={<AdminLayout />}>
          {renderRoutes(superadminRoutes)}
        </Route>
      </Route>

      <Route element={<ProtectedRoute roles={[ROLES.TENANTADMIN]} />}>
        {renderRoutes(tenantAdminRoutes)}
      </Route>

      <Route element={<ProtectedRoute roles={[ROLES.TEACHER]} />}>
        {renderRoutes(teacherRoutes)}
      </Route>

      <Route element={<ProtectedRoute roles={[ROLES.STUDENT]} />}>
        {renderRoutes(studentRoutes)}
      </Route>

      <Route element={<ProtectedRoute />}>{renderRoutes(sharedRoutes)}</Route>

      <Route path={PUBLIC_ROUTES.UNAUTHORIZED} element={<UnauthorizedPage />} />
      <Route path={PUBLIC_ROUTES.NOT_FOUND} element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;
