import React, {useEffect, useState} from 'react';
import {Form, Input, Select, Switch, Button, Card, Alert, message} from 'antd';
import {useNavigate} from 'react-router-dom';
import {
  ArrowLeftOutlined,
  BookOutlined,
  SaveOutlined,
} from '@ant-design/icons';
import {createCourse, getCategories, getEducators} from '../../services/courseService';
import {TEACHER_ROUTES} from '../../constants/routes';
import {fieldRules} from './components/courses/CourseFormRules';

function CourseNewPage() {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [categories, setCategories] = useState([]);
  const [educators, setEducators] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [loadingEducators, setLoadingEducators] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    const loadCategories = async () => {
      try {
        const response = await getCategories();
        if (active) {
          setCategories(response?.data ?? response ?? []);
        }
      } catch (err) {
        console.error('Failed to load categories', err);
        message.error('Failed to load categories list.');
      } finally {
        if (active) setLoadingCategories(false);
      }
    };
    const loadEducators = async () => {
      try {
        const response = await getEducators();
        if (active) {
          setEducators(response?.data ?? response ?? []);
        }
      } catch (err) {
        console.error('Failed to load educators', err);
        message.error('Failed to load educators list.');
      } finally {
        if (active) setLoadingEducators(false);
      }
    };
    loadCategories();
    loadEducators();
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (values) => {
    setSubmitting(true);
    setError('');
    const formattedValues = {
      ...values,
      tags: values.tags || [],
      isSequential: !!values.isSequential,
      educators: values.educators || [],
      price: 0,
    };
    try {
      await createCourse(formattedValues);
      message.success('Course created successfully in draft mode.');
      navigate(TEACHER_ROUTES.COURSES);
    } catch (err) {
      console.error(err);
      setError(err?.message ?? 'Failed to create course. Please verify your inputs.');
    } finally {
      setSubmitting(false);
    }
  };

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
          <h1 className="text-2xl font-bold text-text1">Create New Course</h1>
          <p className="text-sm text-text3">
            Set up your course outline and basic details.
          </p>
        </div>
      </div>
      {error && (
        <Alert
          type="error"
          message={error}
          showIcon
          className="rounded-md border"
        />
      )}

      {
        // Course Form Card
      }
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
          form={form}
          layout="vertical"
          requiredMark={false}
          onFinish={handleSubmit}
          size="large"
          initialValues={{
            difficulty: 'beginner',
            isSequential: false,
            tags: [],
          }}
        >
          <Form.Item label="Course Title" name="title" rules={fieldRules.title}>
            <Input placeholder="e.g. Introduction to Modern Javascript" className="rounded-md" />
          </Form.Item>

          <Form.Item label="Course Description" name="description" rules={fieldRules.description}>
            <Input.TextArea
              placeholder="Provide a comprehensive summary of what this course will cover and who it is for..."
              rows={5}
              className="rounded-md"
            />
          </Form.Item>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Form.Item label="Category" name="categoryId">
              <Select
                placeholder="Select category"
                className="rounded-md select-category-height"
                loading={loadingCategories}
                options={categories.map((c) => ({
                  value: c._id,
                  label: c.name,
                }))}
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
          </div>

          <Form.Item label="Thumbnail URL" name="thumbnailUrl" rules={fieldRules.thumbnailUrl}>
            <Input placeholder="https://example.com/images/course-cover.jpg" className="rounded-md" />
          </Form.Item>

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

          <Form.Item
            label={
              <div>
                <span className="text-text1">Sequential Progress Enforcement</span>
                <p className="text-xs text-text3 font-normal mt-0.5 leading-normal">
                  If enabled, students must complete each lesson in order before unlocking subsequent lessons.
                </p>
              </div>
            }
            name="isSequential"
            valuePropName="checked"
            className="border border-border p-4 rounded-lg bg-surface2"
          >
            <Switch strokeColor="#0cdeed" />
          </Form.Item>

          <div className="flex items-center justify-end gap-3 mt-6 pt-6 border-t border-border">
            <Button
              className="rounded-md h-11 px-6 text-text2 hover:text-text1"
              onClick={() => navigate(TEACHER_ROUTES.COURSES)}
            >
              Cancel
            </Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={submitting}
              icon={<SaveOutlined />}
              className="rounded-md h-11 px-6 font-semibold"
            >
              Save Course Draft
            </Button>
          </div>
        </Form>
      </Card>
    </div>
  );
}

export default CourseNewPage;
