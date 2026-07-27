import React, {useState} from 'react';
import {Card, Button, Tag, Typography, message} from 'antd';
import {
  BookOutlined, UserOutlined, PlusCircleOutlined,
  RightCircleOutlined, CreditCardOutlined,
} from '@ant-design/icons';
import {useNavigate} from 'react-router-dom';
import {useSelector} from 'react-redux';
import {enrolInCourse} from '../../../services/enrolmentService';
import {purchaseCourse} from '../../../services/courseService';
import PaymentModal from './PaymentModal';

const DIFFICULTY_COLORS = {
  beginner: 'green',
  intermediate: 'blue',
  advanced: 'volcano',
};

function CatalogCourseCard({course, enrolment, onEnrolSuccess}) {
  const navigate = useNavigate();
  const [enrolling, setEnrolling] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const {user} = useSelector((state) => state.auth);

  const teacher = course?.teacherId ?? {};
  const category = course?.categoryId ?? {};

  const isEnrolled = !!enrolment;
  const isCompleted = isEnrolled && (
    Math.round(enrolment.progressPercent ?? 0) >= 100 || enrolment.status === 'completed'
  );

  const isFree = !course.accessType ||
                 course.accessType === 'free_all' ||
                 (course.freeAccessEmails && course.freeAccessEmails.includes(user?.email));

  const isAllowed = !course.accessType ||
                    course.accessType !== 'paid_tenants' ||
                    (course.freeAccessEmails && course.freeAccessEmails.includes(user?.email)) ||
                    (course.allowedTenants && course.allowedTenants.some(
                        (t) => (t._id || t).toString() === user?.tenantId?.toString(),
                    ));


  const handleEnrol = async (e) => {
    e.stopPropagation();
    setEnrolling(true);
    try {
      await enrolInCourse(course._id);
      message.success(`Successfully enrolled in ${course.title}!`);
      if (onEnrolSuccess) onEnrolSuccess();
    } catch (err) {
      message.error(err.response?.data?.message ?? 'Failed to enrol in course.');
    } finally {
      setEnrolling(false);
    }
  };

  const handlePurchase = (e) => {
    e.stopPropagation();
    setPaymentModalOpen(true);
  };

  const handlePaymentSuccess = async (paymentId) => {
    try {
      await purchaseCourse(course._id, paymentId);
      message.success('Payment successful! Enrolled in course.');
      if (onEnrolSuccess) onEnrolSuccess();
    } catch (err) {
      message.error(err.response?.data?.message ?? 'Failed to complete course purchase.');
    } finally {
      setPaymentModalOpen(false);
    }
  };

  const handleCardClick = () => {
    navigate(`/learn/courses/${course._id}`);
  };

  return (
    <>
      <Card
        hoverable
        onClick={handleCardClick}
        className="border-border bg-surface shadow-sm overflow-hidden flex flex-col h-full"
        styles={{
          body: {
            display: 'flex',
            flexDirection: 'column',
            flex: 1,
          },
        }}
        cover={
          <div className="h-44 overflow-hidden relative bg-surface2 flex items-center justify-center">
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
            <div className="flex justify-between items-start gap-2 mb-1">
              {category.name && (
                <span className="text-[10px] uppercase font-mono text-primary bg-primary/10 px-1.5 py-0.5 rounded">
                  {category.name}
                </span>
              )}
              <span className="text-xs text-text3 font-mono font-medium">
                {course.totalLessons ?? 0} Lessons
              </span>
            </div>
            <Typography.Title level={5} className="!text-text1 !mb-1 line-clamp-2">
              {course.title ?? 'Untitled Course'}
            </Typography.Title>
            <div className="flex flex-col gap-1 mt-1.5 text-xs text-text3">
              <div className="flex items-center gap-1.5">
                <UserOutlined />
                <span>{teacher.name ?? 'Unknown Educator'}</span>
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

          <p className="text-xs text-text3 line-clamp-2 m-0 mt-1">
            {course.description ?? 'No description provided.'}
          </p>

          <div className="mt-auto pt-2 flex gap-2">
            {isEnrolled ? (
            <Button
              type="primary"
              icon={<RightCircleOutlined />}
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/learn/courses/${course._id}/learn`);
              }}
              // eslint-disable-next-line max-len
              className="w-full flex items-center justify-center gap-1.5 bg-cyan-600 hover:bg-cyan-500 border-none text-xs font-semibold"
            >
              {isCompleted ? 'Review Course' : 'Resume Learning'}
            </Button>
          ) : (
            <>
              <Button
                type="default"
                onClick={handleCardClick}
                className="flex-1 text-xs"
              >
                Details
              </Button>
              {isFree ? (
                <Button
                  type="primary"
                  icon={<PlusCircleOutlined />}
                  loading={enrolling}
                  onClick={handleEnrol}
                  className="flex-1 text-xs flex items-center justify-center gap-1"
                >
                  Enrol
                </Button>
              ) : !isAllowed ? (
                <Button
                  type="primary"
                  danger
                  disabled
                  className="flex-1 text-xs"
                >
                  Unavailable
                </Button>
              ) : (
                <Button
                  type="primary"
                  icon={<CreditCardOutlined />}
                  loading={enrolling}
                  onClick={handlePurchase}
                  className={
                    'flex-1 text-xs flex items-center justify-center gap-1 ' +
                    'bg-amber-600 hover:bg-amber-500 border-none'
                  }
                >
                  Buy (₹{course.price})
                </Button>
              )}
            </>
          )}
          </div>
        </div>
      </Card>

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

export default CatalogCourseCard;
