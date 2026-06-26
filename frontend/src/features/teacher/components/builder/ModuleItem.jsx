import React, {useState} from 'react';
import {Button, Popconfirm, Spin} from 'antd';
import {
  FolderOutlined,
  ArrowUpOutlined,
  ArrowDownOutlined,
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  RightOutlined,
  DownOutlined,
} from '@ant-design/icons';
import LessonItem from './LessonItem';
import AddLessonModal from './AddLessonModal';
import {useModuleLessons} from '../../../../hooks/useModuleLessons';

function ModuleItem({
  moduleObj,
  index,
  total,
  courseId,
  onEditModule,
  onDeleteModule,
  onMoveUp,
  onMoveDown,
}) {
  const [expanded, setExpanded] = useState(index === 0);
  const {
    lessons,
    loading,
    modalOpen,
    editingLesson,
    submitting,
    setModalOpen,
    handleAddLesson,
    handleEditLesson,
    handleLessonSubmit,
    handleLessonDelete,
    handleLessonMove,
  } = useModuleLessons(courseId, moduleObj._id, expanded);

  return (
    <div className="border border-border bg-surface rounded-lg overflow-hidden">
      {
        // Module Header Row
      }
      <div className="flex items-center justify-between p-4 bg-surface3/20 select-none">
        <div
          className="flex items-center gap-3 cursor-pointer flex-1"
          onClick={() => setExpanded(!expanded)}
        >
          <span className="text-text3 text-sm">
            {expanded ? <DownOutlined /> : <RightOutlined />}
          </span>
          <FolderOutlined className="text-primary text-lg flex-shrink-0" />
          <div>
            <h3 className="text-sm font-semibold text-text1 m-0">{moduleObj.title}</h3>
            {moduleObj.description && (
              <p className="text-xs text-text3 m-0 mt-0.5 max-w-xl truncate">
                {moduleObj.description}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 ml-4">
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
          <Button
            type="primary"
            icon={<PlusOutlined />}
            size="small"
            onClick={handleAddLesson}
            className="rounded text-xs px-2.5 h-7 font-semibold"
          >
            Add Lesson
          </Button>
          <Button
            type="text"
            icon={<EditOutlined />}
            size="small"
            onClick={onEditModule}
            className="text-text2 hover:text-primary"
          />
          <Popconfirm
            title="Delete Module"
            description="All lessons inside this module will be deleted. Proceed?"
            onConfirm={onDeleteModule}
            okText="Yes, Delete All"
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
      </div>

      {
        // Module Lessons Expand Panel
      }
      {expanded && (
        <div className="p-4 border-t border-border/40 bg-surface3/5 space-y-2">
          {loading ? (
            <div className="py-6 text-center">
              <Spin size="small" />
            </div>
          ) : lessons.length === 0 ? (
            <div className="py-4 text-center text-xs text-text3 italic">
              No lessons inside this module yet.
            </div>
          ) : (
            lessons.map((lesson, idx) => (
              <LessonItem
                key={lesson._id}
                lesson={lesson}
                index={idx}
                total={lessons.length}
                onEditDetails={() => handleEditLesson(lesson)}
                onDelete={() => handleLessonDelete(lesson._id)}
                onMoveUp={() => handleLessonMove(idx, idx - 1)}
                onMoveDown={() => handleLessonMove(idx, idx + 1)}
              />
            ))
          )}
        </div>
      )}

      <AddLessonModal
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onSubmit={handleLessonSubmit}
        lessonObj={editingLesson}
        loading={submitting}
      />
    </div>
  );
}

export default ModuleItem;
