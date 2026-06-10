import {useEffect, useState} from 'react';
import {useNavigate, useParams} from 'react-router-dom';
import {
  Button, Card, Descriptions, Tabs, Table, Collapse, List,
  Tag, Typography, Spin, Modal, Space, message, Form, Input,
  InputNumber, Select,
} from 'antd';
import {
  ArrowLeftOutlined,
  BookOutlined,
  SolutionOutlined,
  BulbOutlined,
  QuestionCircleOutlined,
  InfoCircleOutlined,
} from '@ant-design/icons';

import api from '../../services/api';
import {API_PATHS} from '../../constants/api';
import PageHeader from '../shared/components/PageHeader';
import StatusBadge from '../shared/components/StatusBadge';
import {TENANT_ADMIN_ROUTES} from '../../constants/routes';

const {Panel} = Collapse;
const {Option} = Select;

function CourseDetailPage() {
  const {courseId} = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [loading, setLoading] = useState(true);

  // Pricing & Access States
  const [accessModalVisible, setAccessModalVisible] = useState(false);
  const [accessForm] = Form.useForm();
  const [accessType, setAccessType] = useState('free_all');
  const [tenants, setTenants] = useState([]);
  const [updatingAccess, setUpdatingAccess] = useState(false);

  // Sub-resource states
  const [modules, setModules] = useState([]);
  const [modulesLoading, setModulesLoading] = useState(false);
  const [lessonsData, setLessonsData] = useState({}); // { [moduleId]: lessons[] }
  const [lessonsLoading, setLessonsLoading] = useState({}); // { [moduleId]: boolean }

  const [students, setStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(false);

  const [quizzes, setQuizzes] = useState([]);
  const [quizzesLoading, setQuizzesLoading] = useState(false);

  const [announcements, setAnnouncements] = useState([]);
  const [announcementsLoading, setAnnouncementsLoading] = useState(false);

  // Lesson preview state
  const [previewLesson, setPreviewLesson] = useState(null);

  // Quiz questions preview state
  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [quizQuestionsLoading, setQuizQuestionsLoading] = useState(false);

  // Fetch course general details
  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const url = API_PATHS.COURSES.DETAIL.replace(':courseId', courseId);
        const res = await api.get(url);
        const data = res.data ?? res;
        setCourse(data?.data ?? data);
      } catch {
        message.error('Failed to load course details.');
      } finally {
        setLoading(false);
      }
    };
    fetchCourse();
  }, [courseId]);

  useEffect(() => {
    if (accessModalVisible) {
      const fetchTenants = async () => {
        try {
          const res = await api.get(API_PATHS.PUBLIC_TENANTS);
          setTenants(res.data?.data ?? res.data ?? res ?? []);
        } catch (err) {
          console.error('Failed to load tenants', err);
        }
      };
      fetchTenants();
    }
  }, [accessModalVisible]);

  const handleOpenAccessModal = () => {
    setAccessType(course.accessType || 'free_all');
    accessForm.setFieldsValue({
      accessType: course.accessType || 'free_all',
      price: course.price || 0,
      allowedTenants: course.allowedTenants?.map((t) => t._id || t) || [],
      freeAccessEmails: course.freeAccessEmails?.join(', ') || '',
    });
    setAccessModalVisible(true);
  };

  const handleAccessSubmit = async (values) => {
    setUpdatingAccess(true);
    try {
      const url = API_PATHS.COURSES.DETAIL.replace(':courseId', courseId);
      const emails = values.freeAccessEmails ?
        values.freeAccessEmails.split(',').map((e) => e.trim()).filter(Boolean) :
        [];
      const payload = {
        price: values.accessType === 'free_all' ? 0 : Number(values.price || 0),
        accessType: values.accessType,
        allowedTenants: values.accessType === 'paid_tenants' ? values.allowedTenants : [],
        freeAccessEmails: emails,
      };
      const res = await api.patch(url, payload);
      const data = res.data ?? res;
      setCourse(data?.data ?? data);
      message.success('Access settings updated successfully.');
      setAccessModalVisible(false);
    } catch (err) {
      message.error(err.response?.data?.message ?? 'Failed to update access settings.');
    } finally {
      setUpdatingAccess(false);
    }
  };

  if (loading) {
    return (
      <div className='flex h-[50vh] items-center justify-center'>
        <Spin size='large' />
      </div>
    );
  }

  // Fetch modules list
  const fetchModules = async () => {
    setModulesLoading(true);
    try {
      const url = API_PATHS.MODULES.LIST.replace(':courseId', courseId);
      const res = await api.get(url);
      const data = res.data ?? res;
      setModules(data?.data ?? data ?? []);
    } catch {
      message.error('Failed to load modules.');
    } finally {
      setModulesLoading(false);
    }
  };

  // Fetch lessons for a specific module
  const fetchLessons = async (moduleId) => {
    if (lessonsData[moduleId]) return; // already loaded
    setLessonsLoading((prev) => ({...prev, [moduleId]: true}));
    try {
      const url = API_PATHS.LESSONS.LIST
          .replace(':courseId', courseId)
          .replace(':moduleId', moduleId);
      const res = await api.get(url);
      const data = res.data ?? res;
      setLessonsData((prev) => ({...prev, [moduleId]: data?.data ?? data ?? []}));
    } catch {
      message.error('Failed to load lessons for this module.');
    } finally {
      setLessonsLoading((prev) => ({...prev, [moduleId]: false}));
    }
  };

  // Fetch students
  const fetchStudents = async () => {
    setStudentsLoading(true);
    try {
      const url = `${API_PATHS.COURSES.LIST}/${courseId}/students`;
      const res = await api.get(url);
      const data = res.data ?? res;
      setStudents(data?.data?.enrolments ?? data?.enrolments ?? []);
    } catch {
      message.error('Failed to load course students.');
    } finally {
      setStudentsLoading(false);
    }
  };

  // Fetch quizzes
  const fetchQuizzes = async () => {
    setQuizzesLoading(true);
    try {
      const url = API_PATHS.QUIZZES.COURSE_LIST.replace(':courseId', courseId);
      const res = await api.get(url);
      const data = res.data ?? res;
      setQuizzes(data?.data ?? data ?? []);
    } catch {
      message.error('Failed to load quizzes.');
    } finally {
      setQuizzesLoading(false);
    }
  };

  // Fetch announcements
  const fetchAnnouncements = async () => {
    setAnnouncementsLoading(true);
    try {
      const url = API_PATHS.ANNOUNCEMENTS.COURSE_LIST.replace(':courseId', courseId);
      const res = await api.get(url);
      const data = res.data ?? res;
      setAnnouncements(data?.data ?? data ?? []);
    } catch {
      message.error('Failed to load announcements.');
    } finally {
      setAnnouncementsLoading(false);
    }
  };

  // Fetch questions for a specific quiz
  const fetchQuizQuestions = async (quiz) => {
    setSelectedQuiz(quiz);
    setQuizQuestionsLoading(true);
    try {
      const url = API_PATHS.QUIZZES.DETAIL.replace(':quizId', quiz._id);
      const res = await api.get(url);
      const data = res.data ?? res;
      setQuizQuestions(data?.data?.questions ?? data?.questions ?? []);
    } catch {
      message.error('Failed to load quiz questions.');
    } finally {
      setQuizQuestionsLoading(false);
    }
  };

  // Handle tab change to lazy-load resource data
  const handleTabChange = (key) => {
    if (key === 'syllabus') fetchModules();
    if (key === 'students') fetchStudents();
    if (key === 'quizzes') fetchQuizzes();
    if (key === 'announcements') fetchAnnouncements();
  };

  // Columns for students table
  const studentColumns = [
    {
      title: 'Name',
      dataIndex: ['studentId', 'name'],
      key: 'name',
      render: (_, r) => <span className='font-medium text-text1'>{r.studentId?.name ?? '—'}</span>,
    },
    {
      title: 'Email',
      dataIndex: ['studentId', 'email'],
      key: 'email',
      render: (_, r) => <span className='text-text2'>{r.studentId?.email ?? '—'}</span>,
    },
    {
      title: 'Enrolled At',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (d) => <span className='text-text3'>{new Date(d).toLocaleDateString()}</span>,
    },
    {
      title: 'Progress',
      dataIndex: 'progress',
      key: 'progress',
      render: (p) => <span className='font-medium text-primary'>{p ?? 0}%</span>,
    },
  ];

  // Columns for quizzes table
  const quizColumns = [
    {
      title: 'Title',
      dataIndex: 'title',
      key: 'title',
      render: (text) => <span className='font-medium text-text1'>{text}</span>,
    },
    {
      title: 'Passing Score',
      dataIndex: 'passMark',
      key: 'passMark',
      render: (m) => <span className='text-text2'>{m}%</span>,
    },
    {
      title: 'Time Limit',
      dataIndex: 'timeLimit',
      key: 'timeLimit',
      render: (t) => <span className='text-text3'>{t > 0 ? `${t} mins` : 'No limit'}</span>,
    },
    {
      title: 'Status',
      dataIndex: 'isPublished',
      key: 'status',
      render: (pub) => <StatusBadge status={pub ? 'published' : 'draft'} />,
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => (
        <Button type='link' size='small' onClick={() => fetchQuizQuestions(record)}>
          View Questions
        </Button>
      ),
    },
  ];

  const tabItems = [
    {
      key: 'general',
      label: (
        <span>
          <InfoCircleOutlined /> General Info
        </span>
      ),
      children: (
        <Card
          className='border-border bg-surface shadow-sm'
          title={<span className='text-xs font-bold uppercase tracking-wider text-text3'>General Details</span>}
          extra={
            <Button type='primary' size='small' onClick={handleOpenAccessModal}>
              Manage Access & Pricing
            </Button>
          }
        >
          {course && (
            <Descriptions column={{xs: 1, sm: 2}} size='small' colon={false}>
              <Descriptions.Item label='Title'>
                <span className='font-medium text-text1'>{course.title}</span>
              </Descriptions.Item>
              <Descriptions.Item label='Organisation'>
                <span className='font-medium text-text1'>
                  {course.tenantId?.name ?? course.tenantName ?? '—'}
                </span>
              </Descriptions.Item>
              <Descriptions.Item label='Status'>
                <StatusBadge status={course.status} />
              </Descriptions.Item>
              <Descriptions.Item label='Teacher'>
                <span className='text-text2'>{course.teacherId?.name ?? course.teacherName ?? '—'}</span>
              </Descriptions.Item>
              <Descriptions.Item label='Educators'>
                <span className='text-text2'>
                  {course.educatorNames && course.educatorNames.length > 0 ?
                    course.educatorNames.join(', ') :
                    (course.educators?.map((e) => e.name).join(', ') || '—')}
                </span>
              </Descriptions.Item>
              <Descriptions.Item label='Modules'>
                <span className='text-text3'>{course.moduleCount ?? 0}</span>
              </Descriptions.Item>
              <Descriptions.Item label='Access Type'>
                <span className='font-medium text-text1'>
                  {course.accessType === 'free_all' ? 'Free for All Users' :
                   course.accessType === 'paid_all' ? 'Paid for All Users' :
                   course.accessType === 'paid_tenants' ? 'Paid for Users of Selected Tenant(s)' :
                   'Free for All Users'}
                </span>
              </Descriptions.Item>
              {course.accessType !== 'free_all' && (
                <Descriptions.Item label='Price'>
                  <span className='font-medium text-primary'>₹{course.price || 0}</span>
                </Descriptions.Item>
              )}
              {course.accessType === 'paid_tenants' && (
                <Descriptions.Item label='Allowed Organizations' span={2}>
                  <div className='flex flex-wrap gap-1'>
                    {course.allowedTenants && course.allowedTenants.length > 0 ? (
                      course.allowedTenants.map((t) => (
                        <Tag key={t._id} color='blue' className='m-0'>
                          {t.name}
                        </Tag>
                      ))
                    ) : (
                      <span className='text-xs text-text3'>None selected</span>
                    )}
                  </div>
                </Descriptions.Item>
              )}
              {course.accessType !== 'free_all' && (
                <Descriptions.Item label='Free Access Emails' span={2}>
                  <div className='flex flex-wrap gap-1 max-w-full'>
                    {course.freeAccessEmails && course.freeAccessEmails.length > 0 ? (
                      course.freeAccessEmails.map((email, idx) => (
                        <Tag key={idx} color='purple' className='m-0'>
                          {email}
                        </Tag>
                      ))
                    ) : (
                      <span className='text-xs text-text3'>None configured</span>
                    )}
                  </div>
                </Descriptions.Item>
              )}
              <Descriptions.Item label='Description' span={2}>
                <span className='text-text3'>{course.description ?? '—'}</span>
              </Descriptions.Item>
              <Descriptions.Item label='Created'>
                <span className='text-text3'>
                  {new Date(course.createdAt).toLocaleDateString()}
                </span>
              </Descriptions.Item>
            </Descriptions>
          )}
        </Card>
      ),
    },
    {
      key: 'syllabus',
      label: (
        <span>
          <BookOutlined /> Syllabus
        </span>
      ),
      children: (
        <Card className='border-border bg-surface shadow-sm' loading={modulesLoading}>
          {modules.length === 0 ? (
            <Typography.Text className='text-text3 block text-center py-4'>
              No modules defined for this course.
            </Typography.Text>
          ) : (
            <Collapse accordion onChange={(activeKeys) => {
              if (activeKeys.length > 0) {
                const activeKey = Array.isArray(activeKeys) ? activeKeys[0] : activeKeys;
                if (activeKey) fetchLessons(activeKey);
              }
            }}>
              {modules.map((m) => (
                <Panel header={<span className='font-semibold text-text1'>{m.title}</span>} key={m._id}>
                  {lessonsLoading[m._id] ? (
                    <div className='flex justify-center py-4'><Spin size='small' /></div>
                  ) : (
                    <List
                      dataSource={lessonsData[m._id] ?? []}
                      renderItem={(lesson) => (
                        <List.Item
                          className='border-b last:border-0 py-2 border-border flex justify-between items-center'
                          actions={[
                            <Button
                              key='preview'
                              type='link'
                              size='small'
                              onClick={() => setPreviewLesson(lesson)}
                            >
                              Preview
                            </Button>,
                          ]}
                        >
                          <div>
                            <span className='font-medium text-text2'>{lesson.title}</span>
                            <Tag className='ml-2 font-mono uppercase text-xs'>{lesson.type}</Tag>
                          </div>
                          {lesson.type === 'video' && lesson.videoDuration && (
                            <span className='text-xs text-text3 mr-2'>
                              {Math.round(lesson.videoDuration / 60)} mins
                            </span>
                          )}
                        </List.Item>
                      )}
                      locale={{emptyText: 'No lessons inside this module yet.'}}
                    />
                  )}
                </Panel>
              ))}
            </Collapse>
          )}
        </Card>
      ),
    },
    {
      key: 'students',
      label: (
        <span>
          <SolutionOutlined /> Enrolments
        </span>
      ),
      children: (
        <Card className='border-border bg-surface shadow-sm'>
          <Table
            columns={studentColumns}
            dataSource={students}
            loading={studentsLoading}
            rowKey='_id'
            pagination={{pageSize: 10}}
          />
        </Card>
      ),
    },
    {
      key: 'quizzes',
      label: (
        <span>
          <QuestionCircleOutlined /> Quizzes
        </span>
      ),
      children: (
        <Card className='border-border bg-surface shadow-sm'>
          <Table
            columns={quizColumns}
            dataSource={quizzes}
            loading={quizzesLoading}
            rowKey='_id'
            pagination={{pageSize: 10}}
          />
        </Card>
      ),
    },
    {
      key: 'announcements',
      label: (
        <span>
          <BulbOutlined /> Announcements
        </span>
      ),
      children: (
        <Card className='border-border bg-surface shadow-sm' loading={announcementsLoading}>
          <List
            dataSource={announcements}
            renderItem={(a) => (
              <List.Item className='flex flex-col items-start gap-1 py-4 border-b last:border-0 border-border'>
                <div className='flex justify-between items-center w-full'>
                  <span className='font-semibold text-text1'>{a.title}</span>
                  <span className='text-xs text-text3'>{new Date(a.createdAt).toLocaleDateString()}</span>
                </div>
                <Typography.Text className='text-text2 mt-1'>{a.body}</Typography.Text>
                <Typography.Text className='text-xs text-text3 mt-1'>
                  Posted by: <span className='font-medium'>{a.authorId?.name}</span> ({a.authorId?.role})
                </Typography.Text>
              </List.Item>
            )}
            locale={{emptyText: 'No announcements posted for this course.'}}
          />
        </Card>
      ),
    },
  ];

  return (
    <div className='flex flex-col gap-6'>
      <PageHeader
        title={course?.title ?? 'Course Detail'}
        subtitle='Detailed audit view of modules, students, quizzes, and announcements for this course.'
        action={
          <Button
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate(TENANT_ADMIN_ROUTES.COURSES)}
          >
            Back to Courses
          </Button>
        }
      />

      <Tabs
        defaultActiveKey='general'
        items={tabItems}
        onChange={handleTabChange}
        className='font-medium'
      />

      <Modal
        title={previewLesson?.title ?? 'Lesson Preview'}
        open={!!previewLesson}
        onCancel={() => setPreviewLesson(null)}
        footer={null}
        width={720}
        destroyOnClose
      >
        <div className='flex flex-col gap-4 mt-4'>
          {
            // Video Player
          }
          {(previewLesson?.type === 'video' || previewLesson?.type === 'mixed') && previewLesson?.videoUrl && (
            <div className='w-full bg-black rounded-md overflow-hidden aspect-video shadow-md'>
              <video
                src={previewLesson.videoUrl}
                controls
                controlsList='nodownload'
                className='w-full h-full object-contain'
              />
            </div>
          )}

          {
            // Text Content
          }
          {(previewLesson?.type === 'text' || previewLesson?.type === 'mixed') && previewLesson?.textContent && (
            <Card className='border-border bg-surface shadow-sm'>
              <div
                className='text-text2 overflow-auto max-h-[300px]'
                style={{whiteSpace: 'pre-wrap'}}
                dangerouslySetInnerHTML={{__html: previewLesson.textContent}}
              />
            </Card>
          )}

          {
            // Resources
          }
          {previewLesson?.resources && previewLesson.resources.length > 0 && (
            <div className='mt-2'>
              <span className='font-semibold text-text1 block mb-2'>Lesson Resources:</span>
              <List
                size='small'
                bordered
                dataSource={previewLesson.resources}
                renderItem={(item) => (
                  <List.Item>
                    <Typography.Link href={item.url} target='_blank' rel='noopener noreferrer'>
                      {item.label || 'Resource Attachment'}
                    </Typography.Link>
                  </List.Item>
                )}
              />
            </div>
          )}
        </div>
      </Modal>
      <Modal
        title={selectedQuiz ? `Questions: ${selectedQuiz.title}` : 'Quiz Questions'}
        open={!!selectedQuiz}
        onCancel={() => {
          setSelectedQuiz(null);
          setQuizQuestions([]);
        }}
        footer={null}
        width={720}
        destroyOnClose
      >
        <div className='flex flex-col gap-4 mt-4 max-h-[60vh] overflow-y-auto pr-2'>
          {quizQuestionsLoading ? (
            <div className='flex justify-center py-8'><Spin size='large' /></div>
          ) : quizQuestions.length === 0 ? (
            <Typography.Text className='text-text3 text-center py-4 block'>
              No questions added to this quiz yet.
            </Typography.Text>
          ) : (
            <List
              dataSource={quizQuestions}
              renderItem={(q, index) => (
                <Card key={q._id} className='border-border bg-surface shadow-sm mb-3' size='small'>
                  <div className='flex justify-between items-start mb-2'>
                    <span className='font-semibold text-text1'>
                      Q{index + 1}. {q.text}
                    </span>
                    <Space>
                      <Tag color='blue' className='m-0 uppercase font-mono text-xs'>{q.type}</Tag>
                      <Tag color='gold' className='m-0 text-xs'>{q.marks} {q.marks === 1 ? 'Mark' : 'Marks'}</Tag>
                    </Space>
                  </div>

                  {
                    // MCQ options
                  }
                  {q.type === 'mcq' && q.options && (
                    <div className='flex flex-col gap-2 pl-4 mb-2'>
                      {q.options.map((opt) => {
                        const isCorrect = opt.label === q.correctOption;
                        return (
                          <div
                            key={opt._id}
                            className={`p-2 rounded border text-sm ${
                              isCorrect ?
                                'bg-green-500/10 border-green-500/30 text-green-600 font-medium' :
                                'border-border text-text2'
                            }`}
                          >
                            <span className='font-bold mr-2'>{opt.label}.</span>
                            {opt.text}
                            {isCorrect && <span className='ml-2 text-xs text-green-500'>(Correct Answer)</span>}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {
                    // True / False answer
                  }
                  {q.type === 'true_false' && (
                    <div className='pl-4 mb-2'>
                      <span className='text-text2 text-sm'>
                        Correct Answer:{' '}
                        <Tag color={q.correctBool ? 'green' : 'red'}>
                          {q.correctBool ? 'True' : 'False'}
                        </Tag>
                      </span>
                    </div>
                  )}

                  {
                    // Explanation
                  }
                  {q.explanation && (
                    <div className='mt-2 p-2 bg-text3/5 rounded text-xs text-text3 border-l-2 border-primary'>
                      <strong>Explanation:</strong> {q.explanation}
                    </div>
                  )}
                </Card>
              )}
            />
          )}
        </div>
      </Modal>

      <Modal
        title='Manage Access & Pricing'
        open={accessModalVisible}
        onCancel={() => setAccessModalVisible(false)}
        onOk={() => accessForm.submit()}
        confirmLoading={updatingAccess}
        destroyOnClose
      >
        <Form scrollToFirstError
          form={accessForm}
          layout='vertical'
          onFinish={handleAccessSubmit}
          onValuesChange={(changed) => {
            if (changed.accessType) setAccessType(changed.accessType);
          }}
        >
          <Form.Item
            name='accessType'
            label='Access Type'
            rules={[{required: true, message: 'Please select access type'}]}
          >
            <Select>
              <Option value='free_all'>Free for All Users</Option>
              <Option value='paid_all'>Paid for All Users</Option>
              <Option value='paid_tenants'>Paid for Users of Selected Tenant(s)</Option>
            </Select>
          </Form.Item>

          {accessType !== 'free_all' && (
            <Form.Item
              name='price'
              label='Course Price (INR)'
              rules={[{required: true, message: 'Please specify course price'}]}
            >
              <InputNumber min={0} className='w-full' />
            </Form.Item>
          )}

          {accessType === 'paid_tenants' && (
            <Form.Item
              name='allowedTenants'
              label='Allowed Tenant(s)'
              rules={[{required: true, message: 'Please select at least one organization'}]}
            >
              <Select mode='multiple' placeholder='Select organizations'>
                {tenants.map((t) => (
                  <Option key={t._id} value={t._id}>
                    {t.name}
                  </Option>
                ))}
              </Select>
            </Form.Item>
          )}

          <Form.Item
            name='freeAccessEmails'
            label='Free Access Emails (Optional)'
            help='Comma-separated emails for users who can bypass payment (e.g. user1@test.com, user2@test.com)'
          >
            <Input.TextArea placeholder='Enter emails separated by commas' />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}

export default CourseDetailPage;
