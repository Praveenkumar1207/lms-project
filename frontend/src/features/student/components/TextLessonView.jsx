import React, {useState} from 'react';
import {Button, Card, List, Typography} from 'antd';
import {CheckCircleOutlined, CheckCircleFilled, LinkOutlined} from '@ant-design/icons';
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

      {lesson.resources && lesson.resources.length > 0 && (
        <div className="mt-8 border-t border-border/50 pt-6">
          <h4 className="text-sm font-bold text-text1 mb-3">Lesson Resources</h4>
          <List
            size="small"
            bordered
            dataSource={lesson.resources}
            className="bg-surface2/30 border-border/50 rounded-lg overflow-hidden"
            renderItem={(item) => (
              <List.Item
                className={
                  'border-border/30 hover:bg-surface2/50 ' +
                  'transition-colors px-4 py-3 flex justify-between items-center'
                }
              >
                <span className="text-sm font-semibold text-text1 truncate flex-1 mr-4">
                  {item.label || 'Resource Attachment'}
                </span>
                <Typography.Link
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={
                    'flex items-center gap-1.5 text-xs text-primary ' +
                    'font-semibold hover:text-primary-hover'
                  }
                >
                  <LinkOutlined /> Open Resource
                </Typography.Link>
              </List.Item>
            )}
          />
        </div>
      )}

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
