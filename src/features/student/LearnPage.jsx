import React, {useEffect, useState} from 'react';
import {useParams, useNavigate} from 'react-router-dom';
import {Spin, Progress, Button, message, Tag, Empty} from 'antd';
import {
  ArrowLeftOutlined,
  LeftOutlined,
  RightOutlined,
  LogoutOutlined,
} from '@ant-design/icons';

import {getCourse} from '../../services/courseService';
import {getModules} from '../../services/moduleService';
import {getLessons} from '../../services/lessonService';
import {getOwnCourseProgress} from '../../services/progressService';

import LessonSidebar from './components/LessonSidebar';
import VideoPlayer from './components/VideoPlayer';
import TextLessonView from './components/TextLessonView';
import ResourceLessonView from './components/ResourceLessonView';

function LearnPage() {
  const {courseId, lessonId} = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [modules, setModules] = useState([]);
  const [lessonsByModule, setLessonsByModule] = useState({});
  const [completedLessons, setCompletedLessons] = useState([]);
  const [lessonsProgress, setLessonsProgress] = useState([]);
  const [enrolment, setEnrolment] = useState(null);
  const [loading, setLoading] = useState(true);

  // Derive activeLesson from lessonId and loaded lessons list
  const activeLesson = (() => {
    if (!lessonId || modules.length === 0) return null;
    for (const m of modules) {
      const mLessons = lessonsByModule[m._id] || [];
      const matching = mLessons.find((l) => l._id === lessonId);
      if (matching) return matching;
    }
    return null;
  })();

  // Fetch course, modules, lessons and progress
  useEffect(() => {
    const initPage = async () => {
      try {
        setLoading(true);
        // 1. Fetch Course details
        const courseRes = await getCourse(courseId);
        setCourse(courseRes.data ?? courseRes);

        // 2. Fetch Modules
        const modulesRes = await getModules(courseId);
        const modulesList = modulesRes.data ?? modulesRes ?? [];
        setModules(modulesList);

        // 3. Fetch Lessons per module
        const lessonsMap = {};
        const lessonsPromises = modulesList.map((m) => getLessons(courseId, m._id));
        const lessonsResponses = await Promise.all(lessonsPromises);

        modulesList.forEach((m, idx) => {
          lessonsMap[m._id] = lessonsResponses[idx].data ?? lessonsResponses[idx] ?? [];
        });
        setLessonsByModule(lessonsMap);

        // 4. Fetch Progress
        const progressRes = await getOwnCourseProgress(courseId);
        const progressData = progressRes.data ?? progressRes;
        setEnrolment(progressData.enrolment);
        setLessonsProgress(progressData.lessonsProgress || []);
        setCompletedLessons(
            (progressData.lessonsProgress || [])
                .filter((lp) => lp.isCompleted)
                .map((lp) => lp.lessonId),
        );
      } catch {
        message.error('Failed to load course details.');
      } finally {
        setLoading(false);
      }
    };

    initPage();
  }, [courseId]);

  // Handle active lesson selection/routing
  useEffect(() => {
    if (modules.length === 0 || lessonId) return;

    // Flatten all lessons in order
    const allLessons = [];
    modules.forEach((m) => {
      const mLessons = lessonsByModule[m._id] || [];
      allLessons.push(...mLessons);
    });

    if (allLessons.length === 0) return;

    // Redirect to last accessed or first incomplete lesson
    let targetLesson = null;
    if (enrolment?.lastAccessedLessonId) {
      targetLesson = allLessons.find((l) => l._id === enrolment.lastAccessedLessonId);
    }

    if (!targetLesson) {
      // Find first incomplete lesson
      const completedSet = new Set(completedLessons);
      targetLesson = allLessons.find((l) => !completedSet.has(l._id));
    }

    // Default to first lesson
    if (!targetLesson) {
      targetLesson = allLessons[0];
    }

    if (targetLesson) {
      navigate(`/learn/courses/${courseId}/learn/${targetLesson._id}`, {replace: true});
    }
  }, [lessonId, modules, lessonsByModule, enrolment, completedLessons, courseId, navigate]);

  // Handle lesson completion refresh
  const handleLessonComplete = async () => {
    try {
      const progressRes = await getOwnCourseProgress(courseId);
      const progressData = progressRes.data ?? progressRes;
      setEnrolment(progressData.enrolment);
      setLessonsProgress(progressData.lessonsProgress || []);
      setCompletedLessons(
          (progressData.lessonsProgress || [])
              .filter((lp) => lp.isCompleted)
              .map((lp) => lp.lessonId),
      );
    } catch {
      // silent
    }
  };

  // Build flattened list of lessons for footer navigation
  const getOrderedLessons = () => {
    const list = [];
    modules.forEach((m) => {
      const mLessons = lessonsByModule[m._id] || [];
      list.push(...mLessons);
    });
    return list;
  };

  const orderedLessons = getOrderedLessons();
  const currentIndex = activeLesson ?
    orderedLessons.findIndex((l) => l._id === activeLesson._id) :
    -1;
  const prevLesson = currentIndex > 0 ? orderedLessons[currentIndex - 1] : null;
  const nextLesson =
    currentIndex >= 0 && currentIndex < orderedLessons.length - 1 ?
      orderedLessons[currentIndex + 1] :
      null;

  const handleSelectLesson = (id) => {
    navigate(`/learn/courses/${courseId}/learn/${id}`);
  };

  if (loading) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-surface2">
        <Spin size="large" tip="Loading your learning workspace..." />
      </div>
    );
  }

  // Course has no modules or lessons yet
  if (!loading && modules.length === 0) {
    return (
      <div className="h-screen w-full flex flex-col bg-surface2">
        <header className="h-16 flex items-center gap-3 border-b border-border bg-surface px-6">
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate(`/learn/courses/${courseId}`)}
            className="text-text1"
          />
          <h1 className="text-sm font-bold text-text1 m-0">{course?.title ?? 'Course'}</h1>
        </header>
        <div className="flex-1 flex items-center justify-center flex-col gap-3 text-center p-8">
          <Empty
            description={
              <span className="text-text3 text-sm">
                This course does not have any lessons yet. Please check back later.
              </span>
            }
          />
          <Button
            type="primary"
            onClick={() => navigate(`/learn/courses/${courseId}`)}
            className="mt-2"
          >
            Back to Course
          </Button>
        </div>
      </div>
    );
  }

  const isCompleted = activeLesson ? completedLessons.includes(activeLesson._id) : false;

  return (
    <div className="flex flex-col h-screen w-full bg-surface2 overflow-hidden text-left">
      {
        // ── Header ──
      }
      <header className="h-16 flex items-center justify-between border-b border-border bg-surface px-6 z-10">
        <div className="flex items-center gap-3">
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate(`/learn/courses/${courseId}`)}
            className="text-text1 hover:bg-surface2/50"
          />
          <div>
            <h1
              className={
                'text-sm md:text-base font-bold text-text1 m-0 truncate ' +
                'max-w-[200px] md:max-w-[400px]'
              }
            >
              {course?.title}
            </h1>
            <span className="text-[11px] text-text3 font-medium">
              {course?.difficulty ? `${course.difficulty} level` : ''}
            </span>
          </div>
        </div>

        {
          // Header Progress Tracker
        }
        {enrolment && (
          <div className="hidden sm:flex items-center gap-4 flex-1 max-w-sm justify-center">
            <span className="text-xs text-text2 font-semibold flex-shrink-0">
              Progress: {Math.round(enrolment.progressPercent || 0)}%
            </span>
            <Progress
              percent={Math.round(enrolment.progressPercent || 0)}
              strokeColor="var(--color-primary, #06b6d4)"
              railColor="var(--color-surface2, #1e293b)"
              showInfo={false}
              size="small"
              className="flex-1 !m-0"
            />
          </div>
        )}

        <Button
          type="text"
          icon={<LogoutOutlined />}
          onClick={() => navigate('/learn/courses')}
          className={
            'text-text3 hover:text-text1 hover:bg-surface2/50 flex ' +
            'items-center gap-1.5 text-xs font-semibold'
          }
        >
          Exit Course
        </Button>
      </header>

      {
        // ── Main Workspace ──
      }
      <div className="flex-1 flex overflow-hidden">
        {
          // Left/Center Study Frame
        }
        <main className="flex-1 overflow-y-auto p-6 md:p-8 flex flex-col justify-between">
          <div className="max-w-4xl w-full mx-auto flex-1 flex flex-col gap-6">
            {activeLesson ? (
              <>
                {
                  // Lesson Header Title
                }
                <div>
                  <Tag
                    color="cyan"
                    className="m-0 uppercase font-mono text-[10px] tracking-wider mb-2"
                  >
                    {activeLesson.type} Lesson
                  </Tag>
                  <h2 className="text-xl md:text-2xl font-bold text-text1 mt-1 mb-0">
                    {activeLesson.title}
                  </h2>
                </div>

                {
                  // Main Content Viewer depending on lesson type
                }
                <div className="flex-1">
                  {activeLesson.type === 'video' && (
                    <VideoPlayer
                      lesson={activeLesson}
                      enrolmentId={enrolment?._id}
                      initialWatchedSeconds={lessonsProgress.find((lp) =>
                        lp.lessonId === activeLesson._id)?.watchedSeconds || 0}
                      onComplete={handleLessonComplete}
                    />
                  )}
                  {activeLesson.type === 'text' && (
                    <TextLessonView
                      lesson={activeLesson}
                      enrolmentId={enrolment?._id}
                      isCompleted={isCompleted}
                      onComplete={handleLessonComplete}
                    />
                  )}
                  {activeLesson.type === 'resource' && (
                    <ResourceLessonView
                      lesson={activeLesson}
                      enrolmentId={enrolment?._id}
                      isCompleted={isCompleted}
                      onComplete={handleLessonComplete}
                    />
                  )}
                </div>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center">
                <Empty
                  description={
                    <span className="text-text3 text-sm">
                      Select a lesson from the Course Syllabus on the right to get started.
                    </span>
                  }
                />
              </div>
            )}
          </div>

          {
            // Bottom Navigation Controls
          }
          <div
            className={
              'max-w-4xl w-full mx-auto mt-8 pt-4 border-t ' +
              'border-border/50 flex justify-between gap-4'
            }
          >
            <Button
              type="default"
              icon={<LeftOutlined />}
              disabled={!prevLesson}
              onClick={() => handleSelectLesson(prevLesson._id)}
              className="flex items-center gap-1.5"
            >
              Previous Lesson
            </Button>
            {nextLesson ? (
              <Button
                type="primary"
                icon={<RightOutlined />}
                onClick={() => handleSelectLesson(nextLesson._id)}
                className="flex items-center gap-1.5"
              >
                Next Lesson
              </Button>
            ) : (
              <Button
                type="primary"
                onClick={() => navigate(`/learn/courses/${courseId}`)}
                className="flex items-center gap-1.5 !bg-success !border-success text-white hover:!opacity-90"
              >
                Finish Course
              </Button>
            )}
          </div>
        </main>

        {
          // Right Sidebar Syllabus accordion
        }
        <aside className="hidden lg:block w-80 flex-shrink-0">
          <LessonSidebar
            modules={modules}
            lessonsByModule={lessonsByModule}
            completedLessons={completedLessons}
            activeLessonId={activeLesson?._id}
            onSelectLesson={handleSelectLesson}
          />
        </aside>
      </div>
    </div>
  );
}

export default LearnPage;
