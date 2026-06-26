/* eslint-disable max-len, react-hooks/set-state-in-effect */
import React, {useEffect, useState, useCallback} from 'react';
import {useSelector} from 'react-redux';
import {useNavigate} from 'react-router-dom';
import {Col, Row, Input, Tabs, Spin, Empty, Button, Tag, Rate, message, Select} from 'antd';
import {
  SearchOutlined,
  GlobalOutlined,
  ArrowRightOutlined,
  CompassOutlined,
  HeartOutlined,
  ShoppingCartOutlined,
  BellOutlined,
  CloseOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';
import {getCourses, getCategories} from '../../services/courseService';
import {getMyEnrolments} from '../../services/enrolmentService';
import {contactSupport} from '../../services/supportService';

const CATEGORIES = [
  'Development',
  'Business',
  'Finance & Accounting',
  'IT & Software',
  'Office Productivity',
  'Personal Development',
  'Design',
  'Marketing',
  'Health & Fitness',
  'Music',
];

const TOPICS = [
  'FastAPI',
  'API',
  'Back End Web Development',
  'REST API',
  'Django',
  'Generative AI (GenAI)',
  'Artificial Intelligence (AI)',
  'ChatGPT',
  'AI Agents & Agentic AI',
  'AI Content Generation',
];

function StudentHomePage() {
  const navigate = useNavigate();
  const {user} = useSelector((state) => state.auth);

  const [courses, setCourses] = useState([]);
  const [coursesLoading, setCoursesLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [enrolments, setEnrolments] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedLevel, setSelectedLevel] = useState('');
  const [modalConfig, setModalConfig] = useState(null);

  // Fetch initial helper data (categories & student enrolments)
  useEffect(() => {
    const fetchHelpers = async () => {
      try {
        const [catRes, enrolRes] = await Promise.all([
          getCategories(),
          getMyEnrolments(),
        ]);
        setCategories(catRes.data ?? catRes ?? []);
        setEnrolments(enrolRes.data ?? enrolRes ?? []);
      } catch {
        // Silent error
      }
    };
    fetchHelpers();
  }, []);

  // Fetch published courses
  const fetchCourses = useCallback(async () => {
    setCoursesLoading(true);
    try {
      const params = {
        status: 'published',
        limit: 12,
      };
      if (selectedCategory) {
        // Find category matching local selection
        const matchedCat = categories.find((c) => c.name.toLowerCase() === selectedCategory.toLowerCase());
        if (matchedCat) {
          params.categoryId = matchedCat._id;
        } else {
          // If category was chosen but doesn't exist in DB, filter to empty
          params.categoryId = '000000000000000000000000';
        }
      }
      if (activeSearch) {
        params.search = activeSearch;
      }
      if (selectedLevel && selectedLevel !== 'all') {
        params.difficulty = selectedLevel;
      }
      const res = await getCourses(params);
      const data = res.data ?? res;
      setCourses(data.courses ?? data ?? []);
    } catch {
      message.error('Failed to load explore courses.');
    } finally {
      setCoursesLoading(false);
    }
  }, [selectedCategory, selectedLevel, categories, activeSearch]);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  // Live search with debounce
  useEffect(() => {
    const handler = setTimeout(() => {
      setActiveSearch(searchQuery.trim());
    }, 300);

    return () => {
      clearTimeout(handler);
    };
  }, [searchQuery]);

  const handleSearchSubmit = (value) => {
    setActiveSearch(value.trim());
  };

  const isFiltering = activeSearch || selectedCategory || selectedLevel;

  const handleTopicClick = (topic) => {
    setSearchQuery(topic);
    setActiveSearch(topic);
  };

  const isEnrolled = (courseId) => {
    return enrolments.some((e) => e.courseId?._id === courseId && e.status !== 'dropped');
  };

  // Helper rating generation (consistent per course using hex conversion)
  const getRating = (courseId) => {
    const seed = parseInt(courseId.slice(-4), 16) || 0;
    return (4.2 + (seed % 8) / 10).toFixed(1);
  };

  const getReviewCount = (courseId) => {
    const seed = parseInt(courseId.slice(-3), 16) || 0;
    return 800 + seed * 9;
  };

  const getOriginalPrice = (price) => {
    return Math.round((price || 499) * 5.5);
  };

  const getFilterCoursesByLevel = (level) => {
    if (level === 'all') return courses;
    return courses.filter((c) => c.difficulty === level);
  };

  // Modal content mapping
  const openModal = (type) => {
    const contentMap = {
      about_us: {
        title: 'About LMS Platform',
        content: (
          <div className="flex flex-col gap-3 text-text2 text-xs md:text-sm">
            <p>Welcome to our multi-tenant Learning Management Platform (LMS), the authoritative hub for organization-level upskilling and interactive digital learning.</p>
            <p>Built with modern technology stacks including MongoDB, Express, React, and Node.js, this platform leverages strict tenant-isolation protocols to host independent organizational namespaces safely on a single infrastructure.</p>
            <p>Key highlights include self-paced lesson streaming, course authoring, automated grading quizzes, and verifiably unique achievement certificates.</p>
          </div>
        ),
      },
      careers: {
        title: 'Careers at LMS',
        content: (
          <div className="flex flex-col gap-3 text-text2 text-xs md:text-sm">
            <p>We are always looking for passionate builders, designers, and educators to shape the future of learning technologies.</p>
            <div className="flex flex-col gap-2 mt-2">
              <div className="border border-white/5 bg-white/5 p-2.5 rounded text-left">
                <span className="font-bold text-primary block">Lead Full Stack Engineer</span>
                <span className="text-[10px] text-text3">Remote · React & Node.js</span>
              </div>
              <div className="border border-white/5 bg-white/5 p-2.5 rounded text-left">
                <span className="font-bold text-primary block">Educational Content Designer</span>
                <span className="text-[10px] text-text3">Hybrid (Mumbai) · Syllabus authoring</span>
              </div>
            </div>
            <p className="mt-2 text-xs text-text3 text-center">Interested? Forward your resume and CV to careers@lmsplatform.com.</p>
          </div>
        ),
      },
      contact_us: {
        title: 'Contact Support',
        content: <ContactForm />,
      },
      blog: {
        title: 'LMS Knowledge Blog',
        content: (
          <div className="flex flex-col gap-4 text-text2 text-xs md:text-sm max-h-[300px] overflow-y-auto pr-1">
            <div className="border-b border-white/5 pb-2.5">
              <span className="text-[10px] font-mono text-primary font-bold">LEARNING SCIENCE</span>
              <span className="font-bold text-text1 block mt-0.5">The Science of Active Recall and Spaced Retrieval</span>
              <p className="text-text3 text-xs mt-1">Staring at notes yields passive familiarity, not retention. Self-testing and recall strengthen retrieval pathways in long-term memory.</p>
            </div>
            <div className="border-b border-white/5 pb-2.5">
              <span className="text-[10px] font-mono text-primary font-bold">PRODUCTIVITY</span>
              <span className="font-bold text-text1 block mt-0.5">Why Micro-learning Wins the Study Race</span>
              <p className="text-text3 text-xs mt-1">Chunking information into 5-10 minute modules prevents cognitive overload and aligns with natural attention spans.</p>
            </div>
            <div>
              <span className="text-[10px] font-mono text-primary font-bold">CAREER GROWTH</span>
              <span className="font-bold text-text1 block mt-0.5">How Cryptographic Verification Validates Skills</span>
              <p className="text-text3 text-xs mt-1">Open-source public verification links give employers immediate trust in your accomplishments without middleman delays.</p>
            </div>
          </div>
        ),
      },
      investors: {
        title: 'Investor Relations',
        content: (
          <div className="flex flex-col gap-3 text-text2 text-xs md:text-sm">
            <p>LMS Platform is backed by global venture capital, building the infrastructure for next-generation workspace training systems.</p>
            <div className="grid grid-cols-2 gap-3 text-center my-2">
              <div className="bg-white/5 border border-white/5 p-2 rounded">
                <span className="text-lg font-bold text-primary block">₹120M</span>
                <span className="text-[9px] uppercase text-text3 font-semibold">Seed Funding</span>
              </div>
              <div className="bg-white/5 border border-white/5 p-2 rounded">
                <span className="text-lg font-bold text-primary block">150+</span>
                <span className="text-[9px] uppercase text-text3 font-semibold">Tenant Orgs</span>
              </div>
            </div>
            <p className="text-xs text-text3">For investment deck inquiries, please reach out to IR@lmsplatform.com.</p>
          </div>
        ),
      },
      get_app: {
        title: 'Get the LMS App',
        content: (
          <div className="flex flex-col gap-3 text-center text-text2 text-xs md:text-sm">
            <p>LMS is designed as a fully responsive Progressive Web App (PWA).</p>
            <div className="bg-white/5 border border-white/5 rounded-xl p-4 my-2 flex flex-col items-center gap-3">
              <span className="text-xs font-bold text-text1">Add to Home Screen</span>
              <p className="text-[11px] text-text3 max-w-xs m-0">Open this portal in Safari (iOS) or Chrome (Android), click the Share menu, and tap "Add to Home Screen" for instant native-like mobile app access.</p>
            </div>
            <p className="text-[10px] text-text3">Native iOS & Android app listings coming late 2026.</p>
          </div>
        ),
      },
      teach_on_lms: {
        title: 'Become an Instructor',
        content: (
          <div className="flex flex-col gap-3 text-text2 text-xs md:text-sm">
            <p>Ready to teach, create curriculums, and upload educational videos?</p>
            <p>Instructors (Educators) inside organizations can build rich learning paths, write custom modules/lessons, and author quizzes.</p>
            <div className="bg-primary/5 border border-primary/20 p-3 rounded-lg mt-2 text-left">
              <span className="text-xs font-bold text-primary block">Role Upgrade Required</span>
              <p className="text-[11px] text-text2 mt-1 m-0">To author courses, please contact your **Tenant Administrator** or **HR Department** to change your account role from student to teacher.</p>
            </div>
          </div>
        ),
      },
      plans_pricing: {
        title: 'Organization Subscription Plans',
        content: (
          <div className="flex flex-col gap-3 text-text2 text-xs md:text-sm">
            <p>LMS scales dynamically to suit organizational sizing requirements.</p>
            <div className="grid grid-cols-3 gap-2.5 my-2">
              <div className="border border-white/5 bg-white/5 p-2 rounded text-center">
                <span className="font-bold text-text1 block text-xs">Free</span>
                <span className="text-[9px] text-text3 block mt-0.5">Up to 50 users</span>
                <span className="text-xs font-bold text-primary mt-1 block">₹0</span>
              </div>
              <div className="border border-primary/30 bg-primary/5 p-2 rounded text-center relative">
                <span className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-primary text-surface2 text-[7px] px-1.5 py-0.2 rounded font-extrabold uppercase leading-none">Popular</span>
                <span className="font-bold text-text1 block text-xs">Pro Org</span>
                <span className="text-[9px] text-text3 block mt-0.5">Up to 500 users</span>
                <span className="text-xs font-bold text-primary mt-1 block">₹1,999/mo</span>
              </div>
              <div className="border border-white/5 bg-white/5 p-2 rounded text-center">
                <span className="font-bold text-text1 block text-xs">Enterprise</span>
                <span className="text-[9px] text-text3 block mt-0.5">Unlimited users</span>
                <span className="text-xs font-bold text-primary mt-1 block">Custom</span>
              </div>
            </div>
          </div>
        ),
      },
      affiliate: {
        title: 'Affiliate Program',
        content: (
          <div className="flex flex-col gap-3 text-text2 text-xs md:text-sm">
            <p>Refer new corporate clients to LMS Platform and earn monthly recurring commissions.</p>
            <div className="bg-white/5 border border-white/5 p-3 rounded-lg text-left">
              <span className="text-xs font-bold text-primary block">Affiliate Terms</span>
              <ul className="list-disc pl-4 mt-1 text-[11px] text-text3 flex flex-col gap-1">
                <li>20% recurring commission on standard plans for the first 12 months</li>
                <li>Real-time referral link conversions panel</li>
                <li>Bi-weekly payouts</li>
              </ul>
            </div>
            <p className="text-xs text-text3 text-center">Inquire at affiliate@lmsplatform.com to activate your link builder.</p>
          </div>
        ),
      },
      help: {
        title: 'Help Center & FAQ',
        content: (
          <div className="flex flex-col gap-3.5 text-text2 text-xs md:text-sm max-h-[300px] overflow-y-auto pr-1 text-left">
            <div>
              <span className="font-bold text-text1 block text-xs">Q. How do I download my certificate?</span>
              <span className="text-text3 text-[11px] block mt-0.5">Once you complete all lessons in a course and pass its quizzes, go to the "Certificates" tab in the navbar. Your certificate will be generated automatically for download as a PDF.</span>
            </div>
            <div>
              <span className="font-bold text-text1 block text-xs">Q. What are passing scores for quizzes?</span>
              <span className="text-text3 text-[11px] block mt-0.5">Each quiz has a passing percentage specified by the instructor. You will see immediately upon submission if you passed or need to re-attempt.</span>
            </div>
            <div>
              <span className="font-bold text-text1 block text-xs">Q. Can I reset my progress?</span>
              <span className="text-text3 text-[11px] block mt-0.5">To reset study logs or progress, contact your organization's course educator.</span>
            </div>
          </div>
        ),
      },
      lms_business: {
        title: 'LMS Business Solutions',
        content: (
          <div className="flex flex-col gap-3 text-text2 text-xs md:text-sm">
            <p>Empower your workforce with targeted skills pathways and company-wide learning analytics dashboards.</p>
            <div className="flex flex-col gap-2.5 text-xs text-text3 text-left">
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                <span>Integrate Single Sign-On (SSO) with your SAML/Okta directory</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                <span>Customize course categories, branding colors, and certificates</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                <span>Enterprise-wide audit logging and compliance tracker</span>
              </div>
            </div>
            <p className="mt-2 text-xs text-text3 text-center">Contact business-deals@lmsplatform.com to schedule a presentation.</p>
          </div>
        ),
      },
      accessibility: {
        title: 'Accessibility Statement',
        content: (
          <div className="flex flex-col gap-3 text-text2 text-xs md:text-sm text-left">
            <p>LMS is committed to providing an inclusive environment that is accessible to all learners.</p>
            <p>We actively optimize accessibility standards conforming to WCAG 2.1 Level AA guidelines:</p>
            <ul className="list-disc pl-4 text-[11px] text-text3 flex flex-col gap-1">
              <li>Complete keyboard navigability for video players and tabs</li>
              <li>Contrast-ratio compliant text layers conforming to Obsidian style variables</li>
              <li>Aria-label support for screen reader users</li>
            </ul>
          </div>
        ),
      },
      privacy: {
        title: 'Privacy Policy',
        content: (
          <div className="flex flex-col gap-3 text-text2 text-xs md:text-sm text-left">
            <p>Your privacy is key. We process user profiles and authentication tokens with strict security precautions.</p>
            <ul className="list-disc pl-4 text-[11px] text-text3 flex flex-col gap-1">
              <li>Hashed passwords and tokens cannot be read by anyone, including platform admins.</li>
              <li>Data isolation strictly scopes all queries to your tenant organization ID.</li>
              <li>No personal identification data is ever shared with external ad platforms or third-party networks.</li>
            </ul>
          </div>
        ),
      },
      terms: {
        title: 'Terms of Service',
        content: (
          <div className="flex flex-col gap-3 text-text2 text-xs md:text-sm text-left">
            <p>Welcome to LMS. By accessing this platform, you agree to comply with our user agreement guidelines.</p>
            <ul className="list-disc pl-4 text-[11px] text-text3 flex flex-col gap-1">
              <li>Accounts must represent actual individuals and are not transferable.</li>
              <li>Corporate uploads, video files, and course materials are subject to organizational copyright controls.</li>
              <li>Abuse of system resources or attempting cross-tenant access queries is strictly prohibited.</li>
            </ul>
          </div>
        ),
      },
      sitemap: {
        title: 'Interactive Sitemap',
        content: <SitemapLinks navigate={navigate} onClose={() => setModalConfig(null)} />,
      },
      corporate_business: {
        title: 'Top Companies & Enterprise Teams',
        content: (
          <div className="flex flex-col gap-3 text-text2 text-xs md:text-sm">
            <p>Top multinational enterprises leverage our multi-tenant architecture to upskill teams at scale.</p>
            <p>From custom developer training bootcamps to security compliance certifications, LMS handles heavy training operations natively.</p>
            <div className="bg-white/5 border border-white/5 p-3 rounded-lg text-left mt-2">
              <span className="text-xs font-bold text-primary block">Supported Integrations</span>
              <p className="text-[11px] text-text3 mt-1 m-0">SAML SSO, API Webhook triggers, Slack learning announcements, and automated HR database reports.</p>
            </div>
          </div>
        ),
      },
    };

    const config = contentMap[type];
    if (config) {
      setModalConfig(config);
    }
  };

  return (
    <div className="flex flex-col w-full text-left bg-surface2 min-h-screen">
      <style>{`
        .custom-search-container {
          background-color: #1a1a1f;
          border: 1px solid #27272a;
          border-radius: 0.75rem;
          padding: 0.25rem;
        }
        .custom-search-input.ant-input-affix-wrapper {
          background-color: transparent !important;
          border: none !important;
          box-shadow: none !important;
        }
        .custom-search-input input {
          background-color: transparent !important;
          color: white !important;
        }
        .custom-dark-select .ant-select-selector {
          background-color: transparent !important;
          border: none !important;
          box-shadow: none !important;
          color: white !important;
        }
        .custom-dark-select .ant-select-selection-placeholder {
          color: #a1a1aa !important;
        }
        .custom-dark-select .ant-select-arrow,
        .custom-dark-select .ant-select-clear {
          color: #a1a1aa !important;
        }
      `}</style>
      {/* Category Navigation Bar */}
      <div className="w-full border-b border-border/40 bg-surface/30 overflow-x-auto whitespace-nowrap py-3 px-6 flex justify-start items-center gap-6">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(selectedCategory === cat ? '' : cat)}
            className={
              `text-[13px] font-medium transition-colors border-0 p-0 bg-transparent cursor-pointer ${
                selectedCategory === cat ? 'text-primary font-bold border-b-2 border-primary pb-1' : 'text-text3 hover:text-text1'
              }`
            }
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Main Container */}
      <div className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-8 py-8 flex flex-col gap-10">

        {/* Welcome Hero Banner */}
        <div className="relative w-full rounded-2xl overflow-hidden border border-border bg-gradient-to-r from-zinc-950 via-zinc-900 to-zinc-950 p-6 md:p-12 shadow-2xl flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="absolute top-0 left-0 w-64 h-64 bg-primary/5 rounded-full filter blur-[100px] pointer-events-none" />
          <div className="absolute bottom-0 right-0 w-64 h-64 bg-accent/5 rounded-full filter blur-[100px] pointer-events-none" />

          <div className="flex-1 text-left z-10">
            <h1 className="text-2xl md:text-4xl font-extrabold text-text1 leading-tight tracking-tight m-0">
              Welcome, <span className="text-primary">{user?.name || 'Praveen Kumar'}</span>
            </h1>
            <p className="text-sm md:text-base text-text2 mt-2 max-w-lg m-0">
              What do you want to learn today? Search courses, explore topics, and build career-boosting skills in tech and business.
            </p>

            {/* Search and Filters */}
            <div className="custom-search-container flex flex-col md:flex-row items-center gap-1 mt-6 w-full max-w-2xl">
              <Input
                placeholder="Search courses..."
                size="large"
                prefix={<SearchOutlined className="text-text3 mr-1" />}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onPressEnter={() => handleSearchSubmit(searchQuery)}
                className="flex-1 custom-search-input text-text1"
              />
              <div className="hidden md:block w-px h-6 bg-white/10 mx-1"></div>
              <Select
                size="large"
                placeholder="Category"
                allowClear
                value={selectedCategory || undefined}
                onChange={(val) => {
                  setSelectedCategory(val || '');
                }}
                className="w-full md:w-40 custom-dark-select"
                options={CATEGORIES.map((c) => ({label: c, value: c}))}
              />
              <div className="hidden md:block w-px h-6 bg-white/10 mx-1"></div>
              <Select
                size="large"
                placeholder="Level"
                allowClear
                value={selectedLevel || undefined}
                onChange={(val) => {
                  setSelectedLevel(val || '');
                }}
                className="w-full md:w-32 custom-dark-select"
                options={[
                  {label: 'Beginner', value: 'beginner'},
                  {label: 'Intermediate', value: 'intermediate'},
                  {label: 'Advanced', value: 'advanced'},
                ]}
              />
            </div>
          </div>

          {/* Floating graphic */}
          <div className="hidden md:flex w-52 h-36 bg-surface border border-white/5 rounded-2xl shadow-xl flex-col justify-between p-4 relative transform rotate-2 hover:rotate-0 transition-transform">
            <div className="flex justify-between items-start">
              <div className="flex flex-col">
                <span className="text-[9px] uppercase font-mono text-primary font-bold">Generative AI</span>
                <span className="text-xs font-bold text-text1 mt-1 leading-snug">RAG and Agents 2026</span>
              </div>
              <CompassOutlined className="text-primary text-lg" />
            </div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-accent-light text-primary flex items-center justify-center text-[10px] font-bold">
                PK
              </div>
              <span className="text-[10px] text-text3 font-medium">Bestseller Course</span>
            </div>
          </div>
        </div>

        {isFiltering ? (
          <div className="flex flex-col gap-4">
            <div className="flex justify-between items-end mb-2">
              <div>
                <h2 className="text-xl md:text-2xl font-extrabold text-text1 tracking-tight m-0">
                  Search Results
                </h2>
                <p className="text-xs text-text3 mt-1 m-0">
                  Showing results for your filters
                </p>
              </div>
              <Button type="link" onClick={() => {
                setActiveSearch('');
                setSearchQuery('');
                setSelectedCategory('');
                setSelectedLevel('');
              }} className="text-text3 hover:text-primary">Clear Filters</Button>
            </div>

            {coursesLoading ? (
              <div className="flex justify-center items-center py-20">
                <Spin size="large" />
              </div>
            ) : courses.length === 0 ? (
              <div className="bg-surface/50 py-16 border border-border rounded-2xl flex items-center justify-center">
                <Empty description="No courses found matching your criteria." image={Empty.PRESENTED_IMAGE_SIMPLE} />
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
                {courses.map((course) => (
                  <FeaturedCard
                    key={course._id}
                    course={course}
                    navigate={navigate}
                    getRating={getRating}
                    getReviewCount={getReviewCount}
                    getOriginalPrice={getOriginalPrice}
                    isEnrolled={isEnrolled(course._id)}
                  />
                ))}
              </div>
            )}
          </div>
        ) : (
          <>
            {/* Section: What to learn next */}
            <div className="flex flex-col gap-4">
              <div>
                <h2 className="text-xl md:text-2xl font-extrabold text-text1 tracking-tight m-0">
              What to learn next
                </h2>
                <p className="text-xs text-text3 mt-1 m-0">
              Because you viewed "<span className="text-primary font-semibold">Generative AI for Beginners</span>"
                </p>
              </div>

              {coursesLoading ? (
            <div className="flex justify-center items-center py-20">
              <Spin size="large" />
            </div>
          ) : courses.length === 0 ? (
            <div className="bg-surface/50 py-16 border border-border rounded-2xl flex items-center justify-center">
              <Empty description="No published courses found." image={Empty.PRESENTED_IMAGE_SIMPLE} />
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5">
              {courses.slice(0, 4).map((course) => {
                const isPaid = course.price > 0;
                return (
                  <div
                    key={course._id}
                    onClick={() => navigate(`/learn/courses/${course._id}`)}
                    className="group bg-surface border border-border hover:border-border2 rounded-xl overflow-hidden flex flex-col justify-between h-full shadow-md cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5"
                  >
                    <div>
                      {/* Course Image */}
                      <div className="aspect-[1.6/1] bg-surface2 relative overflow-hidden flex items-center justify-center border-b border-border/50">
                        {course.thumbnailUrl ? (
                          <img
                            alt={course.title}
                            src={course.thumbnailUrl}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full bg-gradient-to-tr from-cyan-950/20 to-zinc-900 flex items-center justify-center">
                            <CompassOutlined className="text-4xl text-text3/20" />
                          </div>
                        )}
                        <span className="absolute top-2 left-2 bg-primary text-surface2 text-[9px] font-extrabold font-mono uppercase px-1.5 py-0.5 rounded shadow">
                          Premium
                        </span>
                      </div>

                      {/* Course text details */}
                      <div className="p-4 flex flex-col gap-1 text-left">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
                          {course.categoryId?.name || 'General'}
                        </span>
                        <h4 className="text-sm font-bold text-text1 group-hover:text-primary transition-colors line-clamp-2 mt-0.5 mb-1 leading-snug">
                          {course.title}
                        </h4>
                        <span className="text-[11px] text-text3">
                          {course.teacherId?.name || 'Platform Educator'}
                        </span>

                        {/* Rating block */}
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className="text-xs font-bold text-amber-500 font-mono">
                            {getRating(course._id)}
                          </span>
                          <Rate
                            disabled
                            allowHalf
                            defaultValue={parseFloat(getRating(course._id))}
                            className="text-[9px] text-amber-500 flex items-center gap-0.5"
                          />
                          <span className="text-[10px] text-text3">
                            ({getReviewCount(course._id).toLocaleString()})
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Pricing and Action row */}
                    <div className="px-4 pb-4 pt-1 flex justify-between items-end">
                      <div className="flex flex-col">
                        {isPaid ? (
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-sm font-extrabold text-text1">₹{course.price}</span>
                            <span className="text-[10px] text-text3 line-through">₹{getOriginalPrice(course.price)}</span>
                          </div>
                        ) : (
                          <span className="text-xs font-extrabold text-emerald-400 uppercase tracking-wide">Free Access</span>
                        )}
                      </div>
                      {isEnrolled(course._id) && (
                        <Tag color="cyan" className="m-0 text-[9px] font-bold font-mono uppercase">Enrolled</Tag>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
            </div>

            {/* Section: Featured Courses Tabs */}
            <div className="flex flex-col gap-4">
              <h2 className="text-xl md:text-2xl font-extrabold text-text1 tracking-tight m-0">
            Featured courses
              </h2>

              <Tabs
                defaultActiveKey="all"
                className="explore-tabs"
                items={[
                  {
                    key: 'all',
                    label: 'Most popular',
                    children: (
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5 mt-2">
                        {getFilterCoursesByLevel('all').slice(0, 4).map((course) => (
                          <FeaturedCard key={course._id} course={course} navigate={navigate} getRating={getRating} getReviewCount={getReviewCount} getOriginalPrice={getOriginalPrice} isEnrolled={isEnrolled(course._id)} />
                        ))}
                      </div>
                    ),
                  },
                  {
                    key: 'beginner',
                    label: 'Beginner',
                    children: (
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5 mt-2">
                        {getFilterCoursesByLevel('beginner').length === 0 ? (
                      <div className="col-span-full py-10 text-center text-text3 text-xs">
                        No beginner level courses available currently.
                      </div>
                    ) : (
                      getFilterCoursesByLevel('beginner').slice(0, 4).map((course) => (
                        <FeaturedCard key={course._id} course={course} navigate={navigate} getRating={getRating} getReviewCount={getReviewCount} getOriginalPrice={getOriginalPrice} isEnrolled={isEnrolled(course._id)} />
                      ))
                    )}
                      </div>
                    ),
                  },
                  {
                    key: 'intermediate',
                    label: 'Intermediate & advanced',
                    children: (
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-5 mt-2">
                        {getFilterCoursesByLevel('intermediate').concat(getFilterCoursesByLevel('advanced')).length === 0 ? (
                      <div className="col-span-full py-10 text-center text-text3 text-xs">
                        No intermediate or advanced courses available currently.
                      </div>
                    ) : (
                      getFilterCoursesByLevel('intermediate').concat(getFilterCoursesByLevel('advanced')).slice(0, 4).map((course) => (
                        <FeaturedCard key={course._id} course={course} navigate={navigate} getRating={getRating} getReviewCount={getReviewCount} getOriginalPrice={getOriginalPrice} isEnrolled={isEnrolled(course._id)} />
                      ))
                    )}
                      </div>
                    ),
                  },
                ]}
              />
            </div>

            {/* Section: Topics Recommended for You */}
            <div className="flex flex-col gap-4 text-left">
              <h2 className="text-xl md:text-2xl font-extrabold text-text1 tracking-tight m-0">
            Topics recommended for you
              </h2>
              <div className="flex flex-wrap gap-2.5 mt-1">
                {TOPICS.map((topic) => (
                  <button
                    key={topic}
                    onClick={() => handleTopicClick(topic)}
                    className="bg-surface border border-border hover:border-primary/50 text-text2 hover:text-primary transition-all px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    {topic}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

      </div>

      {/* Footer Modal Window Container */}
      {modalConfig && (
        <FooterModal config={modalConfig} onClose={() => setModalConfig(null)} />
      )}

      {/* Udemy-Style Detailed Dark Footer */}
      <footer className="w-full bg-[#0d0d10] border-t border-border mt-16 text-left">
        {/* Row 1: Teach online banner */}
        <div className="border-b border-border/60 py-6 px-6 md:px-12 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="text-left">
            <span className="text-sm font-bold text-text1 block">Teach the world online</span>
            <span className="text-xs text-text3 block mt-0.5">Create an online video course, reach students across the globe, and earn money</span>
          </div>
          <Button
            type="default"
            onClick={() => openModal('teach_on_lms')}
            className="border-white/10 text-text2 hover:text-primary hover:border-primary/50 text-xs font-semibold px-5 h-9"
          >
            Teach on LMS
          </Button>
        </div>

        {/* Row 2: Top companies trust banner */}
        <div
          onClick={() => openModal('corporate_business')}
          className="border-b border-border/40 py-6 px-6 md:px-12 flex flex-col md:flex-row items-center gap-6 justify-between cursor-pointer hover:bg-white/5 transition-colors"
        >
          <span className="text-xs font-bold text-text3 uppercase tracking-wider">Top companies choose LMS Business to build skills.</span>
          <div className="flex flex-wrap items-center gap-6 opacity-30">
            <span className="font-mono text-xs font-bold text-text1 tracking-widest uppercase">Nasdaq</span>
            <span className="font-mono text-xs font-bold text-text1 tracking-widest uppercase">Volkswagen</span>
            <span className="font-mono text-xs font-bold text-text1 tracking-widest uppercase">NetApp</span>
            <span className="font-mono text-xs font-bold text-text1 tracking-widest uppercase">Eventbrite</span>
          </div>
        </div>

        {/* Row 3: Navigation Grid */}
        <div className="max-w-7xl mx-auto px-6 md:px-12 py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="flex flex-col gap-2.5">
            <span className="text-xs font-bold text-text1 uppercase tracking-wider mb-1">About</span>
            <span onClick={() => openModal('about_us')} className="text-xs text-text3 hover:text-text1 cursor-pointer transition-colors">About us</span>
            <span onClick={() => openModal('careers')} className="text-xs text-text3 hover:text-text1 cursor-pointer transition-colors">Careers</span>
            <span onClick={() => openModal('contact_us')} className="text-xs text-text3 hover:text-text1 cursor-pointer transition-colors">Contact us</span>
            <span onClick={() => openModal('blog')} className="text-xs text-text3 hover:text-text1 cursor-pointer transition-colors">Blog</span>
            <span onClick={() => openModal('investors')} className="text-xs text-text3 hover:text-text1 cursor-pointer transition-colors">Investors</span>
          </div>
          <div className="flex flex-col gap-2.5">
            <span className="text-xs font-bold text-text1 uppercase tracking-wider mb-1">Discover</span>
            <span onClick={() => openModal('get_app')} className="text-xs text-text3 hover:text-text1 cursor-pointer transition-colors">Get the app</span>
            <span onClick={() => openModal('teach_on_lms')} className="text-xs text-text3 hover:text-text1 cursor-pointer transition-colors">Teach on LMS</span>
            <span onClick={() => openModal('plans_pricing')} className="text-xs text-text3 hover:text-text1 cursor-pointer transition-colors">Plans & Pricing</span>
            <span onClick={() => openModal('affiliate')} className="text-xs text-text3 hover:text-text1 cursor-pointer transition-colors">Affiliate</span>
            <span onClick={() => openModal('help')} className="text-xs text-text3 hover:text-text1 cursor-pointer transition-colors">Help and Support</span>
          </div>
          <div className="flex flex-col gap-2.5">
            <span className="text-xs font-bold text-text1 uppercase tracking-wider mb-1">Business</span>
            <span onClick={() => openModal('lms_business')} className="text-xs text-text3 hover:text-text1 cursor-pointer transition-colors">LMS Business</span>
          </div>
          <div className="flex flex-col gap-2.5">
            <span className="text-xs font-bold text-text1 uppercase tracking-wider mb-1">Legal</span>
            <span onClick={() => openModal('accessibility')} className="text-xs text-text3 hover:text-text1 cursor-pointer transition-colors">Accessibility statement</span>
            <span onClick={() => openModal('privacy')} className="text-xs text-text3 hover:text-text1 cursor-pointer transition-colors">Privacy policy</span>
            <span onClick={() => openModal('terms')} className="text-xs text-text3 hover:text-text1 cursor-pointer transition-colors">Terms of service</span>
            <span onClick={() => openModal('sitemap')} className="text-xs text-text3 hover:text-text1 cursor-pointer transition-colors">Sitemap</span>
          </div>
        </div>

        {/* Row 4: Logo & copyright */}
        <div className="border-t border-border/40 py-8 px-6 md:px-12 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => window.scrollTo({top: 0, behavior: 'smooth'})}>
            <div className="sidebar-logo-icon h-6 w-6 rounded-md flex items-center justify-center font-extrabold text-dark text-xs">
              L
            </div>
            <span className="sidebar-logo-text text-[13px] font-extrabold uppercase tracking-wider">
              LMS Platform
            </span>
            <span className="text-[10px] text-text3/50 font-mono ml-2">© 2026 LMS Inc.</span>
          </div>

          <Button
            type="text"
            icon={<GlobalOutlined />}
            onClick={() => openModal('accessibility')}
            className="text-text2 hover:text-primary border border-white/10 hover:border-primary/50 text-xs px-3 h-8 flex items-center gap-1.5 cursor-pointer"
          >
            English
          </Button>
        </div>
      </footer>
    </div>
  );
}

// Subcomponent for Featured tabs to keep logic clean and avoid duplication
function FeaturedCard({course, navigate, getRating, getReviewCount, getOriginalPrice, isEnrolled}) {
  const isPaid = course.price > 0;
  return (
    <div
      onClick={() => navigate(`/learn/courses/${course._id}`)}
      className="group bg-surface border border-border hover:border-border2 rounded-xl overflow-hidden flex flex-col justify-between h-full shadow-md cursor-pointer transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5"
    >
      <div>
        <div className="aspect-[1.6/1] bg-surface2 relative overflow-hidden flex items-center justify-center border-b border-border/50">
          {course.thumbnailUrl ? (
            <img
              alt={course.title}
              src={course.thumbnailUrl}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-tr from-cyan-950/20 to-zinc-900 flex items-center justify-center">
              <CompassOutlined className="text-4xl text-text3/20" />
            </div>
          )}
          <span className="absolute top-2 left-2 bg-primary text-surface2 text-[9px] font-extrabold font-mono uppercase px-1.5 py-0.5 rounded shadow">
            Featured
          </span>
        </div>
        <div className="p-4 flex flex-col gap-1 text-left">
          <span className="text-[10px] font-bold uppercase tracking-wider text-primary">
            {course.difficulty || 'All Levels'}
          </span>
          <h4 className="text-sm font-bold text-text1 group-hover:text-primary transition-colors line-clamp-2 mt-0.5 mb-1 leading-snug">
            {course.title}
          </h4>
          <span className="text-[11px] text-text3">
            {course.teacherId?.name || 'Platform Educator'}
          </span>
          <div className="flex items-center gap-1.5 mt-1">
            <span className="text-xs font-bold text-amber-500 font-mono">
              {getRating(course._id)}
            </span>
            <Rate
              disabled
              allowHalf
              defaultValue={parseFloat(getRating(course._id))}
              className="text-[9px] text-amber-500 flex items-center gap-0.5"
            />
            <span className="text-[10px] text-text3">
              ({getReviewCount(course._id).toLocaleString()})
            </span>
          </div>
        </div>
      </div>
      <div className="p-4 pt-1 flex justify-between items-end">
        <div className="flex flex-col">
          {isPaid ? (
            <div className="flex items-baseline gap-1.5">
              <span className="text-sm font-extrabold text-text1">₹{course.price}</span>
              <span className="text-[10px] text-text3 line-through">₹{getOriginalPrice(course.price)}</span>
            </div>
          ) : (
            <span className="text-xs font-extrabold text-emerald-400 uppercase tracking-wide">Free Access</span>
          )}
        </div>
        {isEnrolled && (
          <Tag color="cyan" className="m-0 text-[9px] font-bold font-mono uppercase">Enrolled</Tag>
        )}
      </div>
    </div>
  );
}

// Reusable contact submission form inside the Contact modal
function ContactForm() {
  const {user} = useSelector((state) => state.auth);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    message: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.name && formData.message) {
      setLoading(true);
      try {
        await contactSupport({name: formData.name, message: formData.message});
        setSubmitted(true);
      } catch (err) {
        message.error(err?.message || 'Failed to submit support request. Please try again.');
      } finally {
        setLoading(false);
      }
    }
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 text-center py-4 animate-scaleUp">
        <CheckCircleOutlined className="text-3xl text-emerald-500" />
        <span className="text-sm font-bold text-text1">Message Sent Successfully!</span>
        <p className="text-xs text-text3 max-w-xs m-0">Thank you for getting in touch. Our support desk will review your inquiry and get back to you within 24 hours.</p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3 text-left">
      <div className="flex flex-col gap-1">
        <label className="text-[10px] uppercase font-bold text-text3">Your Name</label>
        <input
          required
          type="text"
          value={formData.name}
          onChange={(e) => setFormData({...formData, name: e.target.value})}
          className="bg-black/40 border border-border rounded px-3 py-1.5 text-xs text-text1 focus:border-primary focus:outline-none"
          placeholder="Praveen Kumar"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-[10px] uppercase font-bold text-text3">Your Registered Email</label>
        <div className="bg-black/20 border border-border/60 rounded px-3 py-1.5 text-xs text-text3 select-none">
          {user?.email || 'Not available'}
        </div>
      </div>
      <div className="flex flex-col gap-1">
        <label className="text-[10px] uppercase font-bold text-text3">Message</label>
        <textarea
          required
          rows={3}
          value={formData.message}
          onChange={(e) => setFormData({...formData, message: e.target.value})}
          className="bg-black/40 border border-border rounded px-3 py-1.5 text-xs text-text1 focus:border-primary focus:outline-none resize-none"
          placeholder="How can we help you?"
        />
      </div>
      <Button
        htmlType="submit"
        type="primary"
        loading={loading}
        className="w-full text-xs py-1.5 font-bold h-auto bg-primary border-none hover:bg-primary-hover text-dark mt-2 cursor-pointer"
      >
        Submit Message
      </Button>
    </form>
  );
}

// Reusable sitemap directory list inside the Sitemap modal
function SitemapLinks({navigate, onClose}) {
  const handleNavigate = (path) => {
    onClose();
    navigate(path);
  };

  return (
    <div className="grid grid-cols-2 gap-3 text-left">
      <button
        onClick={() => handleNavigate('/learn')}
        className="border border-white/5 bg-white/5 p-3 rounded text-left hover:border-primary/40 text-xs text-text1 cursor-pointer transition-colors block w-full"
      >
        <span className="font-bold text-primary block">Explore Home</span>
        <span className="text-[10px] text-text3">Explore recommended topics</span>
      </button>
      <button
        onClick={() => handleNavigate('/learn/dashboard')}
        className="border border-white/5 bg-white/5 p-3 rounded text-left hover:border-primary/40 text-xs text-text1 cursor-pointer transition-colors block w-full"
      >
        <span className="font-bold text-primary block">Dashboard</span>
        <span className="text-[10px] text-text3">View stats & announcements</span>
      </button>
      <button
        onClick={() => handleNavigate('/learn/courses')}
        className="border border-white/5 bg-white/5 p-3 rounded text-left hover:border-primary/40 text-xs text-text1 cursor-pointer transition-colors block w-full"
      >
        <span className="font-bold text-primary block">Course Catalogue</span>
        <span className="text-[10px] text-text3">Enrol or buy classes</span>
      </button>
      <button
        onClick={() => handleNavigate('/learn/progress')}
        className="border border-white/5 bg-white/5 p-3 rounded text-left hover:border-primary/40 text-xs text-text1 cursor-pointer transition-colors block w-full"
      >
        <span className="font-bold text-primary block">Your Progress</span>
        <span className="text-[10px] text-text3">Track lessons completed</span>
      </button>
      <button
        onClick={() => handleNavigate('/learn/certificates')}
        className="border border-white/5 bg-white/5 p-3 rounded text-left hover:border-primary/40 text-xs text-text1 cursor-pointer transition-colors block w-full"
      >
        <span className="font-bold text-primary block">Certificates</span>
        <span className="text-[10px] text-text3">Download earned awards</span>
      </button>
      <button
        onClick={() => handleNavigate('/profile')}
        className="border border-white/5 bg-white/5 p-3 rounded text-left hover:border-primary/40 text-xs text-text1 cursor-pointer transition-colors block w-full"
      >
        <span className="font-bold text-primary block">User Profile</span>
        <span className="text-[10px] text-text3">Modify settings & password</span>
      </button>
    </div>
  );
}

// Unified glassmorphic modal wrapper for footer links
function FooterModal({config, onClose}) {
  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center px-4 bg-black/75 backdrop-blur-md animate-fadeIn transition-opacity duration-300">
      <div className="relative w-full max-w-md bg-surface border border-white/10 rounded-2xl shadow-[0_25px_50px_-12px_rgba(0,0,0,0.8)] overflow-hidden animate-scaleUp">

        {/* Header */}
        <div className="px-5 py-4 border-b border-white/5 flex justify-between items-center bg-surface2/40">
          <span className="font-bold text-sm text-text1">{config.title}</span>
          <button
            onClick={onClose}
            className="text-text3 hover:text-text1 hover:bg-white/5 rounded h-6 w-6 flex items-center justify-center border-0 cursor-pointer bg-transparent transition-colors"
          >
            <CloseOutlined className="text-xs" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 bg-surface max-h-[400px] overflow-y-auto">
          {config.content}
        </div>
      </div>
    </div>
  );
}

export default StudentHomePage;
