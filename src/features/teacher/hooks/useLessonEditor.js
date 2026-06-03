import {useState, useEffect, useCallback} from 'react';
import {message} from 'antd';
import {getLesson, updateLesson} from '../../../services/lessonService';

export function useLessonEditor(courseId, moduleId, lessonId) {
  const [lesson, setLesson] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [videoFile, setVideoFile] = useState(null);
  const [textContent, setTextContent] = useState('');
  const [resources, setResources] = useState([]);

  const fetchLesson = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getLesson(courseId, moduleId, lessonId);
      const data = res?.data ?? res;
      setLesson(data);
      setTextContent(data.textContent || '');
      setResources(data.resources || []);
    } catch (err) {
      console.error(err);
      message.error('Failed to load lesson details.');
    } finally {
      setLoading(false);
    }
  }, [courseId, moduleId, lessonId]);

  useEffect(() => {
    const load = async () => {
      await Promise.resolve();
      if (courseId && moduleId && lessonId) {
        fetchLesson();
      }
    };
    load();
  }, [fetchLesson, courseId, moduleId, lessonId]);

  const handleSave = async () => {
    if (!lesson) return;
    setSaving(true);
    try {
      let payload;
      if (videoFile) {
        payload = new FormData();
        payload.append('title', lesson.title);
        payload.append('type', lesson.type);
        payload.append('textContent', textContent);
        payload.append('resources', JSON.stringify(resources));
        payload.append('video', videoFile);
      } else {
        payload = {
          title: lesson.title,
          type: lesson.type,
          textContent,
          resources,
        };
      }
      const res = await updateLesson(courseId, moduleId, lessonId, payload);
      const updated = res?.data ?? res;
      setLesson(updated);
      setVideoFile(null);
      message.success('Lesson content saved successfully.');
    } catch (err) {
      console.error(err);
      message.error(err?.message ?? 'Failed to save lesson content.');
    } finally {
      setSaving(false);
    }
  };

  const handleAddResource = (resource) => {
    setResources((prev) => [...prev, resource]);
  };

  const handleRemoveResource = (index) => {
    setResources((prev) => prev.filter((_, i) => i !== index));
  };

  return {
    lesson,
    loading,
    saving,
    videoFile,
    setVideoFile,
    textContent,
    setTextContent,
    resources,
    handleSave,
    handleAddResource,
    handleRemoveResource,
  };
}
