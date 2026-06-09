import React from 'react';
import {Navigate} from 'react-router-dom';
import {
  STUDENT_ROUTES,
  TEACHER_ROUTES,
} from '../constants/routes';
import {PlaceholderPage} from './routePlaceholders';
import EducatorPage from '../features/teacher/DashboardPage';
import CoursesPage from '../features/teacher/CoursesPage';
import CourseNewPage from '../features/teacher/CourseNewPage';
import CourseEditPage from '../features/teacher/CourseEditPage';
import CourseBuilderPage from '../features/teacher/CourseBuilderPage';
import LessonEditorPage from '../features/teacher/LessonEditorPage';
import QuizBuilderPage from '../features/teacher/QuizBuilderPage';
import CourseStudentsPage from '../features/teacher/CourseStudentsPage';
import CourseAnnouncementsPage from '../features/teacher/CourseAnnouncementsPage';
import QuizAttemptsPage from '../features/teacher/QuizAttemptsPage';
import UserPage from '../features/student/DashboardPage';
import StudentHomePage from '../features/student/HomePage';
import StudentCoursesPage from '../features/student/CoursesPage';
import CourseDetailPage from '../features/student/CourseDetailPage';
import ProgressPage from '../features/student/ProgressPage';
import LearnPage from '../features/student/LearnPage';
import QuizAttemptPage from '../features/student/QuizAttemptPage';
import QuizResultPage from '../features/student/QuizResultPage';
import CertificatesPage from '../features/student/CertificatesPage';

const page = (eyebrow, title, description) => (
  <PlaceholderPage eyebrow={eyebrow} title={title} description={description} />
);

export const teacherRoutes = [
  {
    path: TEACHER_ROUTES.ROOT,
    element: <Navigate to={TEACHER_ROUTES.DASHBOARD} replace />,
  },
  {
    path: TEACHER_ROUTES.DASHBOARD,
    element: <EducatorPage />,
  },
  {
    path: TEACHER_ROUTES.COURSES,
    element: <CoursesPage />,
  },
  {
    path: TEACHER_ROUTES.COURSE_NEW,
    element: <CourseNewPage />,
  },
  {
    path: TEACHER_ROUTES.COURSE_EDIT,
    element: <CourseEditPage />,
  },
  {
    path: TEACHER_ROUTES.COURSE_BUILD,
    element: <CourseBuilderPage />,
  },
  {
    path: TEACHER_ROUTES.LESSON_EDIT,
    element: <LessonEditorPage />,
  },
  {
    path: TEACHER_ROUTES.COURSE_QUIZZES,
    element: <QuizBuilderPage />,
  },
  {
    path: TEACHER_ROUTES.COURSE_STUDENTS,
    element: <CourseStudentsPage />,
  },
  {
    path: TEACHER_ROUTES.COURSE_ANNOUNCEMENTS,
    element: <CourseAnnouncementsPage />,
  },
  {
    path: TEACHER_ROUTES.QUIZ_ATTEMPTS,
    element: <QuizAttemptsPage />,
  },
  {
    path: TEACHER_ROUTES.PROFILE,
    element: page('Teacher', 'Profile', 'Update your teacher profile.'),
  },
];


export const studentRoutes = [
  {
    path: STUDENT_ROUTES.ROOT,
    element: <StudentHomePage />,
  },
  {
    path: STUDENT_ROUTES.DASHBOARD,
    element: <UserPage />,
  },
  {
    path: STUDENT_ROUTES.COURSES,
    element: <StudentCoursesPage />,
  },
  {
    path: STUDENT_ROUTES.COURSE_DETAIL,
    element: <CourseDetailPage />,
  },
  {
    path: STUDENT_ROUTES.COURSE_LEARN,
    element: <LearnPage />,
  },
  {
    path: STUDENT_ROUTES.LESSON_LEARN,
    element: <LearnPage />,
  },
  {
    path: STUDENT_ROUTES.QUIZ_ATTEMPT,
    element: <QuizAttemptPage />,
  },
  {
    path: STUDENT_ROUTES.QUIZ_RESULT,
    element: <QuizResultPage />,
  },
  {
    path: STUDENT_ROUTES.PROGRESS,
    element: <ProgressPage />,
  },
  {
    path: STUDENT_ROUTES.CERTIFICATES,
    element: <CertificatesPage />,
  },
  {
    path: STUDENT_ROUTES.PROFILE,
    element: page('Student', 'Profile', 'Update your learner profile.'),
  },
];
