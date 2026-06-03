import {useState, useEffect, useCallback} from 'react';
import {message} from 'antd';
import {
  getLessons,
  createLesson,
  updateLesson,
  deleteLesson,
  reorderLessons,
} from '../../../services/lessonService';

export function useModuleLessons(courseId, moduleId, expanded) {
  const [lessons, setLessons] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingLesson, setEditingLesson] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchLessons = useCallback(async () => {
    setLoading(true);
    try {
      const response = await getLessons(courseId, moduleId);
      setLessons(response?.data ?? response ?? []);
    } catch (err) {
      console.error(err);
      message.error('Failed to load lessons.');
    } finally {
      setLoading(false);
    }
  }, [courseId, moduleId]);

  useEffect(() => {
    const load = async () => {
      await Promise.resolve();
      if (expanded) {
        fetchLessons();
      }
    };
    load();
  }, [expanded, fetchLessons]);

  const handleAddLesson = () => {
    setEditingLesson(null);
    setModalOpen(true);
  };

  const handleEditLesson = (lesson) => {
    setEditingLesson(lesson);
    setModalOpen(true);
  };

  const handleLessonSubmit = async (values) => {
    setSubmitting(true);
    try {
      let payload;
      if (values.video) {
        payload = new FormData();
        payload.append('title', values.title);
        payload.append('type', values.type);
        payload.append('isFreePreview', String(!!values.isFreePreview));
        payload.append('video', values.video);
      } else {
        payload = {
          title: values.title,
          type: values.type,
          isFreePreview: !!values.isFreePreview,
        };
      }

      if (editingLesson) {
        const response = await updateLesson(courseId, moduleId, editingLesson._id, payload);
        const updated = response?.data ?? response;
        setLessons((prev) => prev.map((l) => (l._id === editingLesson._id ? updated : l)));
        message.success('Lesson updated successfully.');
      } else {
        if (values.video) {
          payload.append('order', String(lessons.length + 1));
        } else {
          payload.order = lessons.length + 1;
        }
        const response = await createLesson(courseId, moduleId, payload);
        const created = response?.data ?? response;
        setLessons((prev) => [...prev, created]);
        message.success('Lesson added successfully.');
      }
      setModalOpen(false);
    } catch (err) {
      console.error(err);
      message.error(err?.message ?? 'Failed to save lesson.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleLessonDelete = async (lessonId) => {
    try {
      await deleteLesson(courseId, moduleId, lessonId);
      setLessons((prev) => prev.filter((l) => l._id !== lessonId));
      message.success('Lesson deleted successfully.');
    } catch (err) {
      console.error(err);
      message.error('Failed to delete lesson.');
    }
  };

  const handleLessonMove = async (currentIndex, targetIndex) => {
    const list = [...lessons];
    const [moved] = list.splice(currentIndex, 1);
    list.splice(targetIndex, 0, moved);

    setLessons(list);

    try {
      const order = list.map((l) => l._id);
      await reorderLessons(courseId, moduleId, order);
    } catch (err) {
      console.error(err);
      message.error('Failed to save new lesson order.');
      fetchLessons();
    }
  };

  return {
    lessons,
    loading,
    modalOpen,
    editingLesson,
    submitting,
    setModalOpen,
    handleAddLesson,
    handleEditLesson,
    handleLessonSubmit,
    handleLessonDelete,
    handleLessonMove,
  };
}
