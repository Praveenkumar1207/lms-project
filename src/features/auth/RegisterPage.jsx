import {Alert, Button, Form, Input, Select} from 'antd';
import {useEffect, useState} from 'react';
import {useDispatch} from 'react-redux';
import {Link, useNavigate} from 'react-router-dom';

import {PUBLIC_ROUTES} from '../../constants/routes';
import {ROLE_DASHBOARD_ROUTES} from '../../constants/roles';
import {setCredentials} from './authSlice';
import * as authService from '../../services/authService';

const getErrorMessage = (error) =>
  error?.message ?? 'Unable to register';

const fieldRules = {
  name: [
    {required: true, message: 'Name is required'},
    {min: 2, message: 'Name must be at least 2 characters'},
  ],
  email: [
    {required: true, message: 'Email is required'},
    {type: 'email', message: 'Enter a valid email address'},
  ],
  password: [
    {required: true, message: 'Password is required'},
    {min: 8, message: 'Password must be at least 8 characters'},
  ],
  tenantSlug: [{required: true, message: 'Organization is required'}],
};

function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [tenants, setTenants] = useState([]);
  const [loadingTenants, setLoadingTenants] = useState(true);

  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const useMockGoogle = !clientId || clientId === 'your_google_client_id' || clientId.includes('mock');

  useEffect(() => {
    const fetchTenants = async () => {
      try {
        const response = await authService.getPublicTenants();
        setTenants(response?.data ?? response ?? []);
      } catch (err) {
        console.error('Failed to load organizations', err);
      } finally {
        setLoadingTenants(false);
      }
    };
    fetchTenants();
  }, []);

  const handleGoogleRegister = async (googleResponse) => {
    const selectedSlug = form.getFieldValue('tenantSlug');
    if (!selectedSlug) {
      setError('Please select an organization before signing in with Google.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const response = await authService.googleLogin(googleResponse.credential, selectedSlug);
      const payload = response?.data ?? response;
      dispatch(setCredentials(payload));
      const dashboardPath = ROLE_DASHBOARD_ROUTES[payload.user?.role];
      navigate(dashboardPath ?? '/learn/dashboard', {replace: true});
    } catch (registerError) {
      setError(registerError?.message ?? 'Google Sign-up failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (!useMockGoogle && window.google && clientId) {
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: handleGoogleRegister,
      });
      window.google.accounts.id.renderButton(
          document.getElementById('google-signup-button'),
          {theme: 'outline', size: 'large', width: 334},
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dispatch, navigate]);

  const handleSubmit = async (values) => {
    setIsSubmitting(true);
    setError('');

    try {
      const response = await authService.register(values);
      const payload = response?.data ?? response;
      dispatch(setCredentials(payload));
      const dashboardPath = ROLE_DASHBOARD_ROUTES[payload.user?.role];
      navigate(dashboardPath ?? '/learn/dashboard', {replace: true});
    } catch (registerError) {
      setError(getErrorMessage(registerError));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-text1">Create account</h2>
        <p className="mt-1 text-sm text-text3">
          Register as a student in your organisation.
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

      <Form
        form={form}
        layout="vertical"
        requiredMark={false}
        onFinish={handleSubmit}
        size="large"
      >
        <div className="grid grid-cols-2 gap-x-3">
          <Form.Item label="Name" name="name" rules={fieldRules.name}>
            <Input
              autoComplete="name"
              placeholder="Your full name"
              className="rounded-md"
            />
          </Form.Item>

          <Form.Item label="Email" name="email" rules={fieldRules.email}>
            <Input
              type="email"
              autoComplete="email"
              placeholder="you@example.com"
              className="rounded-md"
            />
          </Form.Item>
        </div>

        <div className="grid grid-cols-2 gap-x-3">
          <Form.Item
            label="Password"
            name="password"
            rules={fieldRules.password}
          >
            <Input.Password
              autoComplete="new-password"
              placeholder="Min. 8 characters"
              className="rounded-md"
            />
          </Form.Item>

          <Form.Item
            label="Organization"
            name="tenantSlug"
            rules={fieldRules.tenantSlug}
          >
            <Select
              placeholder="Select organization"
              className="rounded-md"
              loading={loadingTenants}
              options={tenants.map((t) => ({value: t.slug, label: t.name}))}
            />
          </Form.Item>
        </div>

        <Button
          type="primary"
          htmlType="submit"
          loading={isSubmitting}
          block
          className="mt-2 h-11 rounded-md"
        >
          Create account
        </Button>
      </Form>

      <div className="mt-5 flex flex-col items-center">
        <div className="text-xs text-text3 mb-3 uppercase tracking-wider">or continue with</div>
        {useMockGoogle ? (
          <Button
            onClick={() => handleGoogleRegister({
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
          <div id="google-signup-button" className="w-full flex justify-center"></div>
        )}
      </div>

      <p className="mt-6 text-center text-sm text-text3">
        Already registered?{' '}
        <Link
          to={PUBLIC_ROUTES.LOGIN}
          className={
            'font-medium text-primary hover:text-primary-hover ' +
            'transition-colors'
          }
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}

export default RegisterPage;
