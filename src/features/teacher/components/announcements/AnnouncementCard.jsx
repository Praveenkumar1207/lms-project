import React from 'react';
import {Button, Popconfirm} from 'antd';
import {NotificationOutlined, EditOutlined, DeleteOutlined} from '@ant-design/icons';

function AnnouncementCard({announcement, onEdit, onDelete, currentUserId}) {
  const isOwner = currentUserId &&
    (announcement.authorId === currentUserId || announcement.author?._id === currentUserId);

  const authorName = announcement.author?.name ||
    announcement.authorName ||
    'You';

  const date = announcement.createdAt ?
    new Date(announcement.createdAt).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    }) :
    '';

  return (
    <div className={
      'border border-border rounded-lg bg-surface overflow-hidden ' +
      'transition-all hover:border-border2'
    }>
      <div className="flex items-center justify-between gap-3 px-4 pt-4 pb-2">
        <div className="flex items-center gap-2 min-w-0">
          <NotificationOutlined className="text-primary flex-shrink-0" />
          <h3 className="text-sm font-bold text-text1 m-0 truncate">{announcement.title}</h3>
        </div>
        {isOwner && (
          <div className="flex items-center gap-1 flex-shrink-0">
            <Button
              type="text"
              size="small"
              icon={<EditOutlined />}
              onClick={() => onEdit(announcement)}
              className="text-text3 hover:text-primary h-6 w-6"
            />
            <Popconfirm
              title="Delete announcement?"
              description="Enrolled students will no longer see this notice."
              onConfirm={() => onDelete(announcement._id)}
              okText="Delete"
              okButtonProps={{danger: true}}
              cancelText="Cancel"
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
        )}
      </div>
      <div className="px-4 pb-4">
        <p className="text-sm text-text2 m-0 leading-relaxed whitespace-pre-line">
          {announcement.body || announcement.message || ''}
        </p>
        <div className="flex items-center gap-2 mt-3 pt-3 border-t border-border/50">
          <span className="text-[10px] text-text3">By {authorName}</span>
          {date && <span className="text-[10px] text-text3">· {date}</span>}
        </div>
      </div>
    </div>
  );
}

export default AnnouncementCard;
