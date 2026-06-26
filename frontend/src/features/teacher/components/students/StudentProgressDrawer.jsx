import React from 'react';
import {Drawer, Spin, Progress, Tag, Empty} from 'antd';
import {CheckCircleOutlined, ClockCircleOutlined} from '@ant-design/icons';

function StudentProgressDrawer({student, progressData, loading, onClose}) {
  if (!student) return null;

  const name = student.name || student.fullName || `${student.firstName || ''} ${student.lastName || ''}`.trim();
  const completedLessons = progressData?.completedLessons || [];
  const completionPct = progressData?.completionPercentage ?? 0;
  const modules = progressData?.modules || [];

  return (
    <Drawer
      open={!!student}
      onClose={onClose}
      title={`Progress — ${name}`}
      placement="right"
      styles={{wrapper: {width: 420}}}
    >
      {loading ? (
        <div className="flex items-center justify-center h-48">
          <Spin tip="Loading progress..." />
        </div>
      ) : !progressData ? (
        <Empty description="No progress data available." />
      ) : (
        <div className="flex flex-col gap-5">
          {
            // Overall progress
          }
          <div className="p-4 rounded-lg bg-surface2 border border-border flex flex-col gap-2">
            <p className="text-xs font-semibold uppercase tracking-widest text-text3 m-0">
              Overall Completion
            </p>
            <Progress
              percent={Math.round(completionPct)}
              strokeColor="var(--primary)"
              railColor="var(--surface3)"
            />
            <div className="flex gap-4 text-xs text-text3">
              <span>
                <CheckCircleOutlined className="text-success mr-1" />
                {completedLessons.length} lessons done
              </span>
              <span>
                <ClockCircleOutlined className="text-text3 mr-1" />
                {progressData.completedAt ? 'Course completed' : 'In progress'}
              </span>
            </div>
          </div>

          {
            // Module-by-module breakdown
          }
          {modules.length > 0 && (
            <div className="flex flex-col gap-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-text3 m-0">
                Module Breakdown
              </p>
              {modules.map((mod) => (
                <div key={mod.moduleId} className="border border-border rounded-lg overflow-hidden">
                  <div className="px-3 py-2 bg-surface3/30 border-b border-border/50">
                    <p className="text-xs font-semibold text-text2 m-0 truncate">{mod.moduleTitle}</p>
                  </div>
                  <ul className="divide-y divide-border/40">
                    {(mod.lessons || []).map((lesson) => {
                      const done = completedLessons.includes(lesson.lessonId);
                      return (
                        <li key={lesson.lessonId}
                          className="flex items-center gap-2 px-3 py-2 text-xs">
                          <span className={
                            'w-2 h-2 rounded-full flex-shrink-0 ' +
                            (done ? 'bg-success' : 'bg-surface3')
                          } />
                          <span className={`flex-1 truncate ${done ? 'text-text2' : 'text-text3'}`}>
                            {lesson.lessonTitle}
                          </span>
                          <Tag
                            color={done ? 'success' : 'default'}
                            className="m-0 text-[10px]"
                          >
                            {done ? 'Done' : 'Pending'}
                          </Tag>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </Drawer>
  );
}

export default StudentProgressDrawer;
