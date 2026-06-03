import {useEffect, useState} from 'react';
import {useSelector} from 'react-redux';
import {Button, Card, Form, Input, message} from 'antd';

import api from '../../services/api';
import {API_PATHS} from '../../constants/api';
import PageHeader from '../shared/components/PageHeader';

/**
 * TenantAdmin SettingsPage
 *
 * Allows the TenantAdmin to update their organisation's profile:
 * name, description, and website URL.
 */
function SettingsPage() {
  const {user} = useSelector((state) => state.auth);
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    const fetchTenantProfile = async () => {
      try {
        const res = await api.get(API_PATHS.TENANT.PROFILE);
        const tenant = res.data?.data ?? res.data;
        form.setFieldsValue({
          name: tenant?.name,
          primaryContact: tenant?.primaryContact,
          logoUrl: tenant?.logoUrl,
        });
      } catch {
        message.error('Failed to load organisation settings.');
      } finally {
        setInitialLoading(false);
      }
    };
    fetchTenantProfile();
  }, [form]);

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      await api.patch(API_PATHS.TENANT.PROFILE, values);
      message.success('Organisation settings saved.');
    } catch (err) {
      message.error(err.response?.data?.message ?? 'Failed to save settings.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className='flex flex-col gap-6'>
      <PageHeader
        title='Organisation Settings'
        subtitle={`Configure ${user?.tenantName ?? 'your organisation'}'s profile.`}
      />

      <Card
        loading={initialLoading}
        className='max-w-lg border-border bg-surface shadow-sm'
      >
        {!initialLoading && (
          <Form form={form} layout='vertical' onFinish={handleSubmit}>
            <Form.Item
              name='name'
              label='Organisation Name'
              rules={[{required: true, message: 'Enter the organisation name.'}]}
            >
              <Input placeholder='Acme Learning Co.' />
            </Form.Item>
             <Form.Item
              name='primaryContact'
              label='Primary Contact Email'
              rules={[{type: 'email', message: 'Enter a valid email address.'}]}
            >
              <Input placeholder='contact@organisation.com' />
            </Form.Item>
            <Form.Item
              name='logoUrl'
              label='Organisation Logo URL'
              rules={[{type: 'url', message: 'Enter a valid URL.'}]}
            >
              <Input placeholder='https://res.cloudinary.com/.../logo.png' />
            </Form.Item>
            <Button type='primary' htmlType='submit' loading={loading}>
              Save Settings
            </Button>
          </Form>
        )}
      </Card>
    </div>
  );
}

export default SettingsPage;
