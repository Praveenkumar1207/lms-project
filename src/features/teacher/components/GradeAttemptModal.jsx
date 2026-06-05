import React, {useState, useEffect} from 'react';
import {Modal, Button, InputNumber, Divider, Card, Tag, message} from 'antd';
import {CheckCircleOutlined, CloseCircleOutlined, InfoCircleOutlined} from '@ant-design/icons';
import {gradeShortAnswer} from '../../../services/quizService';

function GradeAttemptModal({open, attempt, questions, onCancel, onSuccess}) {
  const [submitting, setSubmitting] = useState(false);
  const [grades, setGrades] = useState({});

  const student = attempt?.studentId || {};
  const answers = attempt?.answers;

  // Initialize grades state with existing marks awarded for short answer questions
  useEffect(() => {
    const initialGrades = {};
    (answers || []).forEach((ans) => {
      const q = questions.find((qItem) => qItem._id === ans.questionId);
      if (q?.type === 'short_answer') {
        initialGrades[ans.questionId] = ans.marksAwarded !== null ? ans.marksAwarded : 0;
      }
    });
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setGrades(initialGrades);
  }, [answers, questions]);

  const handleGradeChange = (questionId, value) => {
    setGrades((prev) => ({
      ...prev,
      [questionId]: value,
    }));
  };

  const handleSaveGrades = async () => {
    setSubmitting(true);
    try {
      const shortAnswerQuestions = questions.filter((q) => q.type === 'short_answer');

      // Sequential/Parallel api requests to save grades for each short answer question
      const promises = shortAnswerQuestions.map((q) => {
        const score = grades[q._id] !== undefined ? grades[q._id] : 0;
        return gradeShortAnswer(attempt.quizId, attempt._id, {
          questionId: q._id,
          marksAwarded: score,
        });
      });

      await Promise.all(promises);
      message.success('Quiz attempt graded successfully!');
      onSuccess();
    } catch (err) {
      console.error(err);
      message.error(err?.response?.data?.message ?? 'Failed to save manual grades.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      title={<span className="text-base font-bold text-text1">Review & Grade Quiz Submission</span>}
      onCancel={onCancel}
      width={720}
      className="dark-theme-modal"
      footer={[
        <Button key="cancel" onClick={onCancel} disabled={submitting}>
          Close
        </Button>,
        <Button
          key="save"
          type="primary"
          onClick={handleSaveGrades}
          loading={submitting}
          className="rounded px-5"
        >
          Save Grades
        </Button>,
      ]}
    >
      <div className="flex flex-col gap-4 mt-4 text-left">
        {
          // Student details summary card
        }
        <div className="flex justify-between items-center bg-surface2 p-3.5 rounded-lg border border-border">
          <div className="flex flex-col">
            <span className="text-xs text-text3 font-mono uppercase">Student</span>
            <span className="font-bold text-text1 text-sm">{student.name}</span>
            <span className="text-xs text-text3">{student.email}</span>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-xs text-text3 font-mono uppercase">Score Overview</span>
            <span className="font-mono text-sm font-bold text-text1">
              {attempt.status === 'grading' ? 'Pending Review' : `${attempt.scorePercent}%`}
            </span>
            <span className="text-xs text-text3">
              {attempt.earnedMarks ?? 0} / {attempt.totalMarks} Points
            </span>
          </div>
        </div>

        {
          // Submissions list
        }
        <div className="flex flex-col gap-4 max-h-[450px] overflow-y-auto pr-1 mt-2">
          {questions.map((q, idx) => {
            const ans = answers.find((a) => a.questionId === q._id);
            const isShortAnswer = q.type === 'short_answer';

            return (
              <Card
                key={q._id}
                className="border-border bg-surface shadow-none rounded-lg"
                styles={{body: {padding: '16px'}}}
              >
                <div className="flex justify-between items-start gap-4">
                  <span className="text-xs text-text1 font-semibold flex-1">
                    <span className="text-text3 mr-2">{idx + 1}.</span>
                    {q.text}
                  </span>
                  <Tag color="cyan" className="m-0 text-[10px] uppercase font-mono">
                    {q.type.replace('_', ' ')}
                  </Tag>
                </div>

                <Divider className="border-border/40 my-3" />

                {
                  // Read only correctness for MCQ and True/False
                }
                {!isShortAnswer ? (
                  <div className="flex items-center gap-2">
                    {ans?.isCorrect ? (
                      <Tag
                        icon={<CheckCircleOutlined />}
                        color="success"
                        className="m-0 uppercase font-semibold text-[10px]"
                      >
                        Correct Response · {ans?.marksAwarded} Pts
                      </Tag>
                    ) : (
                      <Tag
                        icon={<CloseCircleOutlined />}
                        color="error"
                        className="m-0 uppercase font-semibold text-[10px]"
                      >
                        Incorrect Response · 0 Pts
                      </Tag>
                    )}
                    <span className="text-xs text-text3 ml-1">
                      Submitted: {ans?.selectedOption ||
                        (ans?.selectedBool !== null ?
                          (ans?.selectedBool ? 'True' : 'False') :
                          '—')}
                    </span>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    <div className="bg-surface2/50 border border-border/50 rounded p-3 text-xs">
                      <span className="font-semibold text-text3 block mb-1">Student Answer:</span>
                      <p className="text-text2 m-0 whitespace-pre-wrap">
                        {ans?.textAnswer || '—'}
                      </p>
                    </div>

                    <div className={
                      'flex items-center gap-4 bg-primary/5 p-3 rounded-lg ' +
                      'border border-primary/15 justify-between'
                    }>
                      <span className="text-xs text-text2 flex items-center gap-1.5 font-medium">
                        <InfoCircleOutlined className="text-primary" /> Award Score:
                      </span>
                      <div className="flex items-center gap-2">
                        <InputNumber
                          min={0}
                          max={q.marks || 1}
                          step={1}
                          value={grades[q._id] !== undefined ? grades[q._id] : 0}
                          onChange={(val) => handleGradeChange(q._id, val)}
                          className="w-20 rounded-md"
                        />
                        <span className="text-xs text-text3 font-semibold font-mono">
                          / {q.marks || 1} Pts Max
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </div>
    </Modal>
  );
}

export default GradeAttemptModal;
