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
      <Form form={form} layout="vertical" className="mt-4">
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
        <Form.Item name="passingScore" label="Passing Score (%)">
          <Input type="number" min={0} max={100} defaultValue={60} className="rounded-md" />
        </Form.Item>
      </Form>
    </Modal>
  );
}

export default NewQuizModal;
