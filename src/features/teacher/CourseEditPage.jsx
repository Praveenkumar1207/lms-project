import React, {useEffect, useState} from 'react';
import {Form, Input, Select, Switch, Button, Card, Alert, message, Spin} from 'antd';
import {useNavigate, useParams} from 'react-router-dom';
import {ArrowLeftOutlined, BookOutlined, SaveOutlined, UploadOutlined} from '@ant-design/icons';
import {getCourse, updateCourse, getCategories, getEducators} from '../../services/courseService';
import {TEACHER_ROUTES} from '../../constants/routes';
import {fieldRules} from './components/courses/CourseFormRules';

function CourseEditPage() {
  const {courseId} = useParams();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [categories, setCategories] = useState([]);
  const [educators, setEducators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingEducators, setLoadingEducators] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [existingThumbnailUrl, setExistingThumbnailUrl] = useState('');

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setThumbnailFile(e.target.files[0]);
    }
  };

  useEffect(() => {
    let active = true;
    const loadData = async () => {
      await Promise.resolve();
      try {
        const [courseRes, catsRes, edusRes] = await Promise.all([
          getCourse(courseId),
          getCategories(),
          getEducators(),
        ]);
        if (active) {
          const courseData = courseRes?.data ?? courseRes;
          setCategories(catsRes?.data ?? catsRes ?? []);
          setEducators(edusRes?.data ?? edusRes ?? []);
          setLoadingEducators(false);

          const coEducatorIds = (courseData.educators || []).map((edu) => edu._id || edu);

          setExistingThumbnailUrl(courseData.thumbnailUrl || '');

          form.setFieldsValue({
            title: courseData.title,
            description: courseData.description,
            categoryId: courseData.categoryId?._id || courseData.categoryId || null,
            difficulty: courseData.difficulty,
            tags: courseData.tags || [],
            status: courseData.status,
            educators: coEducatorIds,
          });
          setLoading(false);
        }
      } catch (err) {
        console.error(err);
        if (active) {
          setError('Failed to load course details.');
          setLoading(false);
        }
      }
    };
    loadData();
    return () => {
      active = false;
    };
  }, [courseId, form]);

  const handleSubmit = async (values) => {
    setSubmitting(true);
    setError('');
    const formData = new FormData();
    formData.append('title', values.title);
    formData.append('description', values.description);
    if (values.categoryId) {
      formData.append('categoryId', values.categoryId);
    } else {
      formData.append('categoryId', '');
    }
    formData.append('difficulty', values.difficulty || 'beginner');
    formData.append('status', values.status || 'draft');
    formData.append('tags', JSON.stringify(values.tags || []));
    formData.append('educators', JSON.stringify(values.educators || []));

    if (thumbnailFile) {
      formData.append('thumbnail', thumbnailFile);
    } else if (existingThumbnailUrl) {
      formData.append('thumbnailUrl', existingThumbnailUrl);
    }

    try {
      await updateCourse(courseId, formData);
      message.success('Course updated successfully.');
      navigate(TEACHER_ROUTES.COURSES);
    } catch (err) {
      setError(err?.message ?? 'Failed to update course.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[50vh] w-full items-center justify-center bg-surface2">
        <Spin size="large" tip="Loading course details..." />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 w-full max-w-4xl mx-auto">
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
          <h1 className="text-2xl font-bold text-text1">Edit Course Details</h1>
          <p className="text-sm text-text3">Update course outline specifications and details.</p>
        </div>
      </div>
      {error && <Alert type="error" message={error} showIcon className="rounded-md border" />}

      <Card
        className="border-border bg-surface rounded-lg"
        title={
          <span className="flex items-center gap-2 text-text1 font-semibold">
            <BookOutlined className="text-primary" />
            Course Specifications
          </span>
        }
      >
        <Form
          scrollToFirstError
          form={form}
          layout="vertical"
          requiredMark={false}
          onFinish={handleSubmit}
          size="large"
        >
          <Form.Item label="Course Title" name="title" rules={fieldRules.title}>
            <Input placeholder="e.g. Introduction to Modern Javascript" className="rounded-md" />
          </Form.Item>

          <Form.Item label="Course Description" name="description" rules={fieldRules.description}>
            <Input.TextArea placeholder="Provide a comprehensive summary..." rows={5} className="rounded-md" />
          </Form.Item>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Form.Item label="Category" name="categoryId">
              <Select
                placeholder="Select category"
                className="rounded-md select-category-height"
                options={categories.map((c) => ({value: c._id, label: c.name}))}
                allowClear
              />
            </Form.Item>

            <Form.Item label="Difficulty Level" name="difficulty" rules={fieldRules.difficulty}>
              <Select
                placeholder="Select difficulty"
                className="rounded-md select-category-height"
                options={[
                  {value: 'beginner', label: 'Beginner'},
                  {value: 'intermediate', label: 'Intermediate'},
                  {value: 'advanced', label: 'Advanced'},
                ]}
              />
            </Form.Item>

            <Form.Item
              label="Publication Status"
              name="status"
              rules={[{required: true, message: 'Status is required'}]}
            >
              <Select
                placeholder="Select status"
                className="rounded-md select-category-height"
                options={[
                  {value: 'draft', label: 'Draft'},
                  {value: 'published', label: 'Published'},
                  {value: 'archived', label: 'Archived'},
                ]}
              />
            </Form.Item>
          </div>

          <div className="rounded-lg border border-border bg-surface2/50 my-3 overflow-hidden">
            <div className="px-4 py-2.5 border-b border-border/50 bg-surface3/20">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-text3">
                Course Thumbnail Image
              </span>
            </div>
            <div className="p-4 flex flex-col gap-3">
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
                id="course-thumbnail-file-input"
              />
              <div className="flex items-center gap-3">
                <Button
                  icon={<UploadOutlined />}
                  onClick={() => document.getElementById('course-thumbnail-file-input').click()}
                  className="flex-shrink-0 bg-surface3 text-text1 border-border hover:border-primary"
                >
                  Choose Image
                </Button>
                <span className={
                  'text-[12px] truncate flex-1 ' +
                  (thumbnailFile ? 'text-primary font-medium' : 'text-text3')
                }>
                  {thumbnailFile ? thumbnailFile.name : 'No file chosen'}
                </span>
              </div>
              <p className="text-[10px] text-text3 m-0 leading-relaxed">
                PNG, JPG, JPEG, WEBP — Max 10 MB. Upload triggers on save.
              </p>
              {existingThumbnailUrl && !thumbnailFile && (
                <div className="mt-2 flex items-center gap-4 p-2 rounded-md bg-surface3/30 border border-border w-fit">
                  <span className="text-[11px] font-semibold text-text3">Current Thumbnail:</span>
                  <img
                    src={existingThumbnailUrl}
                    alt="Current Course Thumbnail"
                    className="h-16 w-28 object-cover rounded-md border border-border"
                  />
                </div>
              )}
            </div>
          </div>

          <Form.Item label="Tags (Press Enter to add)" name="tags">
            <Select
              mode="tags"
              placeholder="e.g. Javascript, Frontend, Web Dev"
              className="rounded-md"
              tokenSeparators={[',']}
            />
          </Form.Item>

          <Form.Item label="Co-Educators (from your organization)" name="educators">
            <Select
              mode="multiple"
              placeholder="Select co-educators to collaborate on this course"
              className="rounded-md select-category-height"
              loading={loadingEducators}
              options={educators.map((edu) => ({
                value: edu._id,
                label: `${edu.name} (${edu.role === 'tenantadmin' ? 'Admin' : 'Teacher'}) - ${edu.email}`,
              }))}
              allowClear
            />
          </Form.Item>

          <div className="flex items-center justify-end gap-3 mt-6 pt-6 border-t border-border">
            <Button
              className="rounded-md h-11 px-6 text-text2 hover:text-text1"
              onClick={() => navigate(TEACHER_ROUTES.COURSES)}
            >Cancel</Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={submitting}
              icon={<SaveOutlined />}
              className="rounded-md h-11 px-6 font-semibold"
            >Save Course Changes</Button>
          </div>
        </Form>
      </Card>
    </div>
  );
}

export default CourseEditPage;
