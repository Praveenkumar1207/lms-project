import {useState} from 'react';
import {Button, Form, Input, Modal, Select, message} from 'antd';
import api from '../../../../services/api';
import {API_PATHS} from '../../../../constants/api';

const {Option} = Select;

/**
 * TenantAdmin CreateUserModal
 *
 * Invites a new teacher or student to the current tenant.
 * The backend resolves tenantId from req.user automatically.
 */
function CreateUserModal({open, onClose, onSuccess}) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      const path = values.role === 'teacher' ? API_PATHS.TENANT.TEACHERS : API_PATHS.TENANT.STUDENTS;
      await api.post(path, values);
      message.success('User created successfully.');
      form.resetFields();
      onSuccess?.();
    } catch (err) {
      message.error(err.response?.data?.message ?? 'Failed to create user.');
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
      title='Invite User'
      footer={null}
      destroyOnClose
    >
      <Form
        form={form}
        layout='vertical'
        onFinish={handleSubmit}
        className='mt-4'
      >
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
          <Input placeholder='user@organisation.com' />
        </Form.Item>

        <Form.Item
          name='role'
          label='Role'
          rules={[{required: true, message: 'Select a role.'}]}
        >
          <Select placeholder='Select role'>
            <Option value='teacher'>Educator</Option>
            <Option value='student'>Student</Option>
          </Select>
        </Form.Item>

        <Form.Item
          name='password'
          label='Temporary Password'
          rules={[
            {required: true, message: 'Enter a password.'},
            {min: 8, message: 'Minimum 8 characters.'},
          ]}
        >
          <Input.Password placeholder='Minimum 8 characters' />
        </Form.Item>

        <div className='flex justify-end gap-2 pt-2'>
          <Button onClick={handleClose} disabled={loading}>Cancel</Button>
          <Button type='primary' htmlType='submit' loading={loading}>
            Create User
          </Button>
        </div>
      </Form>
    </Modal>
  );
}

export default CreateUserModal;
