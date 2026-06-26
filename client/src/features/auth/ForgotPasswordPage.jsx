import React, {useState} from 'react';
import {Alert, Button, Form, Input} from 'antd';
import {Link, useNavigate} from 'react-router-dom';

import {PUBLIC_ROUTES} from '../../constants/routes';
import * as authService from '../../services/authService';

const fieldRules = {
  email: [
    {required: true, message: 'Email is required'},
    {type: 'email', message: 'Enter a valid email address'},
  ],
};

function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [form] = Form.useForm();

  const handleSubmit = async (values) => {
    setIsSubmitting(true);
    setError('');
    setSuccessMessage('');

    try {
      await authService.forgotPassword(values.email);
      navigate(`${PUBLIC_ROUTES.RESET_PASSWORD}?email=${encodeURIComponent(values.email)}`);
    } catch (err) {
      setError(
          err?.message ?? 'Failed to request password reset. Please try again.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-text1">Forgot password</h2>
        <p className="mt-1 text-sm text-text3">
          Enter your email to receive a password reset link.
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

      {successMessage && (
        <Alert
          type="success"
          message={successMessage}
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
        <Form.Item label="Email Address" name="email" rules={fieldRules.email}>
          <Input
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            className="rounded-md"
          />
        </Form.Item>

        <Button
          type="primary"
          htmlType="submit"
          loading={isSubmitting}
          block
          className="mt-2 h-11 rounded-md"
        >
          Send Reset Link
        </Button>
      </Form>

      <p className="mt-6 text-center text-sm text-text3">
        Remember your password?{' '}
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

export default ForgotPasswordPage;
