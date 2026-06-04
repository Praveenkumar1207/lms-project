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
