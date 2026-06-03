import {Alert, Button, Form, Input} from 'antd';
import {useDispatch, useSelector} from 'react-redux';
import {Link, useLocation, useNavigate} from 'react-router-dom';

import {setAuthError, setAuthStatus, setCredentials} from './authSlice';
import {PUBLIC_ROUTES} from '../../constants/routes';
import {ROLE_DASHBOARD_ROUTES} from '../../constants/roles';
import * as authService from '../../services/authService';

const getPayload = (responseData) => responseData?.data ?? responseData;

const getErrorMessage = (error) => {
  console.log(error);

  if (error.response?.data?.message) {
    return error.response.data.message;
  }

  switch (error.response?.status) {
    case 400:
      return 'Invalid request. Please check your inputs.';
    case 401:
      return 'Invalid email or password.';
    case 403:
      return 'You do not have permission to access this resource.';
    case 404:
      return 'Account not found or service unavailable.';
    case 500:
    case 502:
    case 503:
    case 504:
      return 'Server error. Please try again later.';
    default:
      return 'Unable to log in. Please check your connection and try again.';
  }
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

  const handleSubmit = async (values) => {
    dispatch(setAuthStatus('loading'));

    try {
      const payload = getPayload(await authService.login(values));
      const dashboardPath = ROLE_DASHBOARD_ROUTES[payload.user?.role];
      const fallbackPath = location.state?.from?.pathname;

      dispatch(setCredentials(payload));
      navigate(fallbackPath ?? dashboardPath ?? PUBLIC_ROUTES.LOGIN, {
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
          title={error}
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
