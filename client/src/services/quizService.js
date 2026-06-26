import api from './api';
import {API_PATHS} from '../constants/api';

const quizPath = (courseId) =>
  API_PATHS.QUIZZES.COURSE_LIST.replace(':courseId', courseId);

const quizDetailPath = (quizId) =>
  API_PATHS.QUIZZES.DETAIL.replace(':quizId', quizId);

const questionPath = (quizId) =>
  API_PATHS.QUIZZES.QUESTIONS.replace(':quizId', quizId);

const questionDetailPath = (quizId, questionId) =>
  API_PATHS.QUIZZES.QUESTION_DETAIL
      .replace(':quizId', quizId)
      .replace(':questionId', questionId);

export const getQuizzes = (courseId) => api.get(quizPath(courseId));

export const createQuiz = (courseId, data) => api.post(quizPath(courseId), data);

export const getQuiz = (quizId, review = false) => {
  const path = review ? `${quizDetailPath(quizId)}?review=true` : quizDetailPath(quizId);
  return api.get(path);
};

export const updateQuiz = (quizId, data) => api.patch(quizDetailPath(quizId), data);

export const deleteQuiz = (quizId) => api.delete(quizDetailPath(quizId));

export const publishQuiz = (quizId) =>
  api.post(API_PATHS.QUIZZES.PUBLISH.replace(':quizId', quizId));

export const addQuestion = (quizId, data) => api.post(questionPath(quizId), data);

export const updateQuestion = (quizId, questionId, data) =>
  api.patch(questionDetailPath(quizId, questionId), data);

export const deleteQuestion = (quizId, questionId) =>
  api.delete(questionDetailPath(quizId, questionId));

export const submitAttempt = (quizId, data) =>
  api.post(`${API_PATHS.QUIZZES.DETAIL.replace(':quizId', quizId)}/attempt`, data);

export const getOwnQuizAttempt = (quizId) =>
  api.get(`${API_PATHS.QUIZZES.DETAIL.replace(':quizId', quizId)}/attempt/me`);

export const listQuizAttempts = (quizId) =>
  api.get(`${API_PATHS.QUIZZES.DETAIL.replace(':quizId', quizId)}/attempts`);

export const gradeShortAnswer = (quizId, attemptId, data) =>
  api.patch(`${API_PATHS.QUIZZES.DETAIL.replace(':quizId', quizId)}/attempts/${attemptId}/grade`, data);

