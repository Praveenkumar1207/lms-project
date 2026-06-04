import React, {useState} from 'react';
import {Button, Card, List, Typography} from 'antd';
import {CheckCircleOutlined, CheckCircleFilled, DownloadOutlined} from '@ant-design/icons';
import {markComplete} from '../../../services/progressService';

function ResourceLessonView({lesson, enrolmentId, isCompleted, onComplete}) {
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
      <div className="min-h-[300px] flex flex-col gap-4">
        <div>
          <h3 className="text-base font-bold text-text1 mb-1">Lesson Resources</h3>
          <p className="text-xs text-text3">
            Please review or download the attachments below to complete this lesson.
          </p>
        </div>

        {lesson.resources && lesson.resources.length > 0 ? (
          <List
            size="medium"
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
                  <DownloadOutlined /> Download
                </Typography.Link>
              </List.Item>
            )}
          />
        ) : (
          <div className="flex-1 flex items-center justify-center py-10">
            <p className="text-text3 italic">
              No downloadable resources provided for this lesson.
            </p>
          </div>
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

export default ResourceLessonView;
