import {useState} from 'react';
import {Button, Form, Input, Modal, Select, message} from 'antd';

import {createTenantAdmin} from '../../../../services/userService';

const {Option} = Select;

// CreateTenantAdminModal
function CreateTenantAdminModal({open, onClose, onSuccess, tenants = []}) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      await createTenantAdmin(values);
      message.success('Organization admin created successfully.');
      form.resetFields();
      onSuccess?.();
    } catch (err) {
      message.error(err.response?.data?.message ?? 'Failed to create admin.');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    form.resetFields();
    onClose?.();
  };

  return (
    <Modal
      open={open}
      onCancel={handleClose}
      title='Create Organization Admin'
      footer={null}
      destroyOnClose
    >
      <Form scrollToFirstError
        form={form}
        layout='vertical'
        onFinish={handleSubmit}
        className='mt-4'
      >
        <Form.Item
          name='tenantId'
          label='Organisation'
          rules={[{required: true, message: 'Select a tenant.'}]}
        >
          <Select placeholder='Select organisation'>
            {tenants.map((t) => (
              <Option key={t._id} value={t._id}>
                {t.name}
              </Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item
          name='name'
          label='Full Name'
          rules={[{required: true, message: 'Enter full name.'}]}
        >
          <Input placeholder='Jane Doe' />
        </Form.Item>

        <Form.Item
          name='email'
          label='Email'
          rules={[
            {required: true, message: 'Enter an email address.'},
            {type: 'email', message: 'Enter a valid email.'},
          ]}
        >
          <Input placeholder='admin@organisation.com' />
        </Form.Item>

        <Form.Item
          name='password'
          label='Temporary Password'
          rules={[
            {required: true, message: 'Enter a password.'},
            {min: 8, message: 'Password must be at least 8 characters.'},
          ]}
        >
          <Input.Password placeholder='Minimum 8 characters' />
        </Form.Item>

        <div className='flex justify-end gap-2 pt-2'>
          <Button onClick={handleClose} disabled={loading}>
            Cancel
          </Button>
          <Button type='primary' htmlType='submit' loading={loading}>
            Create Admin
          </Button>
        </div>
      </Form>
    </Modal>
  );
}

export default CreateTenantAdminModal;
