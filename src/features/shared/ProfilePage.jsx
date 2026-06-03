import {useEffect, useState} from 'react';
import {useDispatch, useSelector} from 'react-redux';
import {Button, Card, Form, Input, message} from 'antd';

import api from '../../services/api';
import {API_PATHS} from '../../constants/api';
import {setCredentials} from '../auth/authSlice';
import PageHeader from './components/PageHeader';

/**
 * ProfilePage (Shared)
 *
 * Allows any authenticated user to update their own name and email.
 * Scoped to the current user — backend uses req.user to identify the record.
 */
function ProfilePage() {
  const dispatch = useDispatch();
  const {user} = useSelector((state) => state.auth);
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) {
      form.setFieldsValue({name: user.name, email: user.email});
    }
  }, [user, form]);

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      const res = await api.patch(API_PATHS.AUTH.ME ?? '/auth/me', values);
      const updatedUser = res.data?.data ?? res.data;
      dispatch(setCredentials({user: updatedUser}));
      message.success('Profile updated successfully.');
    } catch (err) {
      message.error(err.response?.data?.message ?? 'Failed to update profile.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='flex flex-col gap-6'>
      <PageHeader
        title='My Profile'
        subtitle='Update your personal information.'
      />

      <Card className='max-w-lg border-border bg-surface shadow-sm'>
        <Form
          form={form}
          layout='vertical'
          onFinish={handleSubmit}
        >
          <Form.Item
            name='name'
            label='Full Name'
            rules={[{required: true, message: 'Enter your name.'}]}
          >
            <Input placeholder='Jane Doe' />
          </Form.Item>

          <Form.Item
            name='email'
            label='Email'
            rules={[
              {required: true, message: 'Enter your email.'},
              {type: 'email', message: 'Enter a valid email.'},
            ]}
          >
            <Input placeholder='you@example.com' />
          </Form.Item>

          <Button type='primary' htmlType='submit' loading={loading}>
            Save Changes
          </Button>
        </Form>
      </Card>
    </div>
  );
}

export default ProfilePage;
