import {useState, useEffect, useCallback} from 'react';
import {message} from 'antd';
import {getCourse} from '../../../services/courseService';
import {
  getModules,
  createModule,
  updateModule,
  deleteModule,
  reorderModules,
} from '../../../services/moduleService';

export function useCourseBuilder(courseId) {
  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Modals state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingModule, setEditingModule] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const fetchBuilderData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [courseRes, modulesRes] = await Promise.all([
        getCourse(courseId),
        getModules(courseId),
      ]);
      setCourse(courseRes?.data ?? courseRes);
      setModules(modulesRes?.data ?? modulesRes ?? []);
    } catch (err) {
      console.error(err);
      setError(err?.message ?? 'Failed to load course builder data.');
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    let active = true;
    const loadBuilderData = async () => {
      await Promise.resolve();
      try {
        const [courseRes, modulesRes] = await Promise.all([
          getCourse(courseId),
          getModules(courseId),
        ]);
        if (active) {
          setCourse(courseRes?.data ?? courseRes);
          setModules(modulesRes?.data ?? modulesRes ?? []);
          setLoading(false);
        }
      } catch (err) {
        console.error(err);
        if (active) {
          setError(err?.message ?? 'Failed to load course builder data.');
          setLoading(false);
        }
      }
    };

    if (courseId) {
      loadBuilderData();
    }
    return () => {
      active = false;
    };
  }, [courseId]);

  const handleAddModule = () => {
    setEditingModule(null);
    setModalOpen(true);
  };

  const handleEditModule = (moduleObj) => {
    setEditingModule(moduleObj);
    setModalOpen(true);
  };

  const handleModalSubmit = async (values) => {
    setSubmitting(true);
    try {
      if (editingModule) {
        const response = await updateModule(courseId, editingModule._id, values);
        const updated = response?.data ?? response;
        setModules((prev) => prev.map((m) => (m._id === editingModule._id ? updated : m)));
        message.success('Module updated successfully.');
      } else {
        const response = await createModule(courseId, {
          ...values,
          order: modules.length + 1,
        });
        const created = response?.data ?? response;
        setModules((prev) => [...prev, created]);
        message.success('Module created successfully.');
      }
      setModalOpen(false);
    } catch (err) {
      console.error(err);
      message.error(err?.message ?? 'Failed to save module.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteModule = async (moduleId) => {
    try {
      await deleteModule(courseId, moduleId);
      setModules((prev) => prev.filter((m) => m._id !== moduleId));
      message.success('Module deleted successfully.');
    } catch (err) {
      console.error(err);
      message.error('Failed to delete module.');
    }
  };

  const handleModuleMove = async (currentIndex, targetIndex) => {
    const list = [...modules];
    const [moved] = list.splice(currentIndex, 1);
    list.splice(targetIndex, 0, moved);

    setModules(list);

    try {
      const order = list.map((m) => m._id);
      await reorderModules(courseId, order);
    } catch (err) {
      console.error(err);
      message.error('Failed to save new module order.');
      fetchBuilderData();
    }
  };

  return {
    course,
    modules,
    loading,
    error,
    modalOpen,
    editingModule,
    submitting,
    setModalOpen,
    fetchBuilderData,
    handleAddModule,
    handleEditModule,
    handleModalSubmit,
    handleDeleteModule,
    handleModuleMove,
  };
}
