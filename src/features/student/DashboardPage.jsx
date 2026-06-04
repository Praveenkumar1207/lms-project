import React, {useEffect, useState} from 'react';
import {useSelector} from 'react-redux';
import {Col, Row, Card, Spin, Empty, Typography, message} from 'antd';
import {
  BookOutlined,
  TrophyOutlined,
  ClockCircleOutlined,
  SafetyCertificateOutlined,
  NotificationOutlined,
} from '@ant-design/icons';

import {getStats} from '../../services/statsService';
import {getMyEnrolments} from '../../services/enrolmentService';
import {listOrgAnnouncements} from '../../services/announcementService';

import StatCard from '../shared/components/StatCard';
import PageHeader from '../shared/components/PageHeader';
import EnrolledCourseCard from './components/EnrolledCourseCard';

function StudentDashboardPage() {
  const {user} = useSelector((state) => state.auth);

  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  const [enrolments, setEnrolments] = useState([]);
  const [enrolmentsLoading, setEnrolmentsLoading] = useState(true);

  const [announcements, setAnnouncements] = useState([]);
  const [announcementsLoading, setAnnouncementsLoading] = useState(true);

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
        setAnnouncements((res.data ?? res ?? []).slice(0, 5)); // show latest 5
      } catch {
        // Fail silently or log
      } finally {
        setAnnouncementsLoading(false);
      }
    };
    fetchAnnouncements();
  }, []);

  const activeEnrolments = enrolments.filter((e) => e.status === 'active');

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Student Dashboard"
        subtitle={`Welcome back, ${user?.name ?? 'Student'}. Keep up the great progress!`}
      />

      {/* ── Stat Cards ── */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} xl={6}>
          <StatCard
            icon={<BookOutlined />}
            label="Enrolled Courses"
            value={stats?.totalEnrolments ?? '0'}
            loading={statsLoading}
            color="text-primary"
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <StatCard
            icon={<TrophyOutlined />}
            label="Completed Courses"
            value={stats?.completedCourses ?? '0'}
            loading={statsLoading}
            color="text-green-500"
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <StatCard
            icon={<SafetyCertificateOutlined />}
            label="Certificates Earned"
            value={stats?.certificatesEarned ?? '0'}
            loading={statsLoading}
            color="text-purple-500"
          />
        </Col>
        <Col xs={24} sm={12} xl={6}>
          <StatCard
            icon={<ClockCircleOutlined />}
            label="Study Hours"
            value={stats?.totalWatchTimeHours !== undefined ? `${stats.totalWatchTimeHours} hrs` : '0 hrs'}
            loading={statsLoading}
            color="text-blue-400"
          />
        </Col>
      </Row>

      <Row gutter={[16, 16]}>
        {/* ── In Progress Courses ── */}
        <Col xs={24} lg={16}>
          <Card
            title={
              <span className="font-semibold text-text1">
                <BookOutlined className="mr-2" /> In Progress Courses
              </span>
            }
            className="border-border bg-surface shadow-sm min-h-[400px]"
          >
            {enrolmentsLoading ? (
              <div className="flex items-center justify-center h-64">
                <Spin size="large" />
              </div>
            ) : activeEnrolments.length === 0 ? (
              <div className="flex items-center justify-center h-64">
                <Empty
                  description="You are not enrolled in any active courses."
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              </div>
            ) : (
              <Row gutter={[16, 16]}>
                {activeEnrolments.map((enrolment) => (
                  <Col xs={24} sm={12} key={enrolment._id}>
                    <EnrolledCourseCard enrolment={enrolment} />
                  </Col>
                ))}
              </Row>
            )}
          </Card>
        </Col>

        {/* ── Organization Announcements ── */}
        <Col xs={24} lg={8}>
          <Card
            title={
              <span className="font-semibold text-text1">
                <NotificationOutlined className="mr-2" /> Announcements
              </span>
            }
            className="border-border bg-surface shadow-sm h-full"
          >
            {announcementsLoading ? (
              <div className="flex items-center justify-center h-48">
                <Spin size="small" />
              </div>
            ) : announcements.length === 0 ? (
              <div className="flex items-center justify-center h-48">
                <Empty
                  description="No new announcements."
                  image={Empty.PRESENTED_IMAGE_SIMPLE}
                />
              </div>
            ) : (
              <div className="flex flex-col gap-4 max-h-[450px] overflow-y-auto pr-1">
                {announcements.map((a) => (
                  <div
                    key={a._id}
                    className="border-b border-border/50 pb-3 last:border-0 last:pb-0"
                  >
                    <Typography.Text className="font-semibold text-text1 block text-sm">
                      {a.title}
                    </Typography.Text>
                    <Typography.Paragraph className="text-xs text-text3 mt-1 mb-2 line-clamp-2">
                      {a.body}
                    </Typography.Paragraph>
                    <Typography.Text className="text-[10px] text-text3 font-mono">
                      Posted {new Date(a.createdAt).toLocaleDateString()}
                    </Typography.Text>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </Col>
      </Row>
    </div>
  );
}

export default StudentDashboardPage;
