import React from 'react';
import {Button, Spin} from 'antd';
import {useParams, useNavigate} from 'react-router-dom';
import {ArrowLeftOutlined, SaveOutlined} from '@ant-design/icons';
import {useLessonEditor} from '../../hooks/useLessonEditor';
import LessonEditorSidebar from './components/editor/LessonEditorSidebar';
import LessonVideoPanel from './components/editor/LessonVideoPanel';
import LessonResourcesPanel from './components/editor/LessonResourcesPanel';
import {TEACHER_ROUTES} from '../../constants/routes';

function LessonEditorPage() {
  const {courseId, moduleId, lessonId} = useParams();
  const navigate = useNavigate();
  const {
    lesson,
    loading,
    saving,
    videoFile,
    setVideoFile,
    textContent,
    setTextContent,
    resources,
    handleSave,
    handleAddResource,
    handleRemoveResource,
  } = useLessonEditor(courseId, moduleId, lessonId);

  const backPath = TEACHER_ROUTES.COURSE_BUILD.replace(':courseId', courseId);

  if (loading) {
    return (
      <div className="flex h-[60vh] w-full items-center justify-center">
        <Spin size="large" tip="Loading lesson..." />
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="flex h-[60vh] w-full flex-col items-center justify-center gap-4 text-center">
        <p className="text-danger font-semibold">Lesson not found.</p>
        <Button onClick={() => navigate(backPath)}>Back to Builder</Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full max-w-6xl mx-auto">
      {
        // Page Header
      }
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate(backPath)}
            className={
              'text-text2 hover:text-primary h-10 w-10 rounded-sm ' +
              'flex items-center justify-center bg-surface border border-border'
            }
          />
          <div>
            <h1 className="text-xl font-bold text-text1 leading-tight">Lesson Content Editor</h1>
            <p className="text-xs text-text3 mt-0.5">{lesson.title}</p>
          </div>
        </div>
        <Button
          type="primary"
          icon={<SaveOutlined />}
          loading={saving}
          onClick={handleSave}
          className="rounded-md h-10 px-5 font-semibold"
        >
          {saving ? 'Saving...' : 'Save Changes'}
        </Button>
      </div>

      {
        // Main Layout: Sidebar + Editor
      }
      <div className="flex flex-col lg:flex-row gap-5 w-full">
        <LessonEditorSidebar lesson={lesson} />

        {
          // Editor Panels
        }
        <div className="flex-1 flex flex-col gap-5">
          {
            // Notes / Text Content
          }
          <div className="border border-border rounded-lg bg-surface p-5 flex flex-col gap-3">
            <h3 className="text-sm font-semibold text-text1 m-0">Lesson Notes</h3>
            <textarea
              value={textContent}
              onChange={(e) => setTextContent(e.target.value)}
              placeholder="Write lesson notes, summaries, or learning objectives here..."
              rows={10}
              className={
                'w-full resize-y rounded-md p-3 text-sm text-text1 ' +
                'bg-surface2 border border-border outline-none ' +
                'focus:border-accent placeholder:text-text3 ' +
                'font-[var(--font)] leading-relaxed transition-colors'
              }
            />
          </div>

          {
            // Video Panel — shown for video/mixed type lessons
          }
          {(lesson.type === 'video' || lesson.type === 'mixed') && (
            <LessonVideoPanel
              lesson={lesson}
              videoFile={videoFile}
              onFileChange={setVideoFile}
            />
          )}

          {
            // Resources Panel
          }
          <LessonResourcesPanel
            resources={resources}
            onAdd={handleAddResource}
            onRemove={handleRemoveResource}
          />
        </div>
      </div>
    </div>
  );
}

export default LessonEditorPage;
