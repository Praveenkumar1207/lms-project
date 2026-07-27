import React from 'react';
import {Button, Tag} from 'antd';
import {
  PlayCircleOutlined,
  FileTextOutlined,
  PaperClipOutlined,
  AppstoreOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';

const TYPE_META = {
  video: {icon: <PlayCircleOutlined />, color: 'cyan', label: 'Video Lecture'},
  text: {icon: <FileTextOutlined />, color: 'gold', label: 'Text Page'},
  resource: {icon: <PaperClipOutlined />, color: 'green', label: 'Resource Download'},
  mixed: {icon: <AppstoreOutlined />, color: 'purple', label: 'Mixed Material'},
};

function LessonEditorSidebar({lesson}) {
  if (!lesson) return null;

  const meta = TYPE_META[lesson.type] || TYPE_META.mixed;
  const duration = lesson.videoDuration ?
    `${Math.floor(lesson.videoDuration / 60)}m ${lesson.videoDuration % 60}s` :
    null;

  return (
    <aside className={
      'w-full lg:w-72 flex-shrink-0 flex flex-col gap-4 ' +
      'border border-border rounded-lg bg-surface p-5'
    }>
      <div>
        <p className="text-[10px] uppercase font-semibold tracking-widest text-text3 mb-2">
          Lesson Info
        </p>
        <h2 className="text-base font-bold text-text1 leading-snug">{lesson.title}</h2>
      </div>

      <div className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs text-text3">Type</span>
          <Tag color={meta.color} className="m-0 flex items-center gap-1">
            {meta.icon} {meta.label}
          </Tag>
        </div>

        {duration && (
          <div className="flex items-center justify-between">
            <span className="text-xs text-text3">Duration</span>
            <span className="text-xs text-text2 flex items-center gap-1">
              <ClockCircleOutlined className="text-text3" />
              {duration}
            </span>
          </div>
        )}

        <div className="flex items-center justify-between">
          <span className="text-xs text-text3">Free Preview</span>
          <Tag color={lesson.isFreePreview ? 'cyan' : 'default'} className="m-0">
            {lesson.isFreePreview ? 'Yes' : 'No'}
          </Tag>
        </div>
      </div>

      <div className="border-t border-border/50 pt-3">
        <p className="text-[10px] uppercase font-semibold tracking-widest text-text3 mb-2">
          Content Fields
        </p>
        <ul className="flex flex-col gap-1.5">
          {[
            {label: 'Notes / Text', done: !!(lesson.textContent?.trim())},
            {label: 'Video File', done: !!lesson.videoUrl},
            {label: 'Resources', done: (lesson.resources?.length || 0) > 0},
          ].map(({label, done}) => (
            <li key={label} className="flex items-center gap-2 text-xs">
              <span className={`w-2 h-2 rounded-full flex-shrink-0 ${done ? 'bg-success' : 'bg-surface3'}`} />
              <span className={done ? 'text-text2' : 'text-text3'}>{label}</span>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  );
}

export default LessonEditorSidebar;
