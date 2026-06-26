import React, {useEffect, useState} from 'react';
import {Modal, Form, Input, Select, Button, message} from 'antd';
import {UploadOutlined} from '@ant-design/icons';

function AddLessonModal({open, onCancel, onSubmit, lessonObj, loading}) {
  const [form] = Form.useForm();
  const [videoFile, setVideoFile] = useState(null);
  const lessonType = Form.useWatch('type', form);

  useEffect(() => {
    const initForm = async () => {
      await Promise.resolve();
      if (open) {
        setVideoFile(null);
        if (lessonObj) {
          form.setFieldsValue({
            title: lessonObj.title,
            type: lessonObj.type,
          });
        } else {
          form.resetFields();
        }
      }
    };
    initForm();
  }, [open, lessonObj, form]);

  const handleOk = () => {
    form.validateFields()
        .then((values) => {
          onSubmit({
            ...values,
            video: videoFile,
          });
        })
        .catch(() => {});
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      const isLt100M = file.size / 1024 / 1024 <= 100;
      if (!isLt100M) {
        message.error('Video file must be smaller than 100MB!');
        e.target.value = ''; // Reset the file input
        return;
      }
      setVideoFile(file);
    }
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
      <Form scrollToFirstError
        form={form}
        layout="vertical"
        name="lessonForm"
        initialValues={{title: '', type: 'text'}}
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
            ]}
          />
        </Form.Item>

        {lessonType === 'video' && (
          <div className="rounded-lg border border-border bg-surface2/50 my-3 overflow-hidden">
            <div className="px-4 py-2.5 border-b border-border/50 bg-surface3/20">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-text3">
                Video File
              </span>
            </div>
            <div className="p-4 flex flex-col gap-3">
              <input
                type="file"
                accept="video/*"
                onChange={handleFileChange}
                className="hidden"
                id="lesson-video-file-input"
              />
              <div className="flex items-center gap-3">
                <Button
                  icon={<UploadOutlined />}
                  onClick={() => document.getElementById('lesson-video-file-input').click()}
                  className="flex-shrink-0 bg-surface3 text-text1 border-border hover:border-primary"
                >
                  Choose File
                </Button>
                <span className={
                  'text-[12px] truncate flex-1 ' +
                  (videoFile ? 'text-primary font-medium' : 'text-text3')
                }>
                  {videoFile ? videoFile.name : 'No file chosen'}
                </span>
              </div>
              <p className="text-[10px] text-text3 m-0 leading-relaxed">
                MP4, WebM, Ogg — Max 100 MB. Upload triggers on Save.
              </p>
              {lessonObj?.videoUrl && !videoFile && (
                <div className="flex items-start gap-2 p-2.5 rounded-md bg-cyan-950/20 border border-cyan-900/30">
                  <span className="text-[10px] font-semibold text-cyan-400 flex-shrink-0 mt-0.5">
                    Current:
                  </span>
                  <a
                    href={lessonObj.videoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[11px] text-text3 hover:text-primary underline truncate"
                  >
                    {lessonObj.videoUrl}
                  </a>
                </div>
              )}
            </div>
          </div>
        )}


      </Form>
    </Modal>
  );
}

export default AddLessonModal;
