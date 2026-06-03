import {useState} from 'react';
import {Button, Form, Modal, Select, message} from 'antd';

import {bulkEnrol} from '../../../../services/enrolmentService';

const {Option} = Select;

/**
 * BulkEnrolModal
 *
 * Modal for TenantAdmin to enrol multiple students into a course at once.
 *
 * @param {boolean}  open         - Visibility
 * @param {Function} onClose      - Close handler
 * @param {Function} onSuccess    - Called after successful bulk-enrol
 * @param {Array}    courses      - Array of { _id, title } for dropdown
 * @param {Array}    students     - Array of { _id, name } for dropdown
 */
function BulkEnrolModal({open, onClose, onSuccess, courses = [], students = []}) {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (values) => {
    setLoading(true);
    try {
      await bulkEnrol({courseId: values.courseId, studentIds: values.studentIds});
      message.success(`${values.studentIds.length} student(s) enrolled successfully.`);
      form.resetFields();
      onSuccess?.();
    } catch (err) {
      message.error(err.response?.data?.message ?? 'Failed to bulk enrol.');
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
      title='Bulk Enrol Students'
      footer={null}
      destroyOnClose
      width={520}
    >
      <Form
        form={form}
        layout='vertical'
        onFinish={handleSubmit}
        className='mt-4'
      >
        <Form.Item
          name='courseId'
          label='Course'
          rules={[{required: true, message: 'Select a course.'}]}
        >
          <Select
            placeholder='Select course'
            showSearch
            optionFilterProp='children'
          >
            {courses.map((c) => (
              <Option key={c._id} value={c._id}>{c.title}</Option>
            ))}
          </Select>
        </Form.Item>

        <Form.Item
          name='studentIds'
          label='Students'
          rules={[{required: true, message: 'Select at least one student.'}]}
        >
          <Select
            mode='multiple'
            placeholder='Select students'
            showSearch
            optionFilterProp='children'
          >
            {students.map((s) => (
              <Option key={s._id} value={s._id}>{s.name}</Option>
            ))}
          </Select>
        </Form.Item>

        <div className='flex justify-end gap-2 pt-2'>
          <Button onClick={handleClose} disabled={loading}>Cancel</Button>
          <Button type='primary' htmlType='submit' loading={loading}>
            Enrol Selected
          </Button>
        </div>
      </Form>
    </Modal>
  );
}

export default BulkEnrolModal;
