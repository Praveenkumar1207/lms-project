import React from 'react';
import {Card} from 'antd';
import {
  BookOutlined,
  TeamOutlined,
  LineChartOutlined,
  TrophyOutlined,
} from '@ant-design/icons';

function StatsOverview({stats}) {
  const {totalCourses = 0, courseStats = []} = stats || {};

  // Compute stats client-side
  const totalStudents = courseStats.reduce((acc, c) => acc + (c.enrolledCount || 0), 0);

  const coursesWithStudents = courseStats.filter((c) => c.enrolledCount > 0);
  const avgProgress = coursesWithStudents.length > 0 ?
    Math.round(coursesWithStudents.reduce((acc, c) => acc + (c.avgProgress || 0), 0) / coursesWithStudents.length) :
    0;

  const coursesWithQuizzes = courseStats.filter((c) => c.avgQuizScore > 0);
  const avgQuizScore = coursesWithQuizzes.length > 0 ?
    Math.round(coursesWithQuizzes.reduce((acc, c) => acc + (c.avgQuizScore || 0), 0) / coursesWithQuizzes.length) :
    0;

  const cards = [
    {
      title: 'Total Courses',
      value: totalCourses,
      icon: <BookOutlined className="text-xl text-primary" />,
      desc: 'Active course catalogs',
    },
    {
      title: 'Total Enrolled',
      value: totalStudents,
      icon: <TeamOutlined className="text-xl text-primary" />,
      desc: 'Learners in your classes',
    },
    {
      title: 'Avg. Progress',
      value: `${avgProgress}%`,
      icon: <LineChartOutlined className="text-xl text-primary" />,
      desc: 'Course completion progress',
    },
    {
      title: 'Avg. Quiz Score',
      value: `${avgQuizScore}%`,
      icon: <TrophyOutlined className="text-xl text-primary" />,
      desc: 'Overall student performance',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card, idx) => (
        <Card
          key={idx}
          className="border-border bg-surface rounded-lg"
          bodyStyle={{padding: '16px'}}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-text3">{card.title}</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-accent-light">
              {card.icon}
            </div>
          </div>
          <div className="text-2xl font-bold text-text1">{card.value}</div>
          <p className="mt-1 text-xs text-text3">{card.desc}</p>
        </Card>
      ))}
    </div>
  );
}

export default StatsOverview;
