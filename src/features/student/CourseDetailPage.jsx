import React, {useEffect, useState} from 'react';
import {useParams, useNavigate} from 'react-router-dom';
import {Card, Button, Tag, Tabs, Collapse, Spin, Avatar, Typography, message, Empty} from 'antd';
import {
  BookOutlined,
  UserOutlined,
  PlayCircleOutlined,
  PlusCircleOutlined,
  FolderOpenOutlined,
  CheckCircleOutlined,
  MinusCircleOutlined,
  CreditCardOutlined,
} from '@ant-design/icons';
import {useSelector} from 'react-redux';

import {getCourse, purchaseCourse} from '../../services/courseService';
import {getModules} from '../../services/moduleService';
import {getLessons} from '../../services/lessonService';
import {getQuizzes, getOwnQuizAttempt} from '../../services/quizService';
import {getMyEnrolments, enrolInCourse, dropSelf} from '../../services/enrolmentService';
import {getOwnCourseProgress} from '../../services/progressService';

import PageHeader from '../../components/common/PageHeader';
import PaymentModal from './components/PaymentModal';

const DIFFICULTY_COLORS = {
  beginner: 'green',
  intermediate: 'blue',
  advanced: 'volcano',
};

function CourseDetailPage() {
  const {courseId} = useParams();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [courseLoading, setCourseLoading] = useState(true);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);

  const [modules, setModules] = useState([]);
  const [moduleLessons, setModuleLessons] = useState({});
  const [modulesLoading, setModulesLoading] = useState(true);

  const [quizzes, setQuizzes] = useState([]);
  const [quizzesLoading, setQuizzesLoading] = useState(true);

  const [enrolments, setEnrolments] = useState([]);
  const [actionLoading, setActionLoading] = useState(false);

  // Fetch course details, modules, quizzes, and enrolment status
  useEffect(() => {
    const fetchCourseData = async () => {
      try {
        const [courseRes, modRes, quizRes, enrolRes] = await Promise.all([
          getCourse(courseId),
          getModules(courseId),
          getQuizzes(courseId),
          getMyEnrolments(),
        ]);

        const quizzesList = quizRes.data ?? quizRes ?? [];
        const enrolmentsList = enrolRes.data ?? enrolRes ?? [];
        const enrolled = enrolmentsList.some(
            (e) => e.courseId?._id === courseId && e.status !== 'dropped',
        );

        if (enrolled) {
          // Touch the enrolment to bump "recently opened" status
          getOwnCourseProgress(courseId).catch(() => {});
        }

        let quizzesWithAttempts = quizzesList;
        if (enrolled && quizzesList.length > 0) {
          quizzesWithAttempts = await Promise.all(
              quizzesList.map(async (quiz) => {
                try {
                  const attemptRes = await getOwnQuizAttempt(quiz._id);
                  const attempt = attemptRes?.data ?? attemptRes;
                  return {...quiz, attempt};
                } catch {
                  return {...quiz, attempt: null};
                }
              }),
          );
        } else {
          quizzesWithAttempts = quizzesList.map((quiz) => ({...quiz, attempt: null}));
        }

        setCourse(courseRes.data ?? courseRes);
        setModules(modRes.data ?? modRes ?? []);
        setQuizzes(quizzesWithAttempts);
        setEnrolments(enrolmentsList);
      } catch {
        message.error('Failed to load course details.');
        navigate('/learn/courses');
      } finally {
        setCourseLoading(false);
        setModulesLoading(false);
        setQuizzesLoading(false);
      }
    };

    if (courseId) {
      fetchCourseData();
    }
  }, [courseId, navigate]);

  // Fetch lessons for a module on-demand when expanded
  const handleCollapseChange = async (expandedKeys) => {
    for (const moduleId of expandedKeys) {
      if (!moduleLessons[moduleId]) {
        try {
          const res = await getLessons(courseId, moduleId);
          setModuleLessons((prev) => ({
            ...prev,
            [moduleId]: res?.data ?? res ?? [],
          }));
        } catch {
          // Fail silently
        }
      }
    }
  };

  const {user} = useSelector((state) => state.auth);

  const isFree = !course ||
                 !course.accessType ||
                 course.accessType === 'free_all' ||
                 (course.freeAccessEmails && course.freeAccessEmails.includes(user?.email));

  const isAllowed = !course ||
                    !course.accessType ||
                    course.accessType !== 'paid_tenants' ||
                    (course.freeAccessEmails && course.freeAccessEmails.includes(user?.email)) ||
                    (course.allowedTenants && course.allowedTenants.some(
                        (t) => (t._id || t).toString() === user?.tenantId?.toString(),
                    ));

  const handleEnrol = async () => {
    setActionLoading(true);
    try {
      await enrolInCourse(courseId);
      message.success(`Successfully enrolled in ${course.title}!`);
      const enrolRes = await getMyEnrolments();
      setEnrolments(enrolRes.data ?? enrolRes ?? []);
    } catch (err) {
      message.error(err.response?.data?.message ?? 'Failed to enrol in course.');
    } finally {
      setActionLoading(false);
    }
  };

  const handlePurchase = () => {
    setPaymentModalOpen(true);
  };

  const handlePaymentSuccess = async (paymentId) => {
    try {
      await purchaseCourse(courseId, paymentId);
      message.success('Payment successful! Course unlocked.');
      const enrolRes = await getMyEnrolments();
      setEnrolments(enrolRes.data ?? enrolRes ?? []);
    } catch (err) {
      message.error(err.response?.data?.message ?? 'Failed to complete course purchase.');
    } finally {
      setPaymentModalOpen(false);
    }
  };

  const handleDrop = async () => {
    setActionLoading(true);
    try {
      await dropSelf(courseId);
      message.success(`Dropped course ${course.title}.`);
      const enrolRes = await getMyEnrolments();
      setEnrolments(enrolRes.data ?? enrolRes ?? []);
    } catch (err) {
      message.error(err.response?.data?.message ?? 'Failed to drop course.');
    } finally {
      setActionLoading(false);
    }
  };

  const isEnrolled = enrolments.some(
      (e) => e.courseId?._id === courseId && e.status !== 'dropped',
  );

  const currentEnrolment = enrolments.find(
      (e) => e.courseId?._id === courseId && e.status !== 'dropped',
  );

  if (courseLoading) {
    return (
      <div className="flex justify-center items-center py-48">
        <Spin size="large" />
      </div>
    );
  }

  const tabItems = [
    {
      key: 'about',
      label: 'About This Course',
      children: (
        <div className="flex flex-col gap-4">
          <Typography.Paragraph className="text-text2 text-sm leading-relaxed whitespace-pre-wrap">
            {course.description ?? 'No description available for this course.'}
          </Typography.Paragraph>

          <Card title="Skills You'll Acquire" className="border-border bg-surface2 shadow-sm">
            <div className="flex flex-wrap gap-2">
              {course.tags && course.tags.length > 0 ? (
                course.tags.map((tag, idx) => (
                  <Tag key={idx} color="cyan" className="m-0 font-mono">
                    {tag}
                  </Tag>
                ))
              ) : (
                <span className="text-xs text-text3">No specific skills listed.</span>
              )}
            </div>
          </Card>
        </div>
      ),
    },
    {
      key: 'curriculum',
      label: 'Curriculum',
      children: (
        <div className="flex flex-col gap-6">
          <div>
            <Typography.Title level={5} className="!text-text1 mb-3">
              Modules & Lessons
            </Typography.Title>
            {modulesLoading ? (
              <Spin size="small" />
            ) : modules.length === 0 ? (
              <Empty description="No modules published yet." image={Empty.PRESENTED_IMAGE_SIMPLE} />
            ) : (
              <Collapse onChange={handleCollapseChange} className="border-border bg-surface2">
                {modules.map((mod) => (
                  <Collapse.Panel
                    header={
                      <div className="flex justify-between items-center w-full pr-4">
                        <span className="font-semibold text-text1 text-sm">{mod.title}</span>
                        <span className="text-xs text-text3">{mod.description || ''}</span>
                      </div>
                    }
                    key={mod._id}
                  >
                    <div className="flex flex-col gap-3">
                      {!moduleLessons[mod._id] ? (
                        <div className="flex justify-center py-4"><Spin size="small" /></div>
                      ) : moduleLessons[mod._id].length === 0 ? (
                        <span className="text-xs text-text3 pl-4">No lessons in this module.</span>
                      ) : (
                        moduleLessons[mod._id].map((lesson) => (
                          <div
                            key={lesson._id}
                            className="flex items-center justify-between p-3 rounded-lg bg-surface/50 border-border/50"
                          >
                            <div className="flex items-center gap-3">
                              <PlayCircleOutlined className="text-primary text-base" />
                              <span className="text-sm font-medium text-text2">{lesson.title}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              {lesson.isFreePreview && (
                                <Tag color="green" className="m-0 text-[10px] font-mono">
                                  Preview
                                </Tag>
                              )}
                              <span className="text-xs text-text3 font-mono capitalize">
                                {lesson.type}
                              </span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </Collapse.Panel>
                ))}
              </Collapse>
            )}
          </div>

          <div>
            <Typography.Title level={5} className="!text-text1 mb-3">
              Assessments & Quizzes
            </Typography.Title>
            {quizzesLoading ? (
              <Spin size="small" />
            ) : quizzes.length === 0 ? (
              <span className="text-xs text-text3">No quizzes registered for this course.</span>
            ) : (
              <div className="flex flex-col gap-3">
                {quizzes.map((quiz) => {
                  const qCount = quiz.totalQuestions ?? quiz.questionsCount ?? quiz.questions?.length ?? 0;
                  const attempt = quiz.attempt;
                  const isGrading = attempt?.status === 'grading' || attempt?.status === 'submitted';
                  const attemptTagColor = isGrading ? 'processing' : attempt?.isPassed ? 'success' : 'error';
                  const attemptTagLabel = isGrading ? 'Pending' : attempt?.isPassed ? 'Passed' : 'Failed';

                  return (
                    <div
                      key={quiz._id}
                      className="flex items-center justify-between p-4 rounded-xl bg-surface2 border border-border"
                    >
                      <div className="flex items-center gap-3">
                        <FolderOpenOutlined className="text-purple-400 text-lg" />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-text1 block">{quiz.title}</span>
                            {attempt && (
                              <Tag color={attemptTagColor} className="m-0 text-[10px] font-mono uppercase">
                                {attemptTagLabel}
                              </Tag>
                            )}
                          </div>
                          <span className="text-xs text-text3 block mt-0.5">
                            Passing score: {quiz.passMark}% · Questions: {qCount}
                          </span>
                        </div>
                      </div>
                      {isEnrolled && (
                        <div className="flex gap-2">
                          {attempt && (
                            <Button
                              type="default"
                              size="small"
                              onClick={() =>
                                navigate(`/learn/courses/${courseId}/quiz/${quiz._id}/result`)
                              }
                              className={
                                'bg-emerald-600/10 text-emerald-400 ' +
                                'border-emerald-500/30 hover:bg-emerald-600/20'
                              }
                            >
                              Review
                            </Button>
                          )}
                          {(!attempt || quiz.allowRetake || (attempt.status === 'graded' && !attempt.isPassed)) && (
                            <Button
                              type="primary"
                              size="small"
                              onClick={() => navigate(`/learn/courses/${courseId}/quiz/${quiz._id}`)}
                            >
                              {attempt ? 'Re-Attempt' : 'Attempt'}
                            </Button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ),
    },
    {
      key: 'educators',
      label: 'Instructors',
      children: (
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-4 p-4 rounded-xl bg-surface2 border border-border">
            <Avatar
              size={64}
              icon={<UserOutlined />}
              src={course.teacherId?.avatarUrl}
              className="bg-primary/20 text-primary"
            />
            <div>
              <Typography.Text className="text-base font-bold text-text1 block">
                {course.teacherId?.name ?? 'Unknown Educator'}
              </Typography.Text>
              <Typography.Text className="text-xs text-text3 block">
                Primary Instructor · {course.teacherId?.email}
              </Typography.Text>
            </div>
          </div>

          {course.educators && course.educators.filter((edu) => edu._id !== course.teacherId?._id).map((edu) => (
            <div key={edu._id} className="flex items-center gap-4 p-4 rounded-xl bg-surface2 border border-border">
              <Avatar size={64} icon={<UserOutlined />} src={edu.avatarUrl} className="bg-primary/20 text-primary" />
              <div>
                <Typography.Text className="text-base font-bold text-text1 block">
                  {edu.name}
                </Typography.Text>
                <Typography.Text className="text-xs text-text3 block">
                  Co-Educator · {edu.email}
                </Typography.Text>
              </div>
            </div>
          ))}
        </div>
      ),
    },
  ];

  const hasThumbnail = !!course.thumbnailUrl;
  const imageCoverStyle = 'h-48 overflow-hidden relative bg-surface2 ' +
    'flex items-center justify-center border-b border-border';

  return (
    <>
      <PageHeader
        title={course.title}
        subtitle={
          `${course.categoryId?.name ?? 'General'} · ` +
          `${course.difficulty ?? 'All levels'} difficulty · ` +
          `Org: ${course.tenantName || course.tenantId?.name || 'Default'}`
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {
          // ── Main Details Tabs (Left 2 Columns) ──
        }
        <div className="lg:col-span-2">
          <Card className="border-border bg-surface shadow-sm">
            <Tabs defaultActiveKey="about" items={tabItems} />
          </Card>
        </div>

        {
          // Enrolment CTA Card (Right Column)
        }
        <div className="flex flex-col gap-6">
          <Card
            className="border-border bg-surface shadow-sm overflow-hidden"
            cover={
              <div className={imageCoverStyle}>
                {hasThumbnail ? (
                  <img
                    alt={course.title}
                    src={course.thumbnailUrl}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <BookOutlined className="text-6xl text-text3/30" />
                )}
              </div>
            }
          >
            <div className="flex flex-col gap-4">
              <div>
                <span className="text-xs text-text3 uppercase font-mono tracking-wider block">Difficulty</span>
                <Tag color={DIFFICULTY_COLORS[course.difficulty] ?? 'default'} className="m-0 mt-1 uppercase font-mono">
                  {course.difficulty}
                </Tag>
              </div>

              <div className="border-t border-border/50 pt-3">
                <span className="text-xs text-text3 uppercase font-mono tracking-wider block">Course Pricing</span>
                <span className="text-2xl font-extrabold text-primary block mt-1">
                  {course.price ? `₹${course.price}` : 'Free'}
                </span>
              </div>

              {isEnrolled && currentEnrolment && (
                <div className="border-t border-border/50 pt-3 flex flex-col gap-1">
                  <span className="text-xs text-text3 uppercase font-mono tracking-wider">Enrolment Status</span>
                  <div className={
                    'flex items-center gap-1.5 font-semibold text-sm mt-0.5 ' +
                    (currentEnrolment.status === 'completed' ? 'text-success' : 'text-primary')
                  }>
                    {currentEnrolment.status === 'completed' ? (
                      <>
                        <CheckCircleOutlined className="text-success" /> Completed
                      </>
                    ) : (
                      <>
                        <CheckCircleOutlined /> Active Enrolment
                      </>
                    )}
                  </div>
                  <span className="text-xs text-text3 mt-0.5">
                    Progress: {Math.round(currentEnrolment.progressPercent ?? 0)}%
                  </span>
                </div>
              )}

              <div className="border-t border-border/50 pt-4 flex flex-col gap-2">
                {isEnrolled ? (
                  <>
                    <Button
                      type="primary"
                      icon={<PlayCircleOutlined />}
                      size="large"
                      onClick={() => navigate(`/learn/courses/${courseId}/learn`)}
                      // eslint-disable-next-line max-len
                      className="w-full flex items-center justify-center gap-2 bg-cyan-600 hover:bg-cyan-500 border-none font-semibold text-sm"
                    >
                      {currentEnrolment.status === 'completed' ?
                        'Review Course' :
                        'Resume Learning'}
                    </Button>
                    <Button
                      type="text"
                      danger
                      icon={<MinusCircleOutlined />}
                      loading={actionLoading}
                      onClick={handleDrop}
                      className="w-full flex items-center justify-center gap-2 text-xs"
                    >
                      Drop This Course
                    </Button>
                  </>
                ) : isFree ? (
                  <Button
                    type="primary"
                    icon={<PlusCircleOutlined />}
                    size="large"
                    loading={actionLoading}
                    onClick={handleEnrol}
                    className="w-full flex items-center justify-center gap-2 font-semibold"
                  >
                    Enrol Now
                  </Button>
                ) : !isAllowed ? (
                  <Button
                    type="primary"
                    danger
                    disabled
                    size="large"
                    className="w-full font-semibold"
                  >
                    Unavailable for your Org
                  </Button>
                ) : (
                  <Button
                    type="primary"
                    icon={<CreditCardOutlined />}
                    size="large"
                    loading={actionLoading}
                    onClick={handlePurchase}
                    className={
                      'w-full flex items-center justify-center gap-2 ' +
                      'bg-amber-600 hover:bg-amber-500 border-none font-semibold text-sm'
                    }
                  >
                    Buy Now
                  </Button>
                )}
              </div>
            </div>
          </Card>
        </div>
      </div>

      <PaymentModal
        open={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        onSuccess={handlePaymentSuccess}
        courseName={course?.title || 'Course'}
        amount={course?.price || 0}
        currency='INR'
        userName={user?.name || ''}
        userEmail={user?.email || ''}
      />
    </>
  );
}

export default CourseDetailPage;
