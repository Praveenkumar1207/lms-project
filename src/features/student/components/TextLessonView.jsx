import React, {useState} from 'react';
import {Button, Card} from 'antd';
import {CheckCircleOutlined, CheckCircleFilled} from '@ant-design/icons';
import {markComplete} from '../../../services/progressService';

function TextLessonView({lesson, enrolmentId, isCompleted, onComplete}) {
  const [loading, setLoading] = useState(false);

  const handleMarkComplete = () => {
    setLoading(true);
    markComplete(lesson._id, enrolmentId)
        .then(() => {
          if (onComplete) onComplete(lesson._id);
        })
        .catch(() => {
        // Silent error
        })
        .finally(() => {
          setLoading(false);
        });
  };

  return (
    <Card className="border-border bg-surface shadow-sm text-left">
      <div className="prose prose-invert max-w-none min-h-[300px] text-text2 leading-relaxed">
        {lesson.textContent ? (
          <div className="whitespace-pre-wrap text-sm md:text-base">
            {lesson.textContent}
          </div>
        ) : (
          <p className="text-text3 italic">
            No text content provided for this lesson.
          </p>
        )}
      </div>

      <div className="border-t border-border/50 pt-5 mt-6 flex justify-end">
        {isCompleted ? (
          <Button
            type="text"
            disabled
            icon={<CheckCircleFilled className="text-emerald-500" />}
            className={
              'flex items-center gap-1.5 text-emerald-500 font-semibold ' +
              'bg-emerald-500/10 cursor-default'
            }
          >
            Completed
          </Button>
        ) : (
          <Button
            type="primary"
            loading={loading}
            icon={<CheckCircleOutlined />}
            onClick={handleMarkComplete}
            className="flex items-center gap-1.5"
          >
            Mark as Completed
          </Button>
        )}
      </div>
    </Card>
  );
}

export default TextLessonView;
