import React from 'react';
import {useNavigate} from 'react-router-dom';
import {TEACHER_ROUTES} from '../../../../constants/routes';

function CourseNavigationTabs({courseId, activeTab}) {
  const navigate = useNavigate();

  const tabs = [
    {
      key: 'builder',
      label: 'Curriculum',
      path: TEACHER_ROUTES.COURSE_BUILD.replace(':courseId', courseId),
    },
    {
      key: 'quizzes',
      label: 'Quizzes',
      path: TEACHER_ROUTES.COURSE_QUIZZES.replace(':courseId', courseId),
    },
    {
      key: 'announcements',
      label: 'Announcements',
      path: TEACHER_ROUTES.COURSE_ANNOUNCEMENTS.replace(':courseId', courseId),
    },
    {
      key: 'students',
      label: 'Students',
      path: TEACHER_ROUTES.COURSE_STUDENTS.replace(':courseId', courseId),
    },
  ];

  return (
    <div className="flex border-b border-border gap-2">
      {tabs.map((tab) => {
        const isActive = activeTab === tab.key;
        return (
          <button
            key={tab.key}
            onClick={() => navigate(tab.path)}
            className={
              'px-4 py-2 text-sm font-semibold transition-all border-b-2 -mb-[2px] ' +
              (isActive ?
                'border-primary text-primary' :
                'border-transparent text-text3 hover:text-text2')
            }
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

export default CourseNavigationTabs;
