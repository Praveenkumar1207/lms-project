import React from 'react';
import {useParams, useNavigate} from 'react-router-dom';
import {Button, Spin, Table, Tag, Progress, Avatar} from 'antd';
import {ArrowLeftOutlined, TeamOutlined, EyeOutlined} from '@ant-design/icons';
import {TEACHER_ROUTES} from '../../constants/routes';
import {useCourseStudents} from '../../hooks/useCourseStudents';
import StudentProgressDrawer from './components/students/StudentProgressDrawer';
import CourseNavigationTabs from './components/builder/CourseNavigationTabs';

function CourseStudentsPage() {
  const {courseId} = useParams();
  const navigate = useNavigate();

  const {
    students,
    loading,
    drawerStudent,
    progressData,
    progressLoading,
    openStudentProgress,
    closeDrawer,
  } = useCourseStudents(courseId);

  const columns = [
    {
      title: 'Student',
      dataIndex: 'name',
      key: 'name',
      render: (_, row) => {
        const name = row.name || row.fullName ||
          `${row.firstName || ''} ${row.lastName || ''}`.trim() || 'Unknown';
        return (
          <div className="flex items-center gap-3">
            <Avatar className="bg-surface3 text-primary flex-shrink-0">
              {name.charAt(0).toUpperCase()}
            </Avatar>
            <div className="min-w-0">
              <p className="text-sm font-medium text-text1 m-0 truncate">{name}</p>
              <p className="text-xs text-text3 m-0 truncate">{row.email}</p>
            </div>
          </div>
        );
      },
    },
    {
      title: 'Progress',
      dataIndex: 'completionPercentage',
      key: 'progress',
      width: 160,
      render: (pct) => (
        <Progress
          percent={Math.round(pct || 0)}
          size="small"
          strokeColor="var(--primary)"
          railColor="var(--surface3)"
        />
      ),
    },
    {
      title: 'Status',
      key: 'status',
      width: 120,
      render: (_, row) => {
        const isFinished = row.completedAt ||
          Math.round(row.completionPercentage || 0) >= 100 ||
          row.status === 'completed';
        return (
          <Tag color={isFinished ? 'success' : 'processing'}>
            {isFinished ? 'Completed' : 'In Progress'}
          </Tag>
        );
      },
    },
    {
      title: '',
      key: 'action',
      width: 60,
      render: (_, row) => (
        <Button
          type="text"
          icon={<EyeOutlined />}
          onClick={() => openStudentProgress(row)}
          className="text-text3 hover:text-primary"
        />
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-6 w-full max-w-5xl mx-auto">
      {
        // Header
      }
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate(TEACHER_ROUTES.COURSES)}
            className="text-text2 hover:text-primary h-10 w-10 rounded-sm bg-surface border border-border"
          />
          <div>
            <h1 className="text-xl font-bold text-text1 leading-tight">
              Enrolled Students
            </h1>
            <p className="text-xs text-text3 mt-0.5">
              <TeamOutlined className="mr-1" />{students.length} student{students.length !== 1 ? 's' : ''} enrolled
            </p>
          </div>
        </div>
      </div>

      <CourseNavigationTabs courseId={courseId} activeTab="students" />

      {loading ? (
        <div className="flex h-[40vh] w-full items-center justify-center">
          <Spin size="large" tip="Loading students..." />
        </div>
      ) : (
        <div className="border border-border rounded-lg overflow-hidden">
          <Table
            dataSource={students}
            columns={columns}
            rowKey={(r) => r._id || r.userId}
            pagination={{pageSize: 15}}
            locale={{emptyText: 'No students enrolled yet.'}}
            className="ant-table-students"
          />
        </div>
      )}

      <StudentProgressDrawer
        student={drawerStudent}
        progressData={progressData}
        loading={progressLoading}
        onClose={closeDrawer}
      />
    </div>
  );
}

export default CourseStudentsPage;
