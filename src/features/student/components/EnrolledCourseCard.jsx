import React from 'react';
import {Card, Progress, Button, Tag, Typography} from 'antd';
import {PlayCircleOutlined, BookOutlined, UserOutlined} from '@ant-design/icons';
import {useNavigate} from 'react-router-dom';

const DIFFICULTY_COLORS = {
  beginner: 'green',
  intermediate: 'blue',
  advanced: 'volcano',
};

function EnrolledCourseCard({enrolment}) {
  const navigate = useNavigate();
  const course = enrolment?.courseId ?? {};
  const teacher = course?.teacherId ?? {};

  const handleContinue = () => {
    navigate(`/learn/courses/${course._id}/learn`);
  };

  const allEducators = course.educatorNames && course.educatorNames.length > 0 ?
    course.educatorNames.join(', ') :
    (course.educators && course.educators.length > 0 ?
      course.educators.map((e) => e.name ?? e).join(', ') :
      (teacher.name ?? 'Unknown Educator'));

  const isCompleted = Math.round(enrolment?.progressPercent ?? 0) >= 100 || enrolment?.status === 'completed';

  return (
    <Card
      hoverable
      className="border-border bg-surface shadow-sm overflow-hidden flex flex-col h-full"
      styles={{
        body: {
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
        },
      }}
      cover={
        <div className="h-40 overflow-hidden relative bg-surface2 flex items-center justify-center">
          {course.thumbnailUrl ? (
            <img
              alt={course.title}
              src={course.thumbnailUrl}
              className="w-full h-full object-cover transition-transform duration-300 hover:scale-105"
            />
          ) : (
            <BookOutlined className="text-5xl text-text3/30" />
          )}
          {isCompleted && (
            <Tag
              color="green"
              className="absolute top-3 left-3 m-0 uppercase font-semibold text-xs shadow-md animate-pulse"
            >
              Completed
            </Tag>
          )}
          <Tag
            color={DIFFICULTY_COLORS[course.difficulty] ?? 'default'}
            className="absolute top-3 right-3 m-0 uppercase font-mono text-xs"
          >
            {course.difficulty ?? 'unknown'}
          </Tag>
        </div>
      }
    >
      <div className="flex flex-col flex-1 gap-3">
        <div>
          <Typography.Title level={5} className="!text-text1 !mb-1 line-clamp-1">
            {course.title ?? 'Untitled Course'}
          </Typography.Title>
          <div className="flex flex-col gap-1 mt-1.5 text-xs text-text3">
            <div className="flex items-center gap-1.5">
              <UserOutlined />
              <span>{allEducators}</span>
            </div>
            {(course.tenantName || course.tenantId?.name) && (
              <div className="text-[11px] font-medium flex items-center gap-1">
                <span>Org:</span>
                <span className="text-text2">
                  {course.tenantName || course.tenantId?.name}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="mt-auto">
          <div className="flex justify-between items-center text-xs text-text2 mb-1.5">
            <span>Progress</span>
            <span className="font-mono font-medium">
              {enrolment.completedLessons ?? 0} / {course.totalLessons ?? 0} Lessons
            </span>
          </div>
          <Progress
            percent={Math.round(enrolment.progressPercent ?? 0)}
            strokeColor="var(--color-primary, #06b6d4)"
            trailColor="var(--color-surface2, #1e293b)"
            size="small"
            className="mb-3"
          />

          <Button
            type="primary"
            icon={<PlayCircleOutlined />}
            onClick={handleContinue}
            className="w-full flex items-center justify-center gap-2"
          >
            {isCompleted ? 'Review Course' : 'Continue Learning'}
          </Button>
        </div>
      </div>
    </Card>
  );
}

export default EnrolledCourseCard;
