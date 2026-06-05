import React, {useState} from 'react';
import {Button, Tag, Popconfirm, Modal} from 'antd';
import {
  PlayCircleOutlined,
  FileTextOutlined,
  PaperClipOutlined,
  AppstoreOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  EditOutlined,
  DeleteOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import {useNavigate, useParams} from 'react-router-dom';
import {TEACHER_ROUTES} from '../../../../constants/routes';

function LessonItem({
  lesson,
  index,
  total,
  onEditDetails,
  onDelete,
  onMoveUp,
  onMoveDown,
}) {
  const navigate = useNavigate();
  const {courseId} = useParams();
  const [previewOpen, setPreviewOpen] = useState(false);

  const getLessonIcon = (type) => {
    switch (type) {
      case 'video':
        return <PlayCircleOutlined className="text-cyan-400 text-lg" />;
      case 'text':
        return <FileTextOutlined className="text-yellow-400 text-lg" />;
      case 'resource':
        return <PaperClipOutlined className="text-emerald-400 text-lg" />;
      default:
        return <AppstoreOutlined className="text-purple-400 text-lg" />;
    }
  };

  const handleEditContent = () => {
    // Navigates to Sprint 3 Lesson Content Editor
    const path = TEACHER_ROUTES.LESSON_EDIT
        .replace(':courseId', courseId)
        .replace(':moduleId', lesson.moduleId)
        .replace(':lessonId', lesson._id);
    navigate(path);
  };

  return (
    <div className={
      'flex items-center justify-between p-3.5 bg-surface2/60 ' +
      'border border-border/60 rounded-md hover:border-border ' +
      'hover:bg-surface2 transition-all'
    }>
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-8 h-8 rounded bg-surface3/40">
          {getLessonIcon(lesson.type)}
        </div>
        <div>
          <span className="text-[13.5px] font-medium text-text1">{lesson.title}</span>
          <div className="flex items-center gap-2 mt-1">
            <span className={
              'text-[10px] uppercase font-mono tracking-wider ' +
              'text-text3 bg-surface3/50 px-1.5 py-0.5 rounded'
            }>
              {lesson.type}
            </span>
            {lesson.isFreePreview && (
              <Tag
                color="cyan"
                className={
                  'm-0 text-[9px] uppercase font-bold tracking-wider ' +
                  'scale-90 origin-left px-1.5 py-0'
                }
              >
                Preview
              </Tag>
            )}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        {
          // Reordering Up/Down
        }
        <Button
          type="text"
          icon={<ArrowUpOutlined />}
          size="small"
          disabled={index === 0}
          onClick={onMoveUp}
          className="text-text3 hover:text-primary disabled:opacity-20"
        />
        <Button
          type="text"
          icon={<ArrowDownOutlined />}
          size="small"
          disabled={index === total - 1}
          onClick={onMoveDown}
          className="text-text3 hover:text-primary disabled:opacity-20 mr-1.5"
        />

        {lesson.type === 'video' && lesson.videoUrl && (
          <Button
            type="text"
            icon={<PlayCircleOutlined className="text-cyan-400" />}
            size="small"
            onClick={() => setPreviewOpen(true)}
            className="text-text2 hover:text-cyan-400 font-medium mr-1.5"
          >
            Play
          </Button>
        )}

        {
          // Content Editing (Sprint 3 Link)
        }
        <Button
          type="primary"
          icon={<EditOutlined />}
          size="small"
          onClick={handleEditContent}
          className="rounded text-xs px-2.5 h-7 font-semibold"
        >
          Edit Content
        </Button>

        {
          // Details Settings (Title, Type)
        }
        <Button
          type="text"
          icon={<SettingOutlined />}
          size="small"
          onClick={onEditDetails}
          className="text-text2 hover:text-primary"
        />

        {
          // Delete
        }
        <Popconfirm
          title="Delete Lesson"
          description="Are you sure you want to delete this lesson? This cannot be undone."
          onConfirm={onDelete}
          okText="Yes, Delete"
          cancelText="No"
          okButtonProps={{danger: true}}
        >
          <Button
            type="text"
            danger
            icon={<DeleteOutlined />}
            size="small"
            className="hover:bg-red-950/20"
          />
        </Popconfirm>
      </div>

      <Modal
        open={previewOpen}
        title={`Video Preview: ${lesson.title}`}
        footer={null}
        onCancel={() => setPreviewOpen(false)}
        destroyOnClose
        centered
        width={720}
        className="dark-theme-modal"
      >
        <div className={
          'mt-4 aspect-video bg-black rounded-lg ' +
          'overflow-hidden flex items-center justify-center'
        }>
          <video
            src={lesson.videoUrl}
            controls
            autoPlay
            className="w-full h-full object-contain"
          />
        </div>
      </Modal>
    </div>
  );
}

export default LessonItem;
