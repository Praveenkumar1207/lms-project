import React from 'react';
import {Button, Tag, Popconfirm} from 'antd';
import {
  CheckCircleOutlined,
  ClockCircleOutlined,
  EditOutlined,
  DeleteOutlined,
  SendOutlined,
  QuestionCircleOutlined,
} from '@ant-design/icons';

function QuizCard({quiz, isActive, onSelect, onPublish, onDelete, onViewAttempts}) {
  const isPublished = !!quiz.isPublished;

  return (
    <div
      onClick={onSelect}
      className={
        'cursor-pointer rounded-lg border p-4 transition-all ' +
        (isActive ?
          'border-primary bg-primary/5 shadow-[0_0_0_1px_var(--primary)]' :
          'border-border bg-surface hover:border-border2')
      }
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-text1 truncate m-0">{quiz.title}</h3>
          <p className="text-[11px] text-text3 mt-1 m-0 line-clamp-2">
            {quiz.description || 'No description provided.'}
          </p>
        </div>
        <Tag
          icon={isPublished ? <CheckCircleOutlined /> : <ClockCircleOutlined />}
          color={isPublished ? 'success' : 'warning'}
          className="m-0 flex-shrink-0"
        >
          {isPublished ? 'Published' : 'Draft'}
        </Tag>
      </div>

      <div className="flex items-center justify-between mt-3 pt-3 border-t border-t-border/50">
        <span className="text-[11px] text-text3 flex items-center gap-1">
          <QuestionCircleOutlined />
          {quiz.totalQuestions || 0} question{quiz.totalQuestions !== 1 ? 's' : ''}
        </span>
        <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
          {isPublished && onViewAttempts && (
            <Button
              type="default"
              size="small"
              onClick={onViewAttempts}
              className="rounded text-[11px] h-6 px-2"
            >
              Submissions
            </Button>
          )}
          {!isPublished && (
            <Button
              type="primary"
              size="small"
              icon={<SendOutlined />}
              onClick={onPublish}
              className="rounded text-[11px] h-6 px-2 font-semibold"
            >
              Publish
            </Button>
          )}
          <Popconfirm
            title="Delete Quiz"
            description="This will remove all questions. Cannot be undone."
            onConfirm={onDelete}
            okText="Delete"
            cancelText="Cancel"
            okButtonProps={{danger: true}}
          >
            <Button
              type="text"
              danger
              size="small"
              icon={<DeleteOutlined />}
              className="h-6 w-6"
            />
          </Popconfirm>
        </div>
      </div>
    </div>
  );
}

export default QuizCard;
