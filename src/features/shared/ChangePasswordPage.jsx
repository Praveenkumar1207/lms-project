import {useState} from 'react';
import {Button, Card, Form, Input, message} from 'antd';

import {changePassword} from '../../services/authService';
import PageHeader from './components/PageHeader';

/**
 * ChangePasswordPage (Shared)
 *
 * Allows any authenticated user to change their own password.
 */
function ChangePasswordPage() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      await changePassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      message.success('Password changed successfully. Please log in again with your new password.');
      form.resetFields();
    } catch (err) {
      message.error(err.response?.data?.message ?? 'Failed to change password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='flex flex-col gap-6'>
      <PageHeader
        title='Change Password'
        subtitle='Update your account password. You will remain logged in.'
      />

      <Card className='max-w-lg border-border bg-surface shadow-sm'>
        <Form
          form={form}
          layout='vertical'
          onFinish={handleSubmit}
        >
          <Form.Item
            name='currentPassword'
            label='Current Password'
            rules={[{required: true, message: 'Enter your current password.'}]}
          >
            <Input.Password placeholder='Current password' />
          </Form.Item>

          <Form.Item
            name='newPassword'
            label='New Password'
            rules={[
              {required: true, message: 'Enter a new password.'},
              {min: 8, message: 'Minimum 8 characters.'},
            ]}
          >
            <Input.Password placeholder='New password' />
          </Form.Item>

          <Form.Item
            name='confirmPassword'
            label='Confirm New Password'
            dependencies={['newPassword']}
            rules={[
              {required: true, message: 'Confirm your new password.'},
              ({getFieldValue}) => ({
                validator(_, value) {
                  if (!value || getFieldValue('newPassword') === value) {
                    return Promise.resolve();
                  }
                  return Promise.reject(new Error('Passwords do not match.'));
                },
              }),
            ]}
          >
            <Input.Password placeholder='Confirm new password' />
          </Form.Item>

          <Button type='primary' htmlType='submit' loading={loading}>
            Change Password
          </Button>
        </Form>
      </Card>
    </div>
  );
}

export default ChangePasswordPage;
