import React, {useEffect} from 'react';
import {Modal, Form, Input} from 'antd';

function AnnouncementModal({open, onCancel, onSubmit, editing, loading}) {
  const [form] = Form.useForm();

  useEffect(() => {
    const init = async () => {
      await Promise.resolve();
      if (open) {
        if (editing) {
          form.setFieldsValue({
            title: editing.title,
            body: editing.body || editing.message || '',
          });
        } else {
          form.resetFields();
        }
      }
    };
    init();
  }, [open, editing, form]);

  const handleOk = () => {
    form.validateFields().then((values) => {
      onSubmit(values);
    }).catch(console.error);
  };

  return (
    <Modal
      open={open}
      title={editing ? 'Edit Announcement' : 'Post Announcement'}
      okText={editing ? 'Save Changes' : 'Post'}
      cancelText="Cancel"
      onOk={handleOk}
      onCancel={() => {
        onCancel();
        form.resetFields();
      }}
      confirmLoading={loading}
      width={540}
    >
      <Form scrollToFirstError
        form={form}
        layout="vertical"
        requiredMark={false}
        className="mt-4"
      >
        <Form.Item
          name="title"
          label="Title"
          rules={[{required: true, message: 'Announcement title is required'}]}
        >
          <Input
            placeholder="e.g. Assignment Deadline Extended"
            className="rounded-md"
          />
        </Form.Item>
        <Form.Item
          name="body"
          label="Message"
          rules={[{required: true, message: 'Message body is required'}]}
        >
          <Input.TextArea
            placeholder="Write your announcement message here..."
            rows={5}
            className="rounded-md"
          />
        </Form.Item>
      </Form>
    </Modal>
  );
}

export default AnnouncementModal;
