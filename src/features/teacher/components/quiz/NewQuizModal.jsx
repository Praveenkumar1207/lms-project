import React from 'react';
import {Modal, Form, Input} from 'antd';

function NewQuizModal({open, loading, onSubmit, onCancel}) {
  const [form] = Form.useForm();

  const handleOk = () => {
    form.validateFields().then((values) => {
      onSubmit(values);
      form.resetFields();
    }).catch(console.error);
  };

  const handleCancel = () => {
    form.resetFields();
    onCancel();
  };

  return (
    <Modal
      open={open}
      title="Create New Quiz"
      okText="Create Quiz"
      cancelText="Cancel"
      onOk={handleOk}
      onCancel={handleCancel}
      confirmLoading={loading}
    >
      <Form scrollToFirstError form={form} layout="vertical" className="mt-4">
        <Form.Item
          name="title"
          label="Quiz Title"
          rules={[{required: true, message: 'Title is required'}]}
        >
          <Input placeholder="e.g. Module 1 Assessment" className="rounded-md" />
        </Form.Item>
        <Form.Item name="description" label="Description (optional)">
          <Input.TextArea rows={3} placeholder="Brief description of this quiz..." className="rounded-md" />
        </Form.Item>
        <Form.Item
          name="passMark"
          label="Passing Score (%)"
          initialValue={60}
          rules={[
            {required: true, message: 'Passing score is required'},
            {
              validator: (_, value) => {
                const val = parseInt(value, 10);
                if (isNaN(val) || val < 0 || val > 100) {
                  return Promise.reject(new Error('Passing score must be between 0 and 100'));
                }
                return Promise.resolve();
              },
            },
          ]}
        >
          <Input type="number" min={0} max={100} className="rounded-md" />
        </Form.Item>
      </Form>
    </Modal>
  );
}

export default NewQuizModal;
