import React from 'react';
import {Card, Tag, Button} from 'antd';
import {useNavigate} from 'react-router-dom';
import {
  EditOutlined,
  BuildOutlined,
  TeamOutlined,
  BookOutlined,
} from '@ant-design/icons';
import {TEACHER_ROUTES} from '../../../../constants/routes';

function CourseCard({course, onEdit}) {
  const navigate = useNavigate();
  const {
    _id,
    title,
    description,
    difficulty = 'beginner',
    status = 'draft',
    thumbnailUrl,
    enrolledCount = 0,
  } = course || {};

  const getDifficultyColor = (level) => {
    switch (level) {
      case 'beginner':
        return 'green';
      case 'intermediate':
        return 'orange';
      case 'advanced':
        return 'red';
      default:
        return 'default';
    }
  };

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

  const handleEditClick = (e) => {
    e.stopPropagation();
    if (onEdit) {
      onEdit(_id);
    } else {
      navigate(TEACHER_ROUTES.COURSE_EDIT.replace(':courseId', _id));
    }
  };

  const handleBuildClick = (e) => {
    e.stopPropagation();
    navigate(TEACHER_ROUTES.COURSE_BUILD.replace(':courseId', _id));
  };

  const handleStudentsClick = (e) => {
    e.stopPropagation();
    navigate(TEACHER_ROUTES.COURSE_STUDENTS.replace(':courseId', _id));
  };

  const btnClass = 'text-text2 hover:text-primary hover:bg-surface3 ' +
    'rounded-sm flex flex-col items-center justify-center h-auto py-2 text-xs';

  return (
    <Card
      hoverable
      className="flex flex-col h-full border-border bg-surface rounded-lg overflow-hidden group"
      cover={
        <div className="h-40 w-full bg-surface3 flex items-center justify-center text-text3 relative overflow-hidden">
          {thumbnailUrl ? (
            <img
              src={thumbnailUrl}
              alt={title}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <BookOutlined className="text-4xl text-text3" />
          )}
          <Tag
            color={getStatusColor(status)}
            className="absolute top-3 right-3 font-mono text-xs uppercase m-0"
          >
            {status}
          </Tag>
        </div>
      }
      bodyStyle={{
        padding: '16px',
        display: 'flex',
        flexDirection: 'column',
        flexGrow: 1,
      }}
    >
      <div className="flex-1">
        <div className="flex items-center justify-between mb-2">
          <Tag color={getDifficultyColor(difficulty)} className="font-mono text-xs uppercase m-0">
            {difficulty}
          </Tag>
          <span className="flex items-center gap-1 text-xs text-text3">
            <TeamOutlined /> {enrolledCount} {enrolledCount === 1 ? 'student' : 'students'}
          </span>
        </div>

        <h3 className="text-base font-semibold text-text1 line-clamp-1 mb-2">
          {title}
        </h3>

        <p className="text-xs text-text3 line-clamp-2 mb-4 leading-relaxed">
          {description}
        </p>
      </div>

      <div className="grid grid-cols-3 gap-2 pt-3 border-t border-border mt-auto">
        <Button
          type="text"
          icon={<EditOutlined />}
          className={btnClass}
          onClick={handleEditClick}
        >
          Edit
        </Button>
        <Button
          type="text"
          icon={<BuildOutlined />}
          className={btnClass}
          onClick={handleBuildClick}
        >
          Builder
        </Button>
        <Button
          type="text"
          icon={<TeamOutlined />}
          className={btnClass}
          onClick={handleStudentsClick}
        >
          Students
        </Button>
      </div>
    </Card>
  );
}

export default CourseCard;
