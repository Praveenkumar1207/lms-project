import React, {useEffect} from 'react';
import {Modal, Form, Input} from 'antd';

function AddModuleModal({open, onCancel, onSubmit, moduleObj, loading}) {
  const [form] = Form.useForm();

  useEffect(() => {
    if (open) {
      if (moduleObj) {
        form.setFieldsValue({
          title: moduleObj.title,
          description: moduleObj.description || '',
        });
      } else {
        form.resetFields();
      }
    }
  }, [open, moduleObj, form]);

  const handleOk = () => {
    form.validateFields()
        .then((values) => {
          onSubmit(values);
        })
        .catch((info) => {
          console.log('Validate Failed:', info);
        });
  };

  return (
    <Modal
      open={open}
      title={moduleObj ? 'Edit Module Details' : 'Add New Module'}
      okText={moduleObj ? 'Save Changes' : 'Create Module'}
      cancelText="Cancel"
      onCancel={onCancel}
      onOk={handleOk}
      confirmLoading={loading}
      className="dark-theme-modal"
    >
      <Form
        form={form}
        layout="vertical"
        name="moduleForm"
        initialValues={{title: '', description: ''}}
        className="mt-4"
        requiredMark={false}
      >
        <Form.Item
          name="title"
          label="Module Title"
          rules={[
            {required: true, message: 'Please enter a module title'},
            {min: 2, message: 'Title must be at least 2 characters'},
            {max: 100, message: 'Title cannot exceed 100 characters'},
          ]}
        >
          <Input placeholder="e.g. Getting Started & Basics" className="rounded-md" />
        </Form.Item>
        <Form.Item
          name="description"
          label="Description"
          rules={[{max: 500, message: 'Description cannot exceed 500 characters'}]}
        >
          <Input.TextArea
            placeholder="Briefly summarize what students will learn in this section..."
            rows={4}
            className="rounded-md"
          />
        </Form.Item>
      </Form>
    </Modal>
  );
}

export default AddModuleModal;
