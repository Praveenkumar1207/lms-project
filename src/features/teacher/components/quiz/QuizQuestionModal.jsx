import React, {useEffect} from 'react';
import {Modal, Form, Input, Select, InputNumber} from 'antd';

const OPTION_LABELS = ['A', 'B', 'C', 'D'];

function QuizQuestionModal({open, onCancel, onSubmit, editing, loading}) {
  const [form] = Form.useForm();

  useEffect(() => {
    const init = async () => {
      await Promise.resolve();
      if (open) {
        if (editing) {
          const correctIdx = editing.options?.findIndex(
              (o) => o.label === editing.correctOption,
          );
          form.setFieldsValue({
            questionText: editing.text,
            options: editing.options?.map((o) => o.text || o) ?? ['', '', '', ''],
            correctIndex: correctIdx !== -1 ? correctIdx : 0,
            points: editing.marks || 1,
          });
        } else {
          form.resetFields();
          form.setFieldsValue({options: ['', '', '', ''], correctIndex: 0, points: 1});
        }
      }
    };
    init();
  }, [open, editing, form]);

  const handleOk = () => {
    form.validateFields().then((values) => {
      const formattedOptions = values.options.map((text, i) => ({
        label: OPTION_LABELS[i],
        text: text || '',
      }));
      onSubmit({
        text: values.questionText,
        options: formattedOptions,
        correctOption: OPTION_LABELS[values.correctIndex],
        marks: values.points,
        type: 'mcq',
      });
    }).catch(console.error);
  };

  return (
    <Modal
      open={open}
      title={editing ? 'Edit Question' : 'Add MCQ Question'}
      okText={editing ? 'Save Changes' : 'Add Question'}
      cancelText="Cancel"
      onCancel={onCancel}
      onOk={handleOk}
      confirmLoading={loading}
      className="dark-theme-modal"
      width={560}
    >
      <Form scrollToFirstError
        form={form}
        layout="vertical"
        requiredMark={false}
        className="mt-4"
      >
        <Form.Item
          name="questionText"
          label="Question"
          rules={[{required: true, message: 'Question text is required'}]}
        >
          <Input.TextArea
            placeholder="e.g. What is the output of console.log(typeof null)?"
            rows={3}
            className="rounded-md"
          />
        </Form.Item>

        <div className="flex flex-col gap-2 mb-4">
          <label className="text-xs font-medium text-text2">Answer Options</label>
          {OPTION_LABELS.map((label, i) => (
            <Form.Item
              key={i}
              name={['options', i]}
              rules={[{required: true, message: `Option ${label} is required`}]}
              className="m-0"
            >
              <Input
                prefix={<span className="text-text3 text-xs font-bold w-4">{label}</span>}
                placeholder={`Option ${label}`}
                className="rounded-md"
              />
            </Form.Item>
          ))}
        </div>

        <div className="flex gap-4">
          <Form.Item
            name="correctIndex"
            label="Correct Answer"
            rules={[{required: true}]}
            className="flex-1"
          >
            <Select
              options={OPTION_LABELS.map((l, i) => ({value: i, label: `Option ${l}`}))}
              className="rounded-md select-category-height"
            />
          </Form.Item>
          <Form.Item name="points" label="Points" className="w-24">
            <InputNumber min={1} max={10} className="w-full rounded-md" />
          </Form.Item>
        </div>
      </Form>
    </Modal>
  );
}

export default QuizQuestionModal;
