import {useCallback, useEffect, useState} from 'react';
import {Button, Card, Form, Input, Modal, Popconfirm, Space, Typography, message} from 'antd';
import {DeleteOutlined, PlusOutlined} from '@ant-design/icons';

import {
  createOrgAnnouncement,
  deleteOrgAnnouncement,
  listOrgAnnouncements,
} from '../../services/announcementService';
import PageHeader from '../shared/components/PageHeader';
import EmptyState from '../shared/components/EmptyState';

/**
 * TenantAdmin AnnouncementsPage
 *
 * Create and manage org-level announcements visible to all users in the tenant.
 */
function AnnouncementsPage() {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form] = Form.useForm();

  const fetchAnnouncements = useCallback(async () => {
    setLoading(true);
    try {
      const res = await listOrgAnnouncements();
      setAnnouncements(res.data ?? []);
    } catch {
      message.error('Failed to load announcements.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchAnnouncements();
  }, [fetchAnnouncements]);

  const handleCreate = async (values) => {
    setSubmitting(true);
    try {
      await createOrgAnnouncement(values);
      message.success('Announcement posted.');
      form.resetFields();
      setModalOpen(false);
      fetchAnnouncements();
    } catch (err) {
      message.error(err.response?.data?.message ?? 'Failed to post announcement.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (announcementId) => {
    try {
      await deleteOrgAnnouncement(announcementId);
      message.success('Announcement deleted.');
      fetchAnnouncements();
    } catch {
      message.error('Failed to delete.');
    }
  };

  return (
    <div className='flex flex-col gap-6'>
      <PageHeader
        title='Announcements'
        subtitle='Post organisation-wide notices to all teachers and students.'
        action={
          <Button type='primary' icon={<PlusOutlined />} onClick={() => setModalOpen(true)}>
            New Announcement
          </Button>
        }
      />

      {loading && (
        <Card loading className='border-border bg-surface shadow-sm' />
      )}

      {!loading && announcements.length === 0 && (
        <EmptyState
          title='No announcements yet'
          description='Post your first organisation-wide notice.'
          actionLabel='New Announcement'
          onAction={() => setModalOpen(true)}
        />
      )}

      {!loading && announcements.map((a) => (
        <Card
          key={a._id}
          className='border-border bg-surface shadow-sm'
          extra={
            <Popconfirm
              title='Delete this announcement?'
              onConfirm={() => handleDelete(a._id)}
              okText='Delete'
              okButtonProps={{danger: true}}
            >
              <Button type='text' danger icon={<DeleteOutlined />} />
            </Popconfirm>
          }
          title={<span className='font-semibold text-text1'>{a.title}</span>}
        >
          <Typography.Paragraph className='mb-0 text-text2'>
            {a.body}
          </Typography.Paragraph>
          <Typography.Text className='mt-2 block text-xs text-text3'>
            Posted {new Date(a.createdAt).toLocaleDateString()}
          </Typography.Text>
        </Card>
      ))}

      <Modal
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        title='New Announcement'
        footer={null}
        destroyOnClose
      >
        <Form form={form} layout='vertical' onFinish={handleCreate} className='mt-4'>
          <Form.Item
            name='title'
            label='Title'
            rules={[{required: true, message: 'Enter a title.'}]}
          >
            <Input placeholder='Important notice' />
          </Form.Item>
          <Form.Item
            name='body'
            label='Message'
            rules={[{required: true, message: 'Enter the announcement body.'}]}
          >
            <Input.TextArea rows={5} placeholder='Write your message here...' />
          </Form.Item>
          <div className='flex justify-end gap-2 pt-2'>
            <Button onClick={() => setModalOpen(false)} disabled={submitting}>Cancel</Button>
            <Button type='primary' htmlType='submit' loading={submitting}>Post</Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
}

export default AnnouncementsPage;
