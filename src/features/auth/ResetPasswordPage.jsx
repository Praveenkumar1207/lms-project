import React, {useState} from 'react';
import {Alert, Button, Form, Input} from 'antd';
import {Link, useSearchParams} from 'react-router-dom';

import {PUBLIC_ROUTES} from '../../constants/routes';
import * as authService from '../../services/authService';

const fieldRules = {
  email: [
    {required: true, message: 'Email is required'},
    {type: 'email', message: 'Enter a valid email address'},
  ],
  otp: [
    {required: true, message: 'OTP verification code is required'},
    {len: 6, message: 'OTP must be exactly 6 digits'},
  ],
  password: [
    {required: true, message: 'Password is required'},
    {min: 8, message: 'Password must be at least 8 characters'},
  ],
  confirmPassword: [
    {required: true, message: 'Please confirm your password'},
    ({getFieldValue}) => ({
      validator(_, value) {
        if (!value || getFieldValue('password') === value) {
          return Promise.resolve();
        }
        return Promise.reject(new Error('The two passwords do not match'));
      },
    }),
  ],
};

function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const email = searchParams.get('email') || '';
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [form] = Form.useForm();

  const handleSubmit = async (values) => {
    setIsSubmitting(true);
    setError('');
    setSuccessMessage('');

    try {
      await authService.resetPassword(values.email, values.otp, values.password);
      setSuccessMessage('Password has been successfully updated! You can now log in with your new password.');
      form.resetFields();
    } catch (err) {
      setError(err?.message ?? 'Failed to reset password. The OTP may have expired or is incorrect.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="w-full">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-text1">Reset password</h2>
        <p className="mt-1 text-sm text-text3">
          Enter your verification code and new password below.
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
        initialValues={{email}}
        disabled={!!successMessage}
      >
        <Form.Item label="Email Address" name="email" rules={fieldRules.email}>
          <Input
            type="email"
            placeholder="you@example.com"
            className="rounded-md"
          />
        </Form.Item>

        <Form.Item label="Verification Code (OTP)" name="otp" rules={fieldRules.otp}>
          <Input
            placeholder="Enter 6-digit OTP"
            maxLength={6}
            className="rounded-md"
          />
        </Form.Item>

        <Form.Item label="New Password" name="password" rules={fieldRules.password}>
          <Input.Password
            autoComplete="new-password"
            placeholder="Min. 8 characters"
            className="rounded-md"
          />
        </Form.Item>

        <Form.Item label="Confirm Password" name="confirmPassword" rules={fieldRules.confirmPassword}>
          <Input.Password
            autoComplete="new-password"
            placeholder="Re-enter new password"
            className="rounded-md"
          />
        </Form.Item>

        <Button
          type="primary"
          htmlType="submit"
          loading={isSubmitting}
          block
          className="mt-2 h-11 rounded-md"
          disabled={!!successMessage}
        >
          Reset Password
        </Button>
      </Form>

      <p className="mt-6 text-center text-sm text-text3">
        Back to{' '}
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

export default ResetPasswordPage;
