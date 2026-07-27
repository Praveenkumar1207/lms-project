import React, {useEffect, useState, useCallback} from 'react';
import {useParams, useNavigate} from 'react-router-dom';
import {Card, Spin, Button, Tag, Divider} from 'antd';
import {
  ArrowLeftOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  TrophyOutlined,
} from '@ant-design/icons';
import {getQuiz, getOwnQuizAttempt} from '../../services/quizService';

function QuizResultPage() {
  const {courseId, quizId} = useParams();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [attempt, setAttempt] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const [quizRes, attemptRes] = await Promise.all([
        getQuiz(quizId, true),
        getOwnQuizAttempt(quizId),
      ]);

      const quizData = quizRes?.data ?? quizRes;
      setQuiz(quizData.quiz || quizData);
      setQuestions(quizData.questions || []);

      const attemptData = attemptRes?.data ?? attemptRes;
      setAttempt(attemptData);
    } catch (err) {
      console.error(err);
      // Attempt might not exist if they haven't finished yet
      setAttempt(null);
    } finally {
      setLoading(false);
    }
  }, [quizId]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadData();
  }, [loadData]);

  if (loading) {
    return (
      <div className="flex h-[70vh] w-full items-center justify-center bg-surface2">
        <Spin size="large" tip="Loading assessment feedback..." />
      </div>
    );
  }

  if (!attempt) {
    return (
      <div className="flex h-[70vh] w-full flex-col items-center justify-center bg-surface2 text-center p-4">
        <h3 className="text-lg font-semibold text-text1">No attempt records found for this quiz.</h3>
        <Button onClick={() => navigate(`/learn/courses/${courseId}`)} className="mt-4">
          Go Back
        </Button>
      </div>
    );
  }

  const isGraded = attempt.status === 'graded';
  const isGrading = attempt.status === 'grading' || attempt.status === 'submitted';
  const passed = attempt.isPassed;

  return (
    <div className="flex flex-col gap-6 w-full max-w-4xl mx-auto text-left pb-12">
      {
        // Header
      }
      <div className="flex items-center gap-3">
        <Button
          type="text"
          icon={<ArrowLeftOutlined />}
          onClick={() => navigate(`/learn/courses/${courseId}`)}
          className="text-text2 hover:text-primary h-9 w-9 rounded bg-surface border border-border"
        />
        <div>
          <h1 className="text-base font-bold text-text1 leading-tight">{quiz?.title}</h1>
          <p className="text-xs text-text3 mt-0.5">Quiz Submission Results</p>
        </div>
      </div>

      {
        // Score Summary Banner
      }
      <Card className="border-border bg-surface shadow-sm rounded-xl overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-2">
          <div className="flex items-center gap-4">
            <div className={
              'h-14 w-14 rounded-full bg-primary/10 border ' +
              'border-primary/20 flex items-center justify-center'
            }>
              <TrophyOutlined className="text-2xl text-primary" />
            </div>
            <div>
              <span className="text-xs text-text3 uppercase font-mono tracking-wider block">Your Performance</span>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="text-3xl font-extrabold text-text1">
                  {isGraded ? `${attempt.scorePercent}%` : '—'}
                </span>
                <span className="text-xs text-text3">
                  Score ({attempt.earnedMarks ?? 0} / {attempt.totalMarks} Points)
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col items-start md:items-end gap-1.5">
            <span className="text-xs text-text3 uppercase font-mono tracking-wider">Assessment Outcome</span>
            {isGrading ? (
              <Tag
                icon={<ClockCircleOutlined />}
                color="processing"
                className="m-0 uppercase font-semibold px-2.5 py-1"
              >
                Pending Review
              </Tag>
            ) : passed ? (
              <Tag icon={<CheckCircleOutlined />} color="success" className="m-0 uppercase font-semibold px-2.5 py-1">
                Passed Assessment
              </Tag>
            ) : (
              <Tag icon={<CloseCircleOutlined />} color="error" className="m-0 uppercase font-semibold px-2.5 py-1">
                Failed Assessment
              </Tag>
            )}
            <span className="text-[11px] text-text3">
              Minimum passing score: {quiz?.passMark}%
            </span>
          </div>
        </div>
      </Card>

      {
        // Details breakdown
      }
      <Card
        title={<span className="text-xs uppercase font-bold tracking-wider text-text3">Review Questions</span>}
        className="border-border bg-surface shadow-sm rounded-xl"
      >
        <div className="flex flex-col gap-6">
          {questions.map((q, idx) => {
            const ans = attempt.answers?.find((a) => a.questionId?.toString() === q._id?.toString());
            const correct = ans?.isCorrect;
            const pointsAwarded = ans?.marksAwarded;

            return (
              <div key={q._id} className="pb-6 border-b border-border/40 last:border-0 last:pb-0 flex flex-col gap-2.5">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-sm font-semibold text-text1 flex-1">
                    <span className="text-text3 mr-2">{idx + 1}.</span>
                    {q.text}
                  </span>
                  <div className="flex items-center gap-2">
                    {ans?.marksAwarded !== null ? (
                      <Tag color={correct ? 'green' : 'red'} className="m-0 text-[10px] font-mono">
                        {pointsAwarded} / {q.marks || 1} Pts
                      </Tag>
                    ) : (
                      <Tag color="orange" className="m-0 text-[10px] font-mono">
                        Pending
                      </Tag>
                    )}
                  </div>
                </div>

                {
                  // Option display
                }
                {q.type === 'mcq' && (
                  <div className="flex flex-col gap-2 pl-6 mt-1">
                    {(q.options || []).map((opt) => {
                      const isSelected = ans?.selectedOption === opt.label;
                      const isCorrectAnswer = opt.label === q.correctOption;

                      let optClass = 'text-xs p-3 rounded-lg border flex items-center justify-between ';
                      if (isCorrectAnswer) {
                        optClass += 'border-success/30 bg-success/10 text-success';
                      } else if (isSelected) {
                        optClass += 'border-danger/30 bg-danger/10 text-danger';
                      } else {
                        optClass += 'border-border/30 text-text3';
                      }

                      return (
                        <div key={opt.label} className={optClass}>
                          <span>
                            <span className="font-bold mr-2">{opt.label}.</span>
                            {opt.text}
                          </span>
                          {isCorrectAnswer && (
                            <span className="text-[10px] font-mono font-bold uppercase tracking-wider">
                              Correct Option
                            </span>
                          )}
                          {!isCorrectAnswer && isSelected && (
                            <span className="text-[10px] font-mono font-bold uppercase tracking-wider">
                              Your Answer
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {
                  // True/False option display
                }
                {q.type === 'true_false' && (
                  <div className="flex flex-col gap-2 pl-6 mt-1">
                    {[true, false].map((val) => {
                      const label = val ? 'True' : 'False';
                      const isSelected = ans?.selectedBool === val;
                      const isCorrectAnswer = val === q.correctBool;

                      let optClass = 'text-xs p-3 rounded-lg border flex items-center justify-between ';
                      if (isCorrectAnswer) {
                        optClass += 'border-success/30 bg-success/10 text-success';
                      } else if (isSelected) {
                        optClass += 'border-danger/30 bg-danger/10 text-danger';
                      } else {
                        optClass += 'border-border/30 text-text3';
                      }

                      return (
                        <div key={label} className={optClass}>
                          <span>{label}</span>
                          {isCorrectAnswer && (
                            <span className="text-[10px] font-mono font-bold uppercase tracking-wider">
                              Correct Option
                            </span>
                          )}
                          {!isCorrectAnswer && isSelected && (
                            <span className="text-[10px] font-mono font-bold uppercase tracking-wider">
                              Your Answer
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {
                  // Short answer submission details
                }
                {q.type === 'short_answer' && (
                  <div className="pl-6 flex flex-col gap-2 mt-1">
                    <div className="border border-border/50 bg-surface2/50 rounded-lg p-3">
                      <span className="text-xs text-text3 block mb-1 font-semibold uppercase tracking-wider">
                        Submitted Text Answer
                      </span>
                      <p className="text-xs text-text2 m-0 whitespace-pre-wrap">
                        {ans?.textAnswer || '—'}
                      </p>
                    </div>

                    {ans?.marksAwarded === null && (
                      <div className="text-[11px] text-orange-400 italic">
                        This answer requires manual grading review by your instructor.
                      </div>
                    )}
                  </div>
                )}

                {
                  // Explanations
                }
                {q.explanation && (isGraded || correct === false) && (
                  <div className="mt-2.5 pl-6">
                    <div className="bg-primary/5 border border-primary/10 rounded-lg p-3 text-xs text-text2">
                      <span className="font-semibold text-primary block mb-1">Explanation</span>
                      {q.explanation}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      <Divider className="border-border/50 my-2" />

      <div className="flex justify-center gap-4">
        <Button
          type="default"
          onClick={() => navigate(`/learn/courses/${courseId}`)}
          className="rounded-md px-6 h-10 font-semibold"
        >
          Return to Course Details
        </Button>
        {(quiz?.allowRetake || (isGraded && !attempt.isPassed)) && (
          <Button
            type="primary"
            onClick={() => navigate(`/learn/courses/${courseId}/quiz/${quizId}`)}
            className="rounded-md px-6 h-10 font-semibold"
          >
            Retake Quiz
          </Button>
        )}
      </div>
    </div>
  );
}

export default QuizResultPage;
