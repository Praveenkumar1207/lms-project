/* eslint-disable max-len */
import React, {useEffect, useState} from 'react';
import {useSelector} from 'react-redux';
import {Col, Row, Card, Spin, Empty, Button, Progress, Tag, message} from 'antd';
import {
  BookOutlined,
  TrophyOutlined,
  PlayCircleOutlined,
  SafetyCertificateOutlined,
  NotificationOutlined,
  QuestionCircleOutlined,
} from '@ant-design/icons';
import {useNavigate} from 'react-router-dom';

import {getStats} from '../../services/statsService';
import {getMyEnrolments} from '../../services/enrolmentService';
import {listOrgAnnouncements} from '../../services/announcementService';
import StudentOnboardingTour from './components/StudentOnboardingTour';

function StudentDashboardPage() {
  const navigate = useNavigate();
  const {user} = useSelector((state) => state.auth);

  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  const [enrolments, setEnrolments] = useState([]);
  const [enrolmentsLoading, setEnrolmentsLoading] = useState(true);

  const [announcements, setAnnouncements] = useState([]);
  const [announcementsLoading, setAnnouncementsLoading] = useState(true);

  const [showOnboarding, setShowOnboarding] = useState(false);

  const handleCloseOnboarding = () => {
    setShowOnboarding(false);
  };

  // Fetch student stats
  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await getStats();
        setStats(res.data ?? res);
      } catch {
        message.error('Failed to load dashboard metrics.');
      } finally {
        setStatsLoading(false);
      }
    };
    fetchStats();
  }, []);

  // Fetch enrolled courses
  useEffect(() => {
    const fetchEnrolments = async () => {
      try {
        const res = await getMyEnrolments();
        setEnrolments(res.data ?? res ?? []);
      } catch {
        message.error('Failed to load enrolled courses.');
      } finally {
        setEnrolmentsLoading(false);
      }
    };
    fetchEnrolments();
  }, []);

  // Fetch announcements
  useEffect(() => {
    const fetchAnnouncements = async () => {
      try {
        const res = await listOrgAnnouncements();
        setAnnouncements(res.data ?? res ?? []);
      } catch {
        // Fail silently
      } finally {
        setAnnouncementsLoading(false);
      }
    };
    fetchAnnouncements();
  }, []);

  const activeEnrolments = enrolments
      .filter((e) => e.status === 'active' && Math.round(e.progressPercent || 0) < 100)
      .sort((a, b) => new Date(b.updatedAt || b.enrolledAt) - new Date(a.updatedAt || a.enrolledAt));
  const continueEnrolment = activeEnrolments.length > 0 ? activeEnrolments[0] : null;

  // Helper for item colors in the course list
  const getCourseColor = (percent, status) => {
    if (status === 'completed') {
      return {
        dot: 'bg-emerald-500',
        bar: '#10b981',
      };
    }
    if (percent > 0) {
      return {
        dot: 'bg-blue-500',
        bar: '#3b82f6',
      };
    }
    return {
      dot: 'bg-amber-500',
      bar: '#f59e0b',
    };
  };

  // Helper for announcement icons
  const getAnnouncementIcon = (title) => {
    if (/cert/i.test(title)) {
      return {
        icon: <SafetyCertificateOutlined className="text-emerald-500" />,
        bg: 'bg-emerald-500/10 border-emerald-500/20',
      };
    }
    return {
      icon: <NotificationOutlined className="text-blue-500" />,
      bg: 'bg-blue-500/10 border-blue-500/20',
    };
  };

  // Prepend certificate ready announcements dynamically if user has completed courses
  const finalAnnouncements = [...announcements];
  const completedEnrolments = enrolments.filter(
      (e) => e.status === 'completed',
  );
  completedEnrolments.forEach((e) => {
    finalAnnouncements.unshift({
      _id: `cert-${e._id}`,
      title: 'Certificate ready',
      body: `${e.courseId?.title || 'Course'} · Download PDF`,
      createdAt: e.completedAt || e.updatedAt || e.enrolledAt || '2026-06-01T00:00:00.000Z',
    });
  });

  // Sort announcements by recently released (newest first)
  finalAnnouncements.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  const handleResume = (courseId) => {
    if (courseId) {
      navigate(`/learn/courses/${courseId}/learn`);
    } else {
      navigate('/learn/courses');
    }
  };

  const isPageLoading = statsLoading || enrolmentsLoading || announcementsLoading;

  if (isPageLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Spin size="large" />
      </div>
    );
  }


  return (
    <div className="flex flex-col gap-6 pb-12 w-full text-left">
      {showOnboarding && <StudentOnboardingTour onClose={handleCloseOnboarding} />}

      {/* Greeting Header */}
      <div className="flex justify-between items-center gap-4 border-b border-border/10 pb-4">
        <div>
          <h1 className="text-xl md:text-2xl font-extrabold text-text1 m-0">
            Welcome back, {user?.name || 'Learner'}!
          </h1>
          <p className="text-xs text-text3 mt-1 m-0">
            Here's a summary of your learning progress and announcements.
          </p>
        </div>
        <Button
          type="default"
          icon={<QuestionCircleOutlined />}
          onClick={() => setShowOnboarding(true)}
          className="border-white/10 text-text2 hover:text-primary hover:border-primary/50 text-xs py-1.5 h-auto flex items-center gap-1.5 cursor-pointer"
        >
          Quick Tour
        </Button>
      </div>

      {
        // 1. Continue Learning Banner
      }
      {continueEnrolment ? (
        <Card className="border-border bg-surface shadow-sm">
          <div className="flex flex-col gap-3">
            <div className="flex justify-between items-start gap-4">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-text3">
                  Continue Learning
                </span>
                <h2 className="text-lg md:text-xl font-bold text-text1 mt-1 mb-0">
                  {continueEnrolment.courseId?.title}
                </h2>
                <span className="text-xs text-text3 mt-1.5 block">
                  {continueEnrolment.courseId?.totalLessons > 0 ? (
                    `Lesson ${continueEnrolment.completedLessons + 1} ` +
                    `of ${continueEnrolment.courseId?.totalLessons} · Ongoing Study`
                  ) : (
                    'No lessons yet · Ongoing Study'
                  )}
                </span>
              </div>
              <Button
                type="default"
                icon={<PlayCircleOutlined />}
                onClick={() => handleResume(continueEnrolment.courseId?._id)}
                className="border-primary text-primary hover:bg-primary/10 flex items-center gap-1.5"
              >
                Resume
              </Button>
            </div>

            <div className="flex items-center gap-4 mt-2">
              <Progress
                percent={Math.round(continueEnrolment.progressPercent || 0)}
                strokeColor="var(--color-primary, #06b6d4)"
                railColor="var(--color-surface2, #1e293b)"
                showInfo={false}
                className="flex-1 !m-0"
              />
              <span className="text-text2 font-mono text-xs font-semibold">
                {Math.round(continueEnrolment.progressPercent || 0)}%
              </span>
            </div>
          </div>
        </Card>
      ) : (
        <Card className="border-border bg-surface shadow-sm">
          <div className="flex flex-col items-center justify-center py-6 text-center gap-4">
            <Empty
              description="You have no active courses in progress."
              image={Empty.PRESENTED_IMAGE_SIMPLE}
            />
            <Button
              type="primary"
              onClick={() => handleResume(null)}
              className="px-6"
            >
              Browse Course Catalogue
            </Button>
          </div>
        </Card>
      )}

      {
        // 2. Stats Grid
      }
      <Row gutter={[16, 16]} className="w-full">
        <Col xs={24} md={8}>
          <Card className="border-border bg-surface shadow-sm" styles={{body: {padding: '16px'}}}>
            <span className="text-2xl md:text-3xl font-extrabold text-text1 block">
              {stats?.totalEnrolments ?? '0'}
            </span>
            <span className="text-[11px] text-text3 font-semibold uppercase tracking-wider block mt-1">
              Courses enrolled
            </span>
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card className="border-border bg-surface shadow-sm" styles={{body: {padding: '16px'}}}>
            <span className="text-2xl md:text-3xl font-extrabold text-text1 block">
              {stats?.completedCourses ?? '0'}
            </span>
            <span className="text-[11px] text-text3 font-semibold uppercase tracking-wider block mt-1">
              Completed
            </span>
          </Card>
        </Col>
        <Col xs={24} md={8}>
          <Card className="border-border bg-surface shadow-sm" styles={{body: {padding: '16px'}}}>
            <span className="text-2xl md:text-3xl font-extrabold text-emerald-500 block">
              {stats?.certificatesEarned ?? '0'}
            </span>
            <span className="text-[11px] text-text3 font-semibold uppercase tracking-wider block mt-1">
              Certificates
            </span>
          </Card>
        </Col>
      </Row>

      {
        // 3. My Courses & Announcements Grid
      }
      <Row gutter={[20, 20]} className="w-full">
        {
          // Left Column: My Courses
        }
        <Col xs={24} md={12}>
          <Card
            title={
              <span className="text-[10px] font-bold uppercase tracking-wider text-text3">
                My Courses
              </span>
            }
            className="border-border bg-surface shadow-sm min-h-[280px]"
          >
            {enrolments.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10">
                <Empty description="No enrolled courses." image={Empty.PRESENTED_IMAGE_SIMPLE} />
              </div>
            ) : (
              <div className="flex flex-col divide-y divide-border/20">
                {enrolments.map((enrolment) => {
                  const percent = Math.round(enrolment.progressPercent || 0);
                  const color = getCourseColor(percent, enrolment.status);
                  const isCompleted = enrolment.status === 'completed';
                  return (
                    <div
                      key={enrolment._id}
                      className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                    >
                      <div className="flex items-center gap-2.5 flex-1 min-w-0">
                        <span className={`h-2.5 w-2.5 rounded-full ${color.dot} flex-shrink-0`} />
                        <span className="text-sm font-semibold text-text1 truncate">
                          {enrolment.courseId?.title || 'Untitled Course'}
                        </span>
                        {isCompleted && (
                          <Tag
                            color="green"
                            className="m-0 text-[9px] uppercase font-mono py-0 px-1 font-semibold leading-normal"
                          >
                            Completed
                          </Tag>
                        )}
                      </div>
                      <div className="flex items-center gap-3 w-32 md:w-48 flex-shrink-0">
                        <Progress
                          percent={percent}
                          strokeColor={color.bar}
                          railColor="var(--color-surface2, #1e293b)"
                          showInfo={false}
                          size="small"
                          className="flex-1 !m-0"
                        />
                        <span className="text-xs font-mono font-semibold text-text2 w-8 text-right">
                          {percent}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </Col>

        {
          // Right Column: Announcements
        }
        <Col xs={24} md={12}>
          <Card
            title={
              <span className="text-[10px] font-bold uppercase tracking-wider text-text3">
                Announcements
              </span>
            }
            className="border-border bg-surface shadow-sm min-h-[280px]"
          >
            {finalAnnouncements.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10">
                <Empty description="No announcements." image={Empty.PRESENTED_IMAGE_SIMPLE} />
              </div>
            ) : (
              <div className="flex flex-col divide-y divide-border/20">
                {finalAnnouncements.slice(0, 3).map((a) => {
                  const iconInfo = getAnnouncementIcon(a.title);
                  return (
                    <div
                      key={a._id}
                      className="flex gap-3.5 py-3 first:pt-0 last:pb-0"
                    >
                      <div
                        className={
                          'h-9 w-9 rounded-lg flex items-center justify-center ' +
                          `border flex-shrink-0 ${iconInfo.bg}`
                        }
                      >
                        {iconInfo.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-sm font-semibold text-text1 block truncate">
                          {a.title}
                        </span>
                        <span className="text-xs text-text3 block mt-0.5 truncate">
                          {a.body}
                        </span>
                        <span className="text-[10px] text-text3/70 block mt-1 font-mono">
                          {new Date(a.createdAt).toLocaleDateString('en-US', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                          })}{' '}
                          · Organisation
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
}

export default StudentDashboardPage;
