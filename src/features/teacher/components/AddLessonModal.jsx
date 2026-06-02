import React, {useEffect} from 'react';
import {Modal, Form, Input, Select, Switch} from 'antd';

function AddLessonModal({open, onCancel, onSubmit, lessonObj, loading}) {
  const [form] = Form.useForm();

  useEffect(() => {
    if (open) {
      if (lessonObj) {
        form.setFieldsValue({
          title: lessonObj.title,
          type: lessonObj.type,
          isFreePreview: !!lessonObj.isFreePreview,
        });
      } else {
        form.resetFields();
      }
    }
  }, [open, lessonObj, form]);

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
      title={lessonObj ? 'Edit Lesson Settings' : 'Add New Lesson'}
      okText={lessonObj ? 'Save Changes' : 'Add Lesson'}
      cancelText="Cancel"
      onCancel={onCancel}
      onOk={handleOk}
      confirmLoading={loading}
      className="dark-theme-modal"
    >
      <Form
        form={form}
        layout="vertical"
        name="lessonForm"
        initialValues={{title: '', type: 'text', isFreePreview: false}}
        className="mt-4"
        requiredMark={false}
      >
        <Form.Item
          name="title"
          label="Lesson Title"
          rules={[
            {required: true, message: 'Please enter a lesson title'},
            {min: 2, message: 'Title must be at least 2 characters'},
            {max: 150, message: 'Title cannot exceed 150 characters'},
          ]}
        >
          <Input placeholder="e.g. Setting Up the Development Workspace" className="rounded-md" />
        </Form.Item>

        <Form.Item
          name="type"
          label="Lesson Type"
          rules={[{required: true, message: 'Please select a lesson type'}]}
        >
          <Select
            placeholder="Select type"
            className="rounded-md select-category-height"
            options={[
              {value: 'text', label: 'Text Page'},
              {value: 'video', label: 'Video Lecture'},
              {value: 'resource', label: 'Resource Download'},
              {value: 'mixed', label: 'Mixed Material'},
            ]}
          />
        </Form.Item>

        <Form.Item
          name="isFreePreview"
          label="Free Preview"
          valuePropName="checked"
          help="Allow students to view this lesson before enrolling in the course."
          className="border border-border p-3.5 rounded-lg bg-surface2 mt-2"
        >
          <Switch />
        </Form.Item>
      </Form>
    </Modal>
  );
}

export default AddLessonModal;
