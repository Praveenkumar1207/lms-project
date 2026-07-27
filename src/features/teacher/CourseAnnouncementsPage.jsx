import React from 'react';
import {useParams, useNavigate} from 'react-router-dom';
import {useSelector} from 'react-redux';
import {Button, Spin} from 'antd';
import {ArrowLeftOutlined, PlusOutlined, NotificationOutlined} from '@ant-design/icons';
import {TEACHER_ROUTES} from '../../constants/routes';
import {useAnnouncements} from '../../hooks/useAnnouncements';
import AnnouncementCard from './components/announcements/AnnouncementCard';
import AnnouncementModal from './components/announcements/AnnouncementModal';
import CourseNavigationTabs from './components/builder/CourseNavigationTabs';

function CourseAnnouncementsPage() {
  const {courseId} = useParams();
  const navigate = useNavigate();
  const {user} = useSelector((state) => state.auth);

  const {
    announcements,
    loading,
    modal,
    submitting,
    setModal,
    handleSubmit,
    handleDelete,
  } = useAnnouncements(courseId);

  return (
    <div className="flex flex-col gap-6 w-full max-w-4xl mx-auto">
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
            <h1 className="text-xl font-bold text-text1 leading-tight">Announcements</h1>
            <p className="text-xs text-text3 mt-0.5">
              Notify enrolled students about updates.
            </p>
          </div>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={() => setModal({open: true, editing: null})}
          className="rounded-md h-10 px-5"
        >
          Post Announcement
        </Button>
      </div>

      <CourseNavigationTabs courseId={courseId} activeTab="announcements" />

      {
        // Announcements list
      }
      {loading ? (
        <div className="flex h-[40vh] items-center justify-center">
          <Spin size="large" tip="Loading announcements..." />
        </div>
      ) : announcements.length === 0 ? (
        <div className={
          'flex flex-col items-center justify-center py-20 text-center ' +
          'border border-border rounded-lg bg-surface'
        }>
          <NotificationOutlined className="text-4xl text-text3 mb-3" />
          <h3 className="text-base font-semibold text-text1 m-0">No announcements yet</h3>
          <p className="text-xs text-text3 mt-1 m-0 max-w-xs">
            Post your first announcement to keep enrolled students informed.
          </p>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            className="mt-4 rounded-md"
            onClick={() => setModal({open: true, editing: null})}
          >
            Post Announcement
          </Button>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {announcements.map((a) => (
            <AnnouncementCard
              key={a._id}
              announcement={a}
              currentUserId={user?.id || user?._id}
              onEdit={(ann) => setModal({open: true, editing: ann})}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}

      <AnnouncementModal
        open={modal.open}
        editing={modal.editing}
        loading={submitting}
        onCancel={() => setModal({open: false, editing: null})}
        onSubmit={handleSubmit}
      />
    </div>
  );
}

export default CourseAnnouncementsPage;
