import React from 'react';
import {useParams, useNavigate} from 'react-router-dom';
import {Button, Spin} from 'antd';
import {ArrowLeftOutlined, PlusOutlined, BookOutlined} from '@ant-design/icons';
import ModuleItem from './components/builder/ModuleItem';
import AddModuleModal from './components/builder/AddModuleModal';
import CourseNavigationTabs from './components/builder/CourseNavigationTabs';
import {TEACHER_ROUTES} from '../../constants/routes';
import {useCourseBuilder} from '../../hooks/useCourseBuilder';

function CourseBuilderPage() {
  const {courseId} = useParams();
  const navigate = useNavigate();

  const {
    course,
    modules,
    loading,
    error,
    modalOpen,
    editingModule,
    submitting,
    setModalOpen,
    fetchBuilderData,
    handleAddModule,
    handleEditModule,
    handleModalSubmit,
    handleDeleteModule,
    handleModuleMove,
  } = useCourseBuilder(courseId);

  if (loading) {
    return (
      <div className="flex h-[60vh] w-full items-center justify-center bg-surface2">
        <Spin size="large" tip="Loading Course Builder..." />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-[60vh] w-full flex-col items-center justify-center bg-surface2 text-center p-4">
        <h3 className="text-lg font-semibold text-danger">Error Loading Builder</h3>
        <p className="mt-2 text-text3 max-w-md">{error}</p>
        <Button type="primary" onClick={fetchBuilderData} className="mt-4 rounded-md">
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full max-w-5xl mx-auto">
      {
        // Page Header
      }
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Button
            type="text"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate(TEACHER_ROUTES.COURSES)}
            className={
              'text-text2 hover:text-primary rounded-sm h-10 w-10 ' +
              'flex items-center justify-center bg-surface border border-border'
            }
          />
          <div>
            <h1 className="text-2xl font-bold text-text1">Course Builder</h1>
            <p className="text-sm text-text3 font-medium">
              Structure modules and lessons for:{' '}
              <span className="text-primary font-semibold">{course?.title}</span>
            </p>
          </div>
        </div>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          className="rounded-md self-start sm:self-auto h-10 px-4"
          onClick={handleAddModule}
        >
          Add Module
        </Button>
      </div>

      <CourseNavigationTabs courseId={courseId} activeTab="builder" />

      {
        // Modules List Container
      }
      <div className="flex flex-col gap-4">
        {modules.length === 0 ? (
          <div
            className={
              'flex flex-col items-center justify-center py-16 ' +
              'text-center bg-surface border border-border rounded-lg'
            }
          >
            <BookOutlined className="text-5xl text-text3 mb-3" />
            <h3 className="text-lg font-semibold text-text1">No modules structured</h3>
            <p className="text-sm text-text3 max-w-sm mt-1">
              Add your first learning section or unit to start writing curriculum for this course.
            </p>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              onClick={handleAddModule}
              className="mt-4 rounded-md h-10"
            >
              Create First Module
            </Button>
          </div>
        ) : (
          modules.map((moduleObj, idx) => (
            <ModuleItem
              key={moduleObj._id}
              moduleObj={moduleObj}
              index={idx}
              total={modules.length}
              courseId={courseId}
              onEditModule={() => handleEditModule(moduleObj)}
              onDeleteModule={() => handleDeleteModule(moduleObj._id)}
              onMoveUp={() => handleModuleMove(idx, idx - 1)}
              onMoveDown={() => handleModuleMove(idx, idx + 1)}
            />
          ))
        )}
      </div>

      <AddModuleModal
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        onSubmit={handleModalSubmit}
        moduleObj={editingModule}
        loading={submitting}
      />
    </div>
  );
}

export default CourseBuilderPage;
