import React from 'react';
import {Table, Tag, Progress, Button} from 'antd';
import {EditOutlined, BuildOutlined, TeamOutlined} from '@ant-design/icons';
import {useNavigate} from 'react-router-dom';
import {TEACHER_ROUTES} from '../../../../constants/routes';

function CoursePerformanceTable({courseStats}) {
  const navigate = useNavigate();

  const getStatusColor = (s) => {
    switch (s) {
      case 'published':
        return 'success';
      case 'draft':
        return 'warning';
      case 'archived':
        return 'default';
      default:
        return 'default';
    }
  };

  const columns = [
    {
      title: 'Course Title',
      dataIndex: 'title',
      key: 'title',
      render: (text, record) => (
        <div>
          <span className="font-semibold text-text1">{text}</span>
          <div className="text-xs text-text3 md:hidden mt-0.5">
            Students: {record.enrolledCount}
          </div>
        </div>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 120,
      render: (status) => (
        <Tag color={getStatusColor(status)} className="font-mono text-xs uppercase m-0">
          {status}
        </Tag>
      ),
    },
    {
      title: 'Enrolled',
      dataIndex: 'enrolledCount',
      key: 'enrolledCount',
      width: 100,
      responsive: ['md'],
      render: (count) => <span className="text-text2">{count}</span>,
    },
    {
      title: 'Completed',
      dataIndex: 'completedCount',
      key: 'completedCount',
      width: 100,
      responsive: ['lg'],
      render: (count) => <span className="text-text2">{count}</span>,
    },
    {
      title: 'Completion Rate',
      key: 'completionRate',
      width: 180,
      render: (_, record) => {
        const rate = record.enrolledCount > 0 ?
          Math.round((record.completedCount / record.enrolledCount) * 100) :
          0;
        return (
          <div className="flex items-center gap-2">
            <Progress
              percent={rate}
              size="small"
              strokeColor="#0cdeed"
              trailColor="#27272a"
              showInfo={false}
              className="m-0 flex-1"
            />
            <span className="text-xs font-mono text-text2 w-8 text-right">{rate}%</span>
          </div>
        );
      },
    },
    {
      title: 'Avg. Quiz Score',
      dataIndex: 'avgQuizScore',
      key: 'avgQuizScore',
      width: 140,
      render: (score) => (
        <span className={`font-mono text-sm ${score >= 70 ? 'text-success' : 'text-text2'}`}>
          {score > 0 ? `${score}%` : '—'}
        </span>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 160,
      render: (_, record) => (
        <div className="flex gap-2">
          <Button
            type="text"
            icon={<EditOutlined />}
            size="small"
            className="text-text2 hover:text-primary rounded-sm"
            onClick={() => navigate(TEACHER_ROUTES.COURSE_EDIT.replace(':courseId', record.courseId))}
          />
          <Button
            type="text"
            icon={<BuildOutlined />}
            size="small"
            className="text-text2 hover:text-primary rounded-sm"
            onClick={() => navigate(TEACHER_ROUTES.COURSE_BUILD.replace(':courseId', record.courseId))}
          />
          <Button
            type="text"
            icon={<TeamOutlined />}
            size="small"
            className="text-text2 hover:text-primary rounded-sm"
            onClick={() => navigate(TEACHER_ROUTES.COURSE_STUDENTS.replace(':courseId', record.courseId))}
          />
        </div>
      ),
    },
  ];

  return (
    <Table
      dataSource={courseStats}
      columns={columns}
      rowKey="courseId"
      pagination={{pageSize: 5}}
      className="w-full"
    />
  );
}

export default CoursePerformanceTable;
