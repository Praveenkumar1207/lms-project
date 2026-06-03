import {useState, useEffect, useCallback} from 'react';
import {message} from 'antd';
import {
  getCourseAnnouncements,
  createCourseAnnouncement,
  updateAnnouncement,
  deleteAnnouncement,
} from '../../../services/announcementService';

export function useAnnouncements(courseId) {
  const [announcements, setAnnouncements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({open: false, editing: null});
  const [submitting, setSubmitting] = useState(false);

  const fetchAnnouncements = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getCourseAnnouncements(courseId);
      const data = res?.data ?? res ?? [];
      setAnnouncements(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      message.error('Failed to load announcements.');
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    const load = async () => {
      await Promise.resolve();
      if (courseId) {
        fetchAnnouncements();
      }
    };
    load();
  }, [fetchAnnouncements, courseId]);

  const handleSubmit = async (values) => {
    setSubmitting(true);
    try {
      const payload = {
        ...values,
        scope: 'course',
        courseId,
      };
      if (modal.editing) {
        const res = await updateAnnouncement(courseId, modal.editing._id, payload);
        const updated = res?.data ?? res;
        setAnnouncements((prev) => prev.map((a) => a._id === updated._id ? updated : a));
        message.success('Announcement updated.');
      } else {
        const res = await createCourseAnnouncement(courseId, payload);
        const created = res?.data ?? res;
        setAnnouncements((prev) => [created, ...prev]);
        message.success('Announcement posted to enrolled students.');
      }
      setModal({open: false, editing: null});
    } catch (err) {
      console.error(err);
      message.error(err?.message ?? 'Failed to save announcement.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteAnnouncement(courseId, id);
      setAnnouncements((prev) => prev.filter((a) => a._id !== id));
      message.success('Announcement deleted.');
    } catch (err) {
      console.error(err);
      message.error('Failed to delete announcement.');
    }
  };

  return {
    announcements,
    loading,
    modal,
    submitting,
    setModal,
    handleSubmit,
    handleDelete,
  };
}
