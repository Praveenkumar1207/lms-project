import {Form, Input, Modal, Select, message} from 'antd';
import {useEffect, useState} from 'react';

import {updateTenant} from '../../../../services/superAdminService';

function EditTenantModal({isOpen, onClose, onSuccess, initialData}) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && initialData) {
      form.setFieldsValue({
        name: initialData.name,
        slug: initialData.slug,
        primaryContact: initialData.primaryContact,
        plan: initialData.plan,
      });
    }
  }, [isOpen, initialData, form]);

  const handleUpdate = async (values) => {
    setLoading(true);
    try {
      await updateTenant(initialData._id, values);
      message.success('Organization updated successfully');
      form.resetFields();
      onSuccess();
    } catch (error) {
      console.error(error);
      const errorMessage =
        error.response?.data?.message || 'Failed to update organization';
      message.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    form.resetFields();
    onClose();
  };

  return (
    <Modal
      title="Edit Organization"
      open={isOpen}
      onCancel={handleCancel}
      onOk={() => form.submit()}
      confirmLoading={loading}
      okText="Save Changes"
      cancelText="Cancel"
    >
      <Form scrollToFirstError
        form={form}
        layout="vertical"
        onFinish={handleUpdate}
        className="mt-4"
      >
        <Form.Item
          label="Organization Name"
          name="name"
          rules={[{required: true, message: 'Please enter the name'}]}
        >
          <Input placeholder="e.g. Acme Corp" />
        </Form.Item>

        <Form.Item
          label="Slug (URL identifier)"
          name="slug"
          rules={[
            {required: true, message: 'Please enter a slug'},
            {
              pattern: /^[a-z0-9-]+$/,
              message: 'Only lowercase letters, numbers, and hyphens allowed',
            },
          ]}
        >
          <Input placeholder="e.g. acme-corp" />
        </Form.Item>

        <Form.Item
          label="Primary Contact Email"
          name="primaryContact"
          rules={[
            {type: 'email', message: 'Please enter a valid email address'},
          ]}
        >
          <Input placeholder="admin@acmecorp.com" />
        </Form.Item>

        <Form.Item
          label="Subscription Plan"
          name="plan"
          rules={[{required: true}]}
        >
          <Select>
            <Select.Option value="free">Free</Select.Option>
            <Select.Option value="basic">Basic</Select.Option>
            <Select.Option value="pro">Pro</Select.Option>
          </Select>
        </Form.Item>
      </Form>
    </Modal>
  );
}

export default EditTenantModal;
