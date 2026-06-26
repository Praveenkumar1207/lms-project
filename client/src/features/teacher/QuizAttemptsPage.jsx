import React, {useEffect, useState, useCallback} from 'react';
import {useParams, useNavigate} from 'react-router-dom';
import {Button, Spin, Table, Tag, Card, message} from 'antd';
import {ArrowLeftOutlined, TrophyOutlined, EditOutlined, EyeOutlined} from '@ant-design/icons';
import {TEACHER_ROUTES} from '../../constants/routes';
import {listQuizAttempts, getQuiz} from '../../services/quizService';
import GradeAttemptModal from './components/GradeAttemptModal';

function QuizAttemptsPage() {
  const {quizId} = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [gradingModalOpen, setGradingModalOpen] = useState(false);
  const [gradingAttempt, setGradingAttempt] = useState(null);

  const loadData = useCallback(async () => {
    try {
      const [quizRes, attemptsRes] = await Promise.all([
        getQuiz(quizId),
        listQuizAttempts(quizId),
      ]);

      const quizData = quizRes?.data ?? quizRes;
      setQuiz(quizData.quiz || quizData);
      setQuestions(quizData.questions || []);

      const attemptsData = attemptsRes?.data ?? attemptsRes ?? [];
      setAttempts(attemptsData);
    } catch (err) {
      console.error(err);
      message.error('Failed to load quiz attempts.');
    } finally {
      setLoading(false);
    }
  }, [quizId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, [loadData]);

  const handleOpenGrading = (attempt) => {
    setGradingAttempt(attempt);
    setGradingModalOpen(true);
  };

  const handleGradingSuccess = () => {
    setGradingModalOpen(false);
    setGradingAttempt(null);
    loadData();
  };

  const columns = [
    {
      title: 'Student',
      dataIndex: 'studentId',
      key: 'student',
      render: (student) => {
        const name = student?.name || 'Unknown Student';
        const email = student?.email || '—';
        return (
          <div className="flex flex-col">
            <span className="font-semibold text-text1 text-sm">{name}</span>
            <span className="text-xs text-text3">{email}</span>
          </div>
        );
      },
    },
    {
      title: 'Score',
      dataIndex: 'scorePercent',
      key: 'score',
      width: 140,
      render: (score, record) => (
        <span className="font-mono text-sm text-text2">
          {record.status === 'grading' ? '—' : `${score}%`}
          <span className="text-xs text-text3 block mt-0.5">
            ({record.earnedMarks ?? 0} / {record.totalMarks} Pts)
          </span>
        </span>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 130,
      render: (status) => {
        let color = 'default';
        let label = 'Submitted';
        if (status === 'graded') {
          color = 'success';
          label = 'Graded';
        } else if (status === 'grading') {
          color = 'warning';
          label = 'Pending Review';
        }
        return (
          <Tag color={color} className="font-mono text-xs uppercase m-0">
            {label}
          </Tag>
        );
      },
    },
    {
      title: 'Outcome',
      dataIndex: 'isPassed',
      key: 'isPassed',
      width: 130,
      render: (isPassed, record) => {
        if (record.status === 'grading') {
          return <span className="text-xs text-text3">—</span>;
        }
        return (
          <Tag color={isPassed ? 'green' : 'red'} className="font-mono text-[10px] uppercase font-bold m-0">
            {isPassed ? 'Passed' : 'Failed'}
          </Tag>
        );
      },
    },
    {
      title: 'Submitted At',
      dataIndex: 'submittedAt',
      key: 'submittedAt',
      width: 160,
      render: (date) => (
        <span className="text-xs text-text2 font-mono">
          {new Date(date).toLocaleString()}
        </span>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 140,
      render: (_, record) => {
        const needsGrading = record.status === 'grading' || record.status === 'submitted';
        const hasShortAnswers = record.answers?.some(
            (ans) => {
              const q = questions.find((qItem) => qItem._id === ans.questionId);
              return q?.type === 'short_answer';
            },
        );

        return (
          <div className="flex gap-2">
            {needsGrading && hasShortAnswers ? (
              <Button
                type="primary"
                size="small"
                icon={<EditOutlined />}
                onClick={() => handleOpenGrading(record)}
                className="rounded text-xs flex items-center justify-center gap-1"
              >
                Grade
              </Button>
            ) : (
              <Button
                type="default"
                size="small"
                icon={<EyeOutlined />}
                onClick={() => handleOpenGrading(record)}
                className="rounded text-xs flex items-center justify-center gap-1"
              >
                Review
              </Button>
            )}
          </div>
        );
      },
    },
  ];

  if (loading) {
    return (
      <div className="flex h-[60vh] w-full items-center justify-center">
        <Spin size="large" tip="Loading attempts list..." />
      </div>
    );
  }

  const courseId = quiz?.courseId;

  return (
    <div className="flex flex-col gap-6 w-full max-w-5xl mx-auto text-left pb-12">
      {
        // Header
      }
      <div className="flex items-center gap-3">
        <Button
          type="text"
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate(TEACHER_ROUTES.COURSE_QUIZZES.replace(':courseId', courseId))}
          className="text-text2 hover:text-primary h-10 w-10 rounded-sm bg-surface border border-border"
        />
        <div>
          <h1 className="text-xl font-bold text-text1 leading-tight">Quiz Submissions</h1>
          <p className="text-xs text-text3 mt-0.5">
            <TrophyOutlined className="mr-1" />
            {quiz?.title} · {attempts.length} Attempt{attempts.length !== 1 ? 's' : ''}
          </p>
        </div>
      </div>

      <Card className="border-border bg-surface rounded-lg">
        <Table
          dataSource={attempts}
          columns={columns}
          rowKey="_id"
          pagination={{pageSize: 15}}
          locale={{emptyText: 'No student submissions recorded for this assessment.'}}
        />
      </Card>

      {
        // Manual Grading / Review Modal
      }
      {gradingAttempt && (
        <GradeAttemptModal
          open={gradingModalOpen}
          attempt={gradingAttempt}
          questions={questions}
          onCancel={() => setGradingModalOpen(false)}
          onSuccess={handleGradingSuccess}
        />
      )}
    </div>
  );
}

export default QuizAttemptsPage;
