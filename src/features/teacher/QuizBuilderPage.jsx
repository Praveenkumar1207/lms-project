import React, {useState} from 'react';
import {useParams, useNavigate} from 'react-router-dom';
import {Button, Spin, Popconfirm} from 'antd';
import {
  ArrowLeftOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  CheckCircleOutlined,
  TrophyOutlined,
} from '@ant-design/icons';
import {TEACHER_ROUTES} from '../../constants/routes';
import {useQuizBuilder} from '../../hooks/useQuizBuilder';
import QuizCard from './components/quiz/QuizCard';
import QuizQuestionModal from './components/quiz/QuizQuestionModal';
import NewQuizModal from './components/quiz/NewQuizModal';
import CourseNavigationTabs from './components/builder/CourseNavigationTabs';

function QuizBuilderPage() {
  const {courseId} = useParams();
  const navigate = useNavigate();
  const [newQuizModal, setNewQuizModal] = useState(false);

  const {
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
  } = useQuizBuilder(courseId);

  const handleQuizSubmit = (values) => {
    handleCreateQuiz(values);
    setNewQuizModal(false);
  };

  if (loading) {
    return (
      <div className="flex h-[60vh] w-full items-center justify-center">
        <Spin size="large" tip="Loading quizzes..." />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full max-w-6xl mx-auto">
      {
        // Header
      }
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate(TEACHER_ROUTES.COURSES)}
            className="text-text2 hover:text-primary h-10 w-10 rounded-sm bg-surface border border-border"
          />
          <div>
            <h1 className="text-xl font-bold text-text1 leading-tight">Quiz Builder</h1>
            <p className="text-xs text-text3 mt-0.5">{quizzes.length} quiz{quizzes.length !== 1 ? 'zes' : ''}</p>
          </div>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setNewQuizModal(true)}
          className="rounded-md h-10 px-5"
        >
          New Quiz
        </Button>
      </div>

      <CourseNavigationTabs courseId={courseId} activeTab="quizzes" />

      {
        // Two-panel layout
      }
      <div className="flex gap-5 flex-col lg:flex-row">
        {
          // Left: Quiz list
        }
        <div className="w-full lg:w-80 flex-shrink-0 flex flex-col gap-3">
          {quizzes.length === 0 ? (
            <div className={
              'flex flex-col items-center justify-center py-12 ' +
              'text-center border border-border rounded-lg bg-surface'
            }>
              <CheckCircleOutlined className="text-3xl text-text3 mb-2" />
              <p className="text-sm text-text3 m-0">No quizzes yet.</p>
              <p className="text-xs text-text3 m-0 mt-1">Click "New Quiz" to create one.</p>
            </div>
          ) : quizzes.map((q) => (
            <QuizCard
              key={q._id}
              quiz={q}
              isActive={activeQuiz?._id === q._id}
              onSelect={() => handleSelectQuiz(q)}
              onPublish={() => handlePublishQuiz(q._id)}
              onDelete={() => handleDeleteQuiz(q._id)}
              onViewAttempts={() => navigate(TEACHER_ROUTES.QUIZ_ATTEMPTS.replace(':quizId', q._id))}
            />
          ))}
        </div>

        {
          // Right: Question editor
        }
        <div className="flex-1 border border-border rounded-lg bg-surface min-h-[300px]">
          {activeQuiz ? (
            <div className="flex flex-col h-full">
              <div className="flex items-center justify-between px-5 py-4 border-b border-border">
                <div>
                  <h2 className="text-sm font-bold text-text1 m-0">{activeQuiz.title}</h2>
                  <p className="text-[11px] text-text3 m-0 mt-0.5">{activeQuestions.length} questions</p>
                </div>
                <div className="flex gap-2">
                  {activeQuiz.isPublished && (
                    <Button
                      icon={<TrophyOutlined />}
                      size="small"
                      onClick={() => navigate(TEACHER_ROUTES.QUIZ_ATTEMPTS.replace(':quizId', activeQuiz._id))}
                      className="rounded border-border text-text2 flex items-center gap-1"
                    >
                      Submissions
                    </Button>
                  )}
                  <Button
                    icon={<PlusOutlined />}
                    size="small"
                    onClick={() => setQuestionModal({open: true, editing: null})}
                    className="rounded border-border text-text2"
                  >
                    Add Question
                  </Button>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
                {activeQuestions.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 text-center">
                    <p className="text-sm text-text3 m-0">No questions yet.</p>
                    <p className="text-xs text-text3 m-0 mt-1">Click "Add Question" above.</p>
                  </div>
                ) : activeQuestions.map((q, idx) => (
                  <div key={q._id} className="quiz-question-card">
                    <div className="flex items-start justify-between gap-3">
                      <p className="text-sm text-text1 m-0 font-medium flex-1">
                        <span className="text-text3 mr-2">{idx + 1}.</span>
                        {q.text}
                      </p>
                      <div className="flex gap-1 flex-shrink-0">
                        <Button type="text" size="small" icon={<EditOutlined />}
                          className="text-text3 hover:text-primary h-6 w-6"
                          onClick={() => setQuestionModal({open: true, editing: q})} />
                        <Popconfirm title="Delete this question?" onConfirm={() => handleDeleteQuestion(q._id)}
                          okText="Delete" okButtonProps={{danger: true}}>
                          <Button type="text" size="small" danger icon={<DeleteOutlined />} className="h-6 w-6" />
                        </Popconfirm>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5 mt-2.5">
                      {(q.options || []).map((opt, oi) => (
                        <div key={oi} className={
                          'text-xs px-2 py-1 rounded border ' +
                          (opt.label === q.correctOption ?
                            'border-success/40 bg-success/10 text-success' :
                            'border-border/40 text-text3')
                        }>
                          {opt.label}. {opt.text}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-full py-20 text-center">
              <p className="text-sm text-text3 m-0">Select a quiz to view its questions.</p>
            </div>
          )}
        </div>
      </div>

      {
        // New Quiz Modal
      }
      <NewQuizModal
        open={newQuizModal}
        loading={submitting}
        onSubmit={handleQuizSubmit}
        onCancel={() => setNewQuizModal(false)}
      />

      {
        // Add/Edit Question Modal
      }
      <QuizQuestionModal
        open={questionModal.open}
        editing={questionModal.editing}
        loading={submitting}
        onCancel={() => setQuestionModal({open: false, editing: null})}
        onSubmit={handleQuestionSubmit}
      />
    </div>
  );
}

export default QuizBuilderPage;
