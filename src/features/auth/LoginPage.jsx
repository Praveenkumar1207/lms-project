import React, {useEffect} from 'react';
import {Alert, Button, Form, Input} from 'antd';
import {useDispatch, useSelector} from 'react-redux';
import {Link, useLocation, useNavigate} from 'react-router-dom';

import {setAuthError, setAuthStatus, setCredentials} from './authSlice';
import {PUBLIC_ROUTES} from '../../constants/routes';
import {ROLE_DASHBOARD_ROUTES} from '../../constants/roles';
import * as authService from '../../services/authService';
import {env} from '../../config/index.js';

const getPayload = (responseData) => responseData?.data ?? responseData;

const getErrorMessage = (error) => {
  // Interceptor rejects with the parsed response body { success, message, errors }
  // or the raw error object if no response exists.
  if (error?.message) {
    return error.message;
  }
  return 'Unable to log in. Please check your connection and try again.';
};
const fieldRules = {
  email: [
    {required: true, message: 'Email is required'},
    {type: 'email', message: 'Enter a valid email address'},
  ],
  password: [{required: true, message: 'Password is required'}],
};

function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const {status, error} = useSelector((state) => state.auth);
  const [form] = Form.useForm();
  const isLoading = status === 'loading';

  const clientId = env.GOOGLE_CLIENT_ID;
  const useMockGoogle = !clientId || clientId === 'your_google_client_id' || clientId.includes('mock');

  const isPathAllowedForRole = (path, role) => {
    if (!path) return false;
    if (path.startsWith('/profile')) return true;
    if (role === 'superadmin') return path.startsWith('/superadmin');
    if (role === 'tenantadmin') return path.startsWith('/admin');
    if (role === 'teacher') return path.startsWith('/teacher');
    if (role === 'student') return path.startsWith('/learn');
    return false;
  };

  const handleGoogleLogin = async (response) => {
    dispatch(setAuthStatus('loading'));
    try {
      const payload = getPayload(await authService.googleLogin(response.credential));
      const role = payload.user?.role;
      const dashboardPath = ROLE_DASHBOARD_ROUTES[role];
      const fallbackPath = location.state?.from?.pathname;
      const targetPath = isPathAllowedForRole(fallbackPath, role) ? fallbackPath : dashboardPath;

      dispatch(setCredentials(payload));
      navigate(targetPath ?? PUBLIC_ROUTES.LOGIN, {
        replace: true,
      });
    } catch (googleError) {
      dispatch(setAuthError(googleError?.message ?? 'Google Sign-in failed.'));
    }
  };

  useEffect(() => {
    if (!useMockGoogle && window.google) {
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: handleGoogleLogin,
      });
      window.google.accounts.id.renderButton(
          document.getElementById('google-signin-button'),
          {theme: 'outline', size: 'large', width: 334},
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, navigate, location]);

  const handleSubmit = async (values) => {
    dispatch(setAuthStatus('loading'));

    try {
      const payload = getPayload(await authService.login(values));
      const role = payload.user?.role;
      const dashboardPath = ROLE_DASHBOARD_ROUTES[role];
      const fallbackPath = location.state?.from?.pathname;
      const targetPath = isPathAllowedForRole(fallbackPath, role) ? fallbackPath : dashboardPath;

      dispatch(setCredentials(payload));
      navigate(targetPath ?? PUBLIC_ROUTES.LOGIN, {
        replace: true,
      });
    } catch (loginError) {
      dispatch(setAuthError(getErrorMessage(loginError)));
    }
  };

  return (
    <div className="w-full">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-text1">Welcome back</h2>
        <p className="mt-1 text-sm text-text3">
          Sign in to access your workspace.
        </p>
      </div>

      {error && (
        <Alert
          type="error"
          message={error}
          showIcon
          className="mb-5 rounded-md border"
        />
      )}

      <Form scrollToFirstError
        form={form}
        layout="vertical"
        requiredMark={false}
        onFinish={handleSubmit}
        size="large"
      >
        <Form.Item label="Email" name="email" rules={fieldRules.email}>
          <Input
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className="rounded-md"
          />
        </Form.Item>

        <Form.Item label="Password" name="password" rules={fieldRules.password}>
          <Input.Password
            autoComplete="current-password"
            placeholder="Your password"
            className="rounded-md"
          />
        </Form.Item>

        <div className="flex justify-end mb-4 -mt-2">
          <Link
            to={PUBLIC_ROUTES.FORGOT_PASSWORD}
            className="text-sm font-medium text-primary hover:text-primary-hover transition-colors"
          >
            Forgot password?
          </Link>
        </div>

        <Button
          type="primary"
          htmlType="submit"
          loading={isLoading}
          block
          className="mt-2 h-11 rounded-md"
        >
          Sign in
        </Button>
      </Form>

      <div className="mt-5 flex flex-col items-center">
        <div className="text-xs text-text3 mb-3 uppercase tracking-wider">or continue with</div>
        {useMockGoogle ? (
          <Button
            onClick={() => handleGoogleLogin({
              credential: 'mock_mockstudent@example.com_Google Student_mock_google_id_12345',
            })}
            className={
              'w-[334px] h-10 rounded-md border border-border bg-surface ' +
              'text-text1 hover:bg-surface3 flex items-center justify-center ' +
              'gap-2 font-medium'
            }
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d={
                  'M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92' +
                  'c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92' +
                  ' 3.28-4.74 3.28-8.09z'
                }
              />
              <path
                fill="#34A853"
                d={
                  'M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77' +
                  'c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93' +
                  '-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z'
                }
              />
              <path
                fill="#FBBC05"
                d={
                  'M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43' +
                  '.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43' +
                  ' 3.45 1.18 4.94l2.85-2.22.81-.63z'
                }
              />
              <path
                fill="#EA4335"
                d={
                  'M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15' +
                  'C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18' +
                  ' 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z'
                }
              />
            </svg>
            Continue with Google (Mock)
          </Button>
        ) : (
          <div id="google-signin-button" className="w-full flex justify-center"></div>
        )}
      </div>

      <p className="mt-6 text-center text-sm text-text3">
        New student?{' '}
        <Link
          to={PUBLIC_ROUTES.REGISTER}
          className={
            'font-medium text-primary hover:text-primary-hover ' +
            'transition-colors'
          }
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}

export default LoginPage;
