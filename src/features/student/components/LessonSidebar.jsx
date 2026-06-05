import React, {useState, useEffect} from 'react';
import {
  PlaySquareOutlined,
  FileTextOutlined,
  PaperClipOutlined,
  CheckCircleFilled,
  RightOutlined,
  DownOutlined,
} from '@ant-design/icons';

function LessonSidebar({
  modules,
  lessonsByModule,
  completedLessons,
  activeLessonId,
  onSelectLesson,
}) {
  const [expandedModules, setExpandedModules] = useState({});

  const completedSet = new Set(completedLessons || []);

  // Format video duration
  const formatDuration = (seconds) => {
    if (!seconds) return '';
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // Toggle module accordion expand/collapse
  const toggleModule = (moduleId) => {
    setExpandedModules((prev) => ({
      ...prev,
      [moduleId]: !prev[moduleId],
    }));
  };

  // Automatically expand module containing the active lesson
  useEffect(() => {
    if (activeLessonId) {
      // Find module containing activeLessonId
      const activeModuleId = Object.keys(lessonsByModule).find((moduleId) =>
        lessonsByModule[moduleId]?.some((lesson) => lesson._id === activeLessonId),
      );
      if (activeModuleId) {
        Promise.resolve().then(() => {
          setExpandedModules((prev) => {
            if (prev[activeModuleId]) return prev;
            return {
              ...prev,
              [activeModuleId]: true,
            };
          });
        });
      }
    }
  }, [activeLessonId, lessonsByModule]);

  // Helper to render type icon
  const getLessonIcon = (type) => {
    switch (type) {
      case 'video':
        return <PlaySquareOutlined className="text-primary flex-shrink-0" />;
      case 'text':
        return <FileTextOutlined className="text-blue-400 flex-shrink-0" />;
      case 'resource':
        return <PaperClipOutlined className="text-amber-400 flex-shrink-0" />;
      default:
        return <FileTextOutlined className="text-text3 flex-shrink-0" />;
    }
  };

  return (
    <div className="flex flex-col h-full bg-surface border-l border-border/50 text-left overflow-y-auto">
      <div className="p-4 border-b border-border/50 bg-surface2/30">
        <h3 className="text-sm font-bold text-text1 uppercase tracking-wider m-0">
          Course Syllabus
        </h3>
      </div>

      <div className="flex-1">
        {modules.map((moduleItem, index) => {
          const mLessons = lessonsByModule[moduleItem._id] || [];
          const isExpanded = expandedModules[moduleItem._id] ?? false;

          // Count completed lessons in this module
          const completedCount = mLessons.filter((l) => completedSet.has(l._id)).length;

          return (
            <div key={moduleItem._id} className="border-b border-border/30 last:border-0">
              {
                // Module Header Accordion Trigger
              }
              <div
                onClick={() => toggleModule(moduleItem._id)}
                className={
                  'flex items-start justify-between gap-3 p-4 cursor-pointer ' +
                  'hover:bg-surface2/40 transition-colors select-none'
                }
              >
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] font-bold text-text3 uppercase font-mono">
                    Module {index + 1}
                  </span>
                  <h4 className="text-sm font-bold text-text1 m-0 mt-0.5 leading-snug truncate">
                    {moduleItem.title}
                  </h4>
                  <span className="text-[10px] text-text3 mt-1 block">
                    {completedCount} / {mLessons.length} Completed
                  </span>
                </div>
                <div className="text-text3/70 mt-1 flex-shrink-0">
                  {isExpanded ? (
                    <DownOutlined className="text-xs" />
                  ) : (
                    <RightOutlined className="text-xs" />
                  )}
                </div>
              </div>

              {
                // Module Lessons List
              }
              {isExpanded && (
                <div className="bg-surface2/25 border-t border-border/20 py-1">
                  {mLessons.length === 0 ? (
                    <div className="px-5 py-2 text-xs text-text3/70 italic">
                      No lessons in this module.
                    </div>
                  ) : (
                    mLessons.map((lesson) => {
                      const isSelected = activeLessonId === lesson._id;
                      const isCompleted = completedSet.has(lesson._id);

                      return (
                        <div
                          key={lesson._id}
                          onClick={() => onSelectLesson(lesson._id)}
                          className={
                            'flex items-center justify-between gap-3 px-5 py-2.5 ' +
                            'cursor-pointer transition-all border-l-2 ' +
                            (isSelected ?
                              'bg-cyan-500/10 border-primary text-primary font-semibold' :
                              'border-transparent text-text2 ' +
                                'hover:bg-surface2/40 hover:text-text1')
                          }
                        >
                          <div className="flex items-center gap-2.5 flex-1 min-w-0">
                            {
                              // Completion checkmark
                            }
                            {isCompleted ? (
                              <CheckCircleFilled className="text-emerald-500 flex-shrink-0 text-sm" />
                            ) : (
                              <span className="h-3.5 w-3.5 rounded-full border border-border/60 flex-shrink-0" />
                            )}
                            {
                              // Type icon
                            }
                            {getLessonIcon(lesson.type)}
                            {
                              // Lesson Title
                            }
                            <span className="text-xs truncate leading-normal">
                              {lesson.title}
                            </span>
                          </div>

                          {
                            // Video Duration metadata
                          }
                          {lesson.type === 'video' && lesson.videoDuration > 0 && (
                            <span className="text-[10px] text-text3 font-mono">
                              {formatDuration(lesson.videoDuration)}
                            </span>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default LessonSidebar;
