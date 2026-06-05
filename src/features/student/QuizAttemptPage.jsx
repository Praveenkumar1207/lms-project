import React, {useEffect, useState, useRef, useCallback} from 'react';
import {useParams, useNavigate} from 'react-router-dom';
import {Card, Button, Radio, Input, Spin, Modal, Tag, Progress, message} from 'antd';
import {ArrowLeftOutlined, HourglassOutlined, CheckCircleOutlined} from '@ant-design/icons';
import {getQuiz, submitAttempt} from '../../services/quizService';
import {getMyEnrolments} from '../../services/enrolmentService';

function QuizAttemptPage() {
  const {courseId, quizId} = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [enrolmentId, setEnrolmentId] = useState(null);
  const [loading, setLoading] = useState(true);

  const [activeIdx, setActiveIdx] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(null); // in seconds
  const [submitting, setSubmitting] = useState(false);

  const timerRef = useRef(null);
  const answersRef = useRef(answers);

  useEffect(() => {
    answersRef.current = answers;
  }, [answers]);

  const loadData = useCallback(async () => {
    try {
      const [quizRes, enrolRes] = await Promise.all([
        getQuiz(quizId),
        getMyEnrolments(),
      ]);

      const quizData = quizRes?.data ?? quizRes;
      setQuiz(quizData.quiz || quizData);
      setQuestions(quizData.questions || []);

      const enrolments = enrolRes?.data ?? enrolRes ?? [];
      const currentEnrol = enrolments.find(
          (e) => e.courseId?._id === courseId && e.status !== 'dropped',
      );

      if (!currentEnrol) {
        message.error('Active enrolment not found.');
        navigate(`/learn/courses/${courseId}`);
        return;
      }
      setEnrolmentId(currentEnrol._id);

      // Initialize time limit if set
      const timeLimitMin = quizData.quiz?.timeLimit || quizData.timeLimit || 0;
      if (timeLimitMin > 0) {
        setTimeLeft(timeLimitMin * 60);
      }
    } catch (err) {
      console.error(err);
      message.error('Failed to load quiz details.');
      navigate(`/learn/courses/${courseId}`);
    } finally {
      setLoading(false);
    }
  }, [courseId, quizId, navigate]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, [loadData]);

  // Handle countdown timer
  const handleSubmit = useCallback(async (isAuto = false) => {
    if (submitting) return;
    setSubmitting(true);
    if (timerRef.current) clearInterval(timerRef.current);

    try {
      const answersPayload = Object.values(answersRef.current);
      await submitAttempt(quizId, {
        enrolmentId,
        answers: answersPayload,
      });

      if (isAuto) {
        Modal.warning({
          title: 'Time Out!',
          content: 'Your time has expired. Your quiz answers have been submitted automatically.',
          okText: 'View Results',
          onOk: () => navigate(`/learn/courses/${courseId}/quiz/${quizId}/result`),
        });
      } else {
        message.success('Quiz submitted successfully!');
        navigate(`/learn/courses/${courseId}/quiz/${quizId}/result`);
      }
    } catch (err) {
      console.error(err);
      message.error(err?.response?.data?.message ?? 'Failed to submit quiz attempt.');
      setSubmitting(false);
    }
  }, [quizId, enrolmentId, courseId, navigate, submitting]);

  useEffect(() => {
    if (timeLeft === null) return;

    if (timeLeft <= 0) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      handleSubmit(true);
      return;
    }

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timeLeft, handleSubmit]);

  const handleSelectOption = (questionId, optionLabel) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: {
        questionId,
        selectedOption: optionLabel,
        selectedBool: null,
        textAnswer: '',
      },
    }));
  };

  const handleSelectBool = (questionId, value) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: {
        questionId,
        selectedOption: '',
        selectedBool: value,
        textAnswer: '',
      },
    }));
  };

  const handleTextAnswer = (questionId, value) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: {
        questionId,
        selectedOption: '',
        selectedBool: null,
        textAnswer: value,
      },
    }));
  };

  if (loading) {
    return (
      <div className="flex h-[70vh] w-full items-center justify-center bg-surface2">
        <Spin size="large" tip="Loading quiz attempt workspace..." />
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="flex h-[70vh] w-full flex-col items-center justify-center bg-surface2 text-center p-4">
        <h3 className="text-lg font-semibold text-text1">No questions registered in this quiz.</h3>
        <Button onClick={() => navigate(`/learn/courses/${courseId}`)} className="mt-4">
          Go Back
        </Button>
      </div>
    );
  }

  const activeQuestion = questions[activeIdx];
  const activeAnswer = answers[activeQuestion._id];

  // Formatting time limit helper
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Percent progress of time
  const maxTime = (quiz?.timeLimit || 0) * 60;
  const timePercent = maxTime > 0 ? (timeLeft / maxTime) * 100 : 100;
  const progressStatus = timePercent < 20 ? 'exception' : timePercent < 50 ? 'active' : 'normal';

  const confirmSubmit = () => {
    Modal.confirm({
      title: 'Submit Quiz Attempt',
      content: 'Are you sure you want to finish and submit your attempt now?',
      okText: 'Yes, Submit',
      cancelText: 'Cancel',
      onOk: () => handleSubmit(false),
    });
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-5xl mx-auto text-left pb-12">
      {
        // Header Panel
      }
      <div className={
        'flex flex-col md:flex-row md:items-center justify-between ' +
        'gap-4 bg-surface p-5 rounded-xl border border-border'
      }>
        <div className="flex items-center gap-3">
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate(`/learn/courses/${courseId}`)}
            className="text-text2 hover:text-primary h-9 w-9 rounded bg-surface2 border border-border"
          />
          <div>
            <h1 className="text-base font-bold text-text1 leading-tight">{quiz?.title}</h1>
            <p className="text-xs text-text3 mt-0.5">Attempting Course Assessment</p>
          </div>
        </div>

        {timeLeft !== null && (
          <div className="flex items-center gap-3 bg-surface2 border border-border py-2 px-4 rounded-lg">
            <HourglassOutlined className={timeLeft < 60 ? 'text-red-500 animate-spin' : 'text-primary'} />
            <div className="flex flex-col w-32">
              <div className="flex justify-between text-xs text-text2 font-semibold">
                <span>Time Left</span>
                <span className="font-mono">{formatTime(timeLeft)}</span>
              </div>
              <Progress
                percent={timePercent}
                showInfo={false}
                status={progressStatus}
                size="small"
                className="m-0 mt-1"
              />
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col lg:flex-row gap-5">
        {
          // Left: Active Question Panel
        }
        <div className="flex-1 flex flex-col gap-4">
          <Card
            className="border-border bg-surface shadow-sm rounded-xl min-h-[380px] flex flex-col"
            styles={{body: {display: 'flex', flexDirection: 'column', flex: 1}}}
          >
            {
              // Question Label and Points
            }
            <div className="flex justify-between items-center pb-3 border-b border-border/50">
              <span className="text-xs text-primary font-bold uppercase tracking-wider">
                Question {activeIdx + 1} of {questions.length}
              </span>
              <Tag color="blue" className="m-0 font-mono text-xs">
                {activeQuestion.marks || 1} {activeQuestion.marks === 1 ? 'Point' : 'Points'}
              </Tag>
            </div>

            {
              // Question Text
            }
            <div className="my-5 text-sm md:text-base font-medium text-text1 whitespace-pre-wrap">
              {activeQuestion.text}
            </div>

            {
              // Answer Controls
            }
            <div className="flex-1">
              {activeQuestion.type === 'mcq' && (
                <Radio.Group
                  value={activeAnswer?.selectedOption || ''}
                  onChange={(e) => handleSelectOption(activeQuestion._id, e.target.value)}
                  className="flex flex-col gap-3 w-full"
                >
                  {(activeQuestion.options || []).map((opt) => (
                    <Radio
                      key={opt._id || opt.label}
                      value={opt.label}
                      className={
                        'w-full p-4 rounded-xl border transition-all text-sm ' +
                        (activeAnswer?.selectedOption === opt.label ?
                          'border-primary bg-primary/5 text-primary' :
                          'border-border hover:border-border2 text-text2')
                      }
                    >
                      <span className="font-bold mr-2 text-text3">{opt.label}.</span>
                      {opt.text}
                    </Radio>
                  ))}
                </Radio.Group>
              )}

              {activeQuestion.type === 'true_false' && (
                <Radio.Group
                  value={activeAnswer?.selectedBool ?? ''}
                  onChange={(e) => handleSelectBool(activeQuestion._id, e.target.value)}
                  className="flex flex-col gap-3 w-full"
                >
                  <Radio
                    value={true}
                    className={
                      'w-full p-4 rounded-xl border transition-all text-sm ' +
                      (activeAnswer?.selectedBool === true ?
                        'border-primary bg-primary/5 text-primary' :
                        'border-border hover:border-border2 text-text2')
                    }
                  >
                    True
                  </Radio>
                  <Radio
                    value={false}
                    className={
                      'w-full p-4 rounded-xl border transition-all text-sm ' +
                      (activeAnswer?.selectedBool === false ?
                        'border-primary bg-primary/5 text-primary' :
                        'border-border hover:border-border2 text-text2')
                    }
                  >
                    False
                  </Radio>
                </Radio.Group>
              )}

              {activeQuestion.type === 'short_answer' && (
                <div className="flex flex-col gap-2">
                  <span className="text-xs text-text3 font-medium">Type your response below:</span>
                  <Input.TextArea
                    placeholder="Write your explanation answer here..."
                    value={activeAnswer?.textAnswer || ''}
                    onChange={(e) => handleTextAnswer(activeQuestion._id, e.target.value)}
                    rows={6}
                    maxLength={1000}
                    showCount
                    className="rounded-xl p-3"
                  />
                </div>
              )}
            </div>

            {
              // Prev/Next Buttons
            }
            <div className="flex justify-between items-center pt-5 border-t border-border/50 mt-5">
              <Button
                disabled={activeIdx === 0}
                onClick={() => setActiveIdx((prev) => prev - 1)}
                className="rounded-md"
              >
                Previous
              </Button>

              {activeIdx < questions.length - 1 ? (
                <Button
                  type="primary"
                  onClick={() => setActiveIdx((prev) => prev + 1)}
                  className="rounded-md px-5"
                >
                  Next Question
                </Button>
              ) : (
                <Button
                  type="primary"
                  icon={<CheckCircleOutlined />}
                  onClick={confirmSubmit}
                  loading={submitting}
                  className="rounded-md px-6 bg-emerald-600 hover:bg-emerald-500 border-none font-semibold"
                >
                  Finish Attempt
                </Button>
              )}
            </div>
          </Card>
        </div>

        {
          // Right: Question Navigation Panel
        }
        <div className="w-full lg:w-64 flex-shrink-0 flex flex-col gap-4">
          <Card
            title={<span className="text-xs uppercase font-bold tracking-wider text-text3">Navigation</span>}
            className="border-border bg-surface shadow-sm rounded-xl"
          >
            <div className="grid grid-cols-5 gap-2">
              {questions.map((q, idx) => {
                const isAnswered = answers[q._id] !== undefined &&
                  (answers[q._id].selectedOption ||
                   answers[q._id].selectedBool !== null ||
                   answers[q._id].textAnswer.trim().length > 0);
                const isActive = activeIdx === idx;

                let btnClass = 'h-9 w-9 p-0 flex items-center justify-center rounded font-mono text-xs ';
                if (isActive) {
                  btnClass += 'bg-primary text-dark font-bold border-primary';
                } else if (isAnswered) {
                  btnClass += 'bg-primary/10 text-primary border-primary/30';
                } else {
                  btnClass += 'bg-surface2 text-text3 border-border';
                }

                return (
                  <Button
                    key={q._id}
                    onClick={() => setActiveIdx(idx)}
                    className={btnClass}
                  >
                    {idx + 1}
                  </Button>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}

export default QuizAttemptPage;
