import {useState, useEffect, useCallback} from 'react';
import {message} from 'antd';
import {
  getQuizzes,
  createQuiz,
  deleteQuiz,
  publishQuiz,
  addQuestion,
  updateQuestion,
  deleteQuestion,
  getQuiz,
} from '../../../services/quizService';

export function useQuizBuilder(courseId) {
  const [quizzes, setQuizzes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeQuiz, setActiveQuiz] = useState(null);
  const [activeQuestions, setActiveQuestions] = useState([]);
  const [questionModal, setQuestionModal] = useState({open: false, editing: null});
  const [submitting, setSubmitting] = useState(false);

  const fetchQuizzes = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getQuizzes(courseId);
      setQuizzes(res?.data ?? res ?? []);
    } catch (err) {
      console.error(err);
      message.error('Failed to load quizzes.');
    } finally {
      setLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    const load = async () => {
      await Promise.resolve();
      fetchQuizzes();
    };
    load();
  }, [fetchQuizzes]);

  const loadQuizDetails = async (quiz) => {
    try {
      const res = await getQuiz(quiz._id);
      const data = res?.data ?? res;
      setActiveQuiz(data.quiz || data);
      setActiveQuestions(data.questions || []);
    } catch (err) {
      console.error(err);
      message.error('Failed to load quiz details.');
    }
  };

  const handleSelectQuiz = (quiz) => {
    loadQuizDetails(quiz);
  };

  const handleCreateQuiz = async (data) => {
    setSubmitting(true);
    try {
      const payload = {
        ...data,
        passMark: parseInt(data.passMark || 60, 10),
      };
      const res = await createQuiz(courseId, payload);
      const created = res?.data ?? res;
      setQuizzes((prev) => [...prev, created]);
      message.success('Quiz created successfully.');
      await loadQuizDetails(created);
    } catch (err) {
      console.error(err);
      message.error(err?.message ?? 'Failed to create quiz.');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePublishQuiz = async (quizId) => {
    try {
      const res = await publishQuiz(quizId);
      const updated = res?.data ?? res;
      setActiveQuiz((prev) => ({...updated, totalQuestions: prev?.totalQuestions || 0}));
      setQuizzes((prev) => prev.map((q) => q._id === quizId ?
        {...updated, totalQuestions: q.totalQuestions || 0} : q));
      message.success('Quiz published successfully!');
    } catch (err) {
      console.error(err);
      message.error(err?.message ?? 'Failed to publish quiz.');
    }
  };

  const handleDeleteQuiz = async (quizId) => {
    try {
      await deleteQuiz(quizId);
      setQuizzes((prev) => prev.filter((q) => q._id !== quizId));
      if (activeQuiz?._id === quizId) {
        setActiveQuiz(null);
        setActiveQuestions([]);
      }
      message.success('Quiz deleted.');
    } catch (err) {
      console.error(err);
      message.error('Failed to delete quiz.');
    }
  };

  const handleQuestionSubmit = async (values) => {
    if (!activeQuiz) return;
    setSubmitting(true);
    try {
      if (questionModal.editing) {
        const res = await updateQuestion(activeQuiz._id, questionModal.editing._id, values);
        const updated = res?.data ?? res;
        setActiveQuestions((prev) => prev.map((q) => q._id === updated._id ? updated : q));
        message.success('Question updated.');
      } else {
        const res = await addQuestion(activeQuiz._id, values);
        const created = res?.data ?? res;
        setActiveQuestions((prev) => [...prev, created]);
        setQuizzes((prev) => prev.map((q) => q._id === activeQuiz._id ?
          {...q, totalQuestions: (q.totalQuestions || 0) + 1} :
          q));
        message.success('Question added.');
      }
      setQuestionModal({open: false, editing: null});
    } catch (err) {
      console.error(err);
      message.error(err?.message ?? 'Failed to save question.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteQuestion = async (questionId) => {
    if (!activeQuiz) return;
    try {
      await deleteQuestion(activeQuiz._id, questionId);
      setActiveQuestions((prev) => prev.filter((q) => q._id !== questionId));
      setQuizzes((prev) => prev.map((q) => q._id === activeQuiz._id ?
        {...q, totalQuestions: Math.max(0, (q.totalQuestions || 0) - 1)} :
        q));
      message.success('Question deleted.');
    } catch (err) {
      console.error(err);
      message.error('Failed to delete question.');
    }
  };

  return {
    quizzes,
    loading,
    activeQuiz,
    activeQuestions,
    questionModal,
    submitting,
    setQuestionModal,
    handleSelectQuiz,
    handleCreateQuiz,
    handlePublishQuiz,
    handleDeleteQuiz,
    handleQuestionSubmit,
    handleDeleteQuestion,
  };
}
