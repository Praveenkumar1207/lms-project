/* eslint-disable max-len */
import {useEffect, useState} from 'react';
import {useSelector} from 'react-redux';
import {Link, useNavigate} from 'react-router-dom';
import {Form, Input, Button, message, Modal} from 'antd';
import {requestTenant} from '../../services/authService';
import {verifyCertificate} from '../../services/certificateService';
import {
  SafetyOutlined,
  BookOutlined,
  TeamOutlined,
  SolutionOutlined,
  TrophyOutlined,
  LineChartOutlined,
  ArrowRightOutlined,
} from '@ant-design/icons';

import {PUBLIC_ROUTES} from '../../constants/routes';
import {ROLE_DASHBOARD_ROUTES} from '../../constants/roles';

function LandingPage() {
  const {user} = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const [scrollProgress, setScrollProgress] = useState(0);
  const [submittingRequest, setSubmittingRequest] = useState(false);
  const [isVerifyModalOpen, setIsVerifyModalOpen] = useState(false);
  const [verifyingCertificate, setVerifyingCertificate] = useState(false);
  const [verificationResult, setVerificationResult] = useState(null);
  const [verificationError, setVerificationError] = useState('');

  const handleRequestSubmit = async (values) => {
    setSubmittingRequest(true);
    try {
      await requestTenant(values);
      message.success('Organization request submitted successfully! It will be reviewed by the Super Admin.');
    } catch (err) {
      message.error(err?.message || 'Failed to submit request.');
    } finally {
      setSubmittingRequest(false);
    }
  };

  const handleVerifyCertificate = async (values) => {
    setVerifyingCertificate(true);
    setVerificationResult(null);
    setVerificationError('');
    try {
      const res = await verifyCertificate(values.certificateId.trim());
      setVerificationResult(res.data ?? res);
    } catch (err) {
      setVerificationError(err?.message || 'Invalid certificate ID or certificate not found.');
    } finally {
      setVerifyingCertificate(false);
    }
  };

  useEffect(() => {
    const handleScroll = () => {
      const totalScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      if (totalScroll > 0) {
        setScrollProgress((window.scrollY / totalScroll) * 100);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (user) {
      const dashboardPath = ROLE_DASHBOARD_ROUTES[user.role];
      if (dashboardPath) {
        navigate(dashboardPath, {replace: true});
      }
    }
  }, [user, navigate]);

  const features = [
    {
      icon: <SafetyOutlined className="text-2xl text-primary" />,
      title: 'Secure Organization Workspaces',
      description:
        'Dedicated and secure learning environments for your organization. ' +
        'Keep your courses and data completely private and branded.',
    },
    {
      icon: <BookOutlined className="text-2xl text-primary" />,
      title: 'Structured Course Builder',
      description:
        'Create rich learning journeys. Organize syllabus into modules ' +
        'and flexible lessons with support for video uploads.',
    },
    {
      icon: <TeamOutlined className="text-2xl text-primary" />,
      title: 'Granular Role Controls',
      description:
        'Tailored portals for administrators, educators, ' +
        'and learners with clear access boundaries.',
    },
    {
      icon: <SolutionOutlined className="text-2xl text-primary" />,
      title: 'Interactive Assessments',
      description:
        'Design comprehensive quizzes with multiple attempts, score ' +
        'tracking, passing percentages, and detailed result logs.',
    },
    {
      icon: <TrophyOutlined className="text-2xl text-primary" />,
      title: 'Automated Smart Certificates',
      description:
        'Earn official course certificates immediately upon completion. ' +
        'Secured with unique verification codes and public routing.',
    },
    {
      icon: <LineChartOutlined className="text-2xl text-primary" />,
      title: 'Real-time Analytics',
      description:
        'Visually track course completion rates, active enrolments, ' +
        'quiz performances, and progress stats in unified dashboards.',
    },
  ];

  return (
    <div
      className={
        'min-h-screen bg-surface2 text-text1 flex flex-col font-sans relative ' +
        'select-none overflow-x-hidden selection:bg-primary/20 selection:text-primary'
      }
    >
      {
        // Scroll Progress Bar
      }
      <div
        className={
          'fixed top-0 left-0 h-[3px] bg-gradient-to-r from-primary to-accent ' +
          'z-[60] transition-all duration-100'
        }
        style={{width: `${scrollProgress}%`}}
      />

      {
        // Grid Pattern Background
      }
      <div className="absolute inset-0 grid-bg grid-mask opacity-70 pointer-events-none z-0" />
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-8px); }
        }
        @keyframes pulse-slow {
          0%, 100% { opacity: 0.12; transform: scale(1) translate(0, 0); }
          50% { opacity: 0.28; transform: scale(1.08) translate(10px, -10px); }
        }
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
        .animate-pulse-slow {
          animation: pulse-slow 10s ease-in-out infinite;
        }
        .grid-bg {
          background-image:
            linear-gradient(to right, rgba(12, 222, 237, 0.03) 1px, transparent 1px),
            linear-gradient(to bottom, rgba(12, 222, 237, 0.03) 1px, transparent 1px);
          background-size: 28px 28px;
        }
        .grid-mask {
          mask-image: radial-gradient(circle at 50% 30%, black 50%, transparent 100%);
          -webkit-mask-image: radial-gradient(circle at 50% 30%, black 50%, transparent 100%);
        }
        .card-3d {
          transition: transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1), border-color 0.3s;
          transform-style: preserve-3d;
          perspective: 1000px;
        }
        .card-3d:hover {
          transform: translateY(-6px) rotateX(6deg) rotateY(-6deg);
        }
      `}</style>
      {
        // Header
      }
      <header className="sticky top-0 z-50 backdrop-blur-md bg-surface2/80 border-b border-border/50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className={
                'sidebar-logo-icon h-8 w-8 rounded-md flex items-center ' +
                'justify-center font-extrabold text-[15px]'
              }
            >
              L
            </div>
            <span
              className={
                'sidebar-logo-text text-base font-extrabold uppercase ' +
                'tracking-wider'
              }
            >
              LMS Portal
            </span>
          </div>

          <div className="flex items-center gap-4">
            <Button
              type="link"
              onClick={() => setIsVerifyModalOpen(true)}
              className="text-sm font-semibold text-text2 hover:text-primary transition-colors px-3 py-1.5 hidden sm:inline-flex"
            >
              Verify Certificate
            </Button>
            <Link
              to={PUBLIC_ROUTES.LOGIN}
              className={
                'text-sm font-semibold text-text2 hover:text-text1 ' +
                'transition-colors px-3 py-1.5'
              }
            >
              Sign In
            </Link>
            <Link
              to={PUBLIC_ROUTES.REGISTER}
              className={
                'text-sm font-semibold bg-primary hover:bg-primary-hover text-surface2 ' +
                'rounded-md px-4 py-2 shadow-[0_0_15px_rgba(12,222,237,0.25)] transition-all ' +
                'duration-300 transform hover:-translate-y-0.5 hover:shadow-[0_0_20px_rgba(12,222,237,0.4)]'
              }
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {
        // Hero Section
      }
      <section className="relative pt-20 pb-24 md:pt-28 md:pb-32 overflow-hidden flex-shrink-0">
        {
          // Background Gradients
        }
        <div
          className={
            'absolute top-[-10%] left-[-20%] w-[60%] aspect-square rounded-full ' +
            'bg-[radial-gradient(circle,rgba(12,222,237,0.1)_0%,transparent_70%)] pointer-events-none ' +
            'animate-pulse-slow'
          }
        />
        <div
          className={
            'absolute bottom-[-10%] right-[-20%] w-[60%] aspect-square rounded-full ' +
            'bg-[radial-gradient(circle,rgba(22,215,249,0.07)_0%,transparent_70%)] pointer-events-none ' +
            'animate-pulse-slow'
          }
        />

        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 flex flex-col items-start text-left z-10">
            <span
              className={
                'inline-block px-3 py-1 mb-6 text-xs font-semibold font-mono tracking-widest ' +
                'text-primary bg-primary/10 rounded-full border border-primary/20'
              }
            >
              Next-Gen Learning Platform
            </span>
            <h1
              className={
                'text-4xl md:text-6xl font-extrabold leading-tight tracking-tight mb-6 ' +
                'bg-gradient-to-r from-text1 via-text1 to-primary bg-clip-text text-transparent'
              }
            >
              Empower Your Organization With Modern Learning
            </h1>
            <p className="text-base md:text-lg text-text2 max-w-xl mb-8 leading-relaxed">
              A production-grade platform providing seamless course authoring, private organization workspaces,
              role-based controls, interactive assessments, and automated certificate issuance.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                to={PUBLIC_ROUTES.REGISTER}
                className={
                  'inline-flex items-center gap-2 text-sm font-semibold bg-primary ' +
                  'hover:bg-primary-hover text-surface2 rounded-md px-6 py-3 ' +
                  'shadow-[0_0_20px_rgba(12,222,237,0.3)] transition-all ' +
                  'duration-300 transform hover:-translate-y-0.5'
                }
              >
                Create Free Account
                <ArrowRightOutlined />
              </Link>
              <a
                href="#features"
                className={
                  'inline-flex items-center gap-2 text-sm font-semibold border border-border ' +
                  'hover:border-primary/50 text-text2 hover:text-text1 rounded-md px-6 py-3 ' +
                  'bg-surface/40 backdrop-blur-sm transition-all duration-300'
                }
              >
                Explore Features
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 relative flex justify-center lg:justify-end z-10 w-full">
            {
              // Mock Dashboard Representation
            }
            <div
              className={
                'w-full max-w-[420px] rounded-xl border border-white/10 bg-surface/60 ' +
                'backdrop-blur-md p-5 shadow-2xl relative transition-transform duration-500 ' +
                'hover:scale-[1.02] hover:-rotate-1 animate-float'
              }
            >
              <div
                className={
                  'absolute -top-3 -right-3 px-3 py-1 bg-success-light border border-success/40 ' +
                  'text-success text-[10px] uppercase tracking-wider font-semibold font-mono ' +
                  'rounded-full shadow-[0_0_10px_rgba(16,185,129,0.15)] flex items-center gap-1.5'
                }
              >
                <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
                Platform Demo
              </div>

              {
                // Window Buttons
              }
              <div className="flex items-center gap-1.5 mb-5 border-b border-white/5 pb-3">
                <div className="w-2.5 h-2.5 rounded-full bg-red-500/80" />
                <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/80" />
                <div className="w-2.5 h-2.5 rounded-full bg-green-500/80" />
                <span className="text-[10px] font-mono text-text3 ml-2">lms-portal.io</span>
              </div>

              {
                // Inside Window
              }
              <div className="space-y-4 font-mono">
                <div
                  className={
                    'p-3.5 rounded-lg bg-surface2/60 border border-white/5 ' +
                    'flex items-center justify-between'
                  }
                >
                  <div>
                    <div className="text-[10px] text-text3">CURRENT COURSE</div>
                    <div className="text-xs font-semibold text-text1 mt-0.5">Modern CSS Architecture</div>
                  </div>
                  <span className="text-xs text-primary font-bold">72% Done</span>
                </div>

                <div className="p-3.5 rounded-lg bg-surface2/60 border border-white/5 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="text-[10px] text-text3">QUIZ STATUS</div>
                    <span
                      className={
                        'text-[9px] uppercase font-bold text-success bg-success-light ' +
                        'px-1.5 py-0.5 rounded border border-success/20'
                      }
                    >
                      Passed
                    </span>
                  </div>
                  <div className="text-xs font-semibold text-text1">Module 3 Evaluation</div>
                  <div className="w-full bg-surface3 rounded-full h-1.5 overflow-hidden">
                    <div className="bg-success h-full rounded-full" style={{width: '90%'}} />
                  </div>
                </div>

                <div
                  className={
                    'p-3.5 rounded-lg bg-surface2/60 border border-white/5 ' +
                    'flex items-center justify-between'
                  }
                >
                  <div className="flex items-center gap-2">
                    <TrophyOutlined className="text-primary text-base" />
                    <div>
                      <div className="text-[10px] text-text3">CREDENTIALS</div>
                      <div className="text-xs font-semibold text-text1 mt-0.5">Certificate Issued</div>
                    </div>
                  </div>
                  <span className="text-[9px] text-text3">LMS-2026-00042</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {
        // Stats Section
      }
      <section className="border-t border-b border-border/50 bg-surface/30 backdrop-blur-sm py-12 flex-shrink-0">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="space-y-1">
              <div className="text-3xl md:text-4xl font-extrabold text-primary font-mono">100%</div>
              <div className="text-xs uppercase tracking-wider text-text3 font-semibold">Workspace Security</div>
            </div>
            <div className="space-y-1">
              <div className="text-3xl md:text-4xl font-extrabold text-primary font-mono">99.99%</div>
              <div className="text-xs uppercase tracking-wider text-text3 font-semibold">Platform Uptime</div>
            </div>
            <div className="space-y-1">
              <div className="text-3xl md:text-4xl font-extrabold text-primary font-mono">Instant</div>
              <div className="text-xs uppercase tracking-wider text-text3 font-semibold">Certificate Generation</div>
            </div>
          </div>
        </div>
      </section>

      {
        // Features Section
      }
      <section id="features" className="py-20 md:py-24 bg-surface2 relative flex-shrink-0">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4 tracking-tight">
              Built for Enterprise-Grade Workflows
            </h2>
            <p className="text-text2 text-sm md:text-base leading-relaxed">
              Every detail is engineered to support professional learning management,
              secure organization workspaces, and rich content creation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, idx) => (
              <div
                key={idx}
                className={
                  'bg-surface/40 border border-border/60 hover:border-primary/40 rounded-xl ' +
                  'p-6 shadow-lg hover:shadow-primary/5 group card-3d'
                }
              >
                <div
                  className={
                    'mb-4 w-10 h-10 rounded-lg bg-surface3 flex items-center justify-center ' +
                    'border border-white/5 group-hover:scale-105 transition-transform duration-300'
                  }
                >
                  {feature.icon}
                </div>
                <h3
                  className={
                    'text-base font-semibold text-text1 mb-2 group-hover:text-primary ' +
                    'transition-colors duration-200'
                  }
                >
                  {feature.title}
                </h3>
                <p className="text-text2 text-xs leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {
        // Call To Action
      }
      <section
        className={
          'py-20 md:py-24 bg-gradient-to-b from-surface2 via-surface/40 to-surface2 relative flex-shrink-0'
        }
      >
        <div className="max-w-4xl mx-auto px-6 text-center z-10 relative">
          <h2 className="text-3xl md:text-5xl font-extrabold mb-6 tracking-tight">
            Ready to Experience the Portal?
          </h2>
          <p className="text-text2 text-base md:text-lg max-w-xl mx-auto mb-8 leading-relaxed">
            Configure your organization, build beautiful course curriculums, and deliver verified
            educational pathways today.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              to={PUBLIC_ROUTES.REGISTER}
              className={
                'text-sm font-semibold bg-primary hover:bg-primary-hover text-surface2 ' +
                'rounded-md px-6 py-3 shadow-[0_0_20px_rgba(12,222,237,0.3)] transition-all ' +
                'duration-300 transform hover:-translate-y-0.5'
              }
            >
              Sign Up As Student
            </Link>
            <Link
              to={PUBLIC_ROUTES.LOGIN}
              className={
                'text-sm font-semibold border border-border hover:border-primary/50 text-text2 ' +
                'hover:text-text1 rounded-md px-6 py-3 bg-surface/50 ' +
                'backdrop-blur-sm transition-all duration-300'
              }
            >
              Access Portal
            </Link>
          </div>
        </div>
      </section>

      {
        // Organization Request Form
      }
      <section className="py-20 bg-surface3/40 border-t border-border/50 relative flex-shrink-0">
        <div className="max-w-xl mx-auto px-6 z-10 relative">
          <div className="text-center mb-8">
            <h2 className="text-2xl md:text-3xl font-bold mb-2 tracking-tight text-text1">
              Request a New Organisation Workspace
            </h2>
            <p className="text-text2 text-sm">
              Submit your details to request a dedicated
              organization workspace. The platform administrators will review and approve your request.
            </p>
          </div>
          <div className="bg-surface/60 border border-white/10 rounded-xl p-6 md:p-8 backdrop-blur-md shadow-2xl">
            <Form scrollToFirstError
              layout="vertical"
              requiredMark={false}
              onFinish={handleRequestSubmit}
              size="large"
            >
              <Form.Item
                label="Organisation Name"
                name="tenantName"
                rules={[{required: true, message: 'Please enter organization name'}]}
              >
                <Input placeholder="e.g. Acme Academy" className="rounded-md bg-surface2 text-text1 border-border" />
              </Form.Item>
              <Form.Item
                label="Administrator Name"
                name="adminName"
                rules={[{required: true, message: 'Please enter admin name'}]}
              >
                <Input placeholder="e.g. John Doe" className="rounded-md bg-surface2 text-text1 border-border" />
              </Form.Item>
              <Form.Item
                label="Administrator Email"
                name="adminEmail"
                rules={[
                  {required: true, message: 'Please enter admin email'},
                  {type: 'email', message: 'Please enter a valid email address'},
                ]}
              >
                <Input placeholder="e.g. john@example.com"
                  className="rounded-md bg-surface2 text-text1 border-border" />
              </Form.Item>
              <Form.Item
                label="Administrator Password"
                name="adminPassword"
                rules={[
                  {required: true, message: 'Please enter password'},
                  {min: 8, message: 'Password must be at least 8 characters long'},
                ]}
              >
                <Input.Password placeholder="Password for the
                organization admin account" className="rounded-md bg-surface2 text-text1 border-border" />
              </Form.Item>
              <Button
                type="primary"
                htmlType="submit"
                loading={submittingRequest}
                block
                className="mt-4 h-11 rounded-md bg-primary
                hover:bg-primary-hover text-surface2 border-none font-semibold"
              >
                Submit Request
              </Button>
            </Form>
          </div>
        </div>
      </section>

      {
        // Footer
      }
      <footer className="mt-auto border-t border-border/50 bg-surface/80 py-8 flex-shrink-0">
        <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div
              className={
                'sidebar-logo-icon h-6.5 w-6.5 rounded flex items-center ' +
                'justify-center font-extrabold text-xs'
              }
            >
              L
            </div>
            <span className="sidebar-logo-text text-sm font-bold uppercase tracking-wider">
              LMS Portal
            </span>
          </div>

          <div className="text-xs text-text3 font-mono">
            &copy; {new Date().getFullYear()} LMS Platform. All rights reserved.
          </div>
        </div>
      </footer>

      {
        // Verify Certificate Modal
      }
      <Modal
        open={isVerifyModalOpen}
        title={
          <div className="flex items-center gap-2">
            <SafetyOutlined className="text-primary" />
            <span>Verify a Certificate</span>
          </div>
        }
        onCancel={() => {
          setIsVerifyModalOpen(false);
          setVerificationResult(null);
          setVerificationError('');
        }}
        footer={null}
        destroyOnClose
        className="dark-theme-modal"
      >
        <p className="text-text2 text-sm mb-6 mt-2">
          Enter the unique Certificate ID to verify its authenticity and view the details of the achievement.
        </p>
        <Form scrollToFirstError
          layout="vertical"
          onFinish={handleVerifyCertificate}
          size="large"
        >
          <div className="flex flex-col sm:flex-row gap-3">
            <Form.Item
              name="certificateId"
              rules={[{required: true, message: 'Please enter a Certificate ID'}]}
              className="flex-1 mb-0"
            >
              <Input
                placeholder="e.g. LMS-2026-00042"
                className="rounded-md"
                prefix={<TrophyOutlined className="text-text3 mr-2" />}
              />
            </Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              loading={verifyingCertificate}
              className="rounded-md sm:w-32"
            >
              Verify
            </Button>
          </div>
        </Form>

        {verificationResult && (
          <div className="mt-6 p-4 rounded-lg border border-success/30 bg-success/10 animate-fade-in">
            <div className="flex items-start gap-3">
              <SafetyOutlined className="text-2xl text-success mt-0.5" />
              <div>
                <h3 className="text-base font-bold text-success mb-1">Authentic Certificate</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4 mt-3 text-sm">
                  <div>
                    <span className="text-text3 text-[10px] font-bold block uppercase">Student</span>
                    <span className="text-text1 font-semibold">{verificationResult.studentName}</span>
                  </div>
                  <div>
                    <span className="text-text3 text-[10px] font-bold block uppercase">Course</span>
                    <span className="text-text1 font-semibold">{verificationResult.courseTitle}</span>
                  </div>
                  <div>
                    <span className="text-text3 text-[10px] font-bold block uppercase">Issue Date</span>
                    <span className="text-text1 font-medium">{new Date(verificationResult.issuedAt).toLocaleDateString()}</span>
                  </div>
                  <div>
                    <span className="text-text3 text-[10px] font-bold block uppercase">Certificate ID</span>
                    <span className="text-text1 font-mono text-xs">{verificationResult.verificationCode}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
        {verificationError && (
          <div className="mt-6 p-4 rounded-lg border border-danger/30 bg-danger/10 animate-fade-in flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-danger/20 flex items-center justify-center flex-shrink-0">
              <span className="text-danger font-bold text-lg">!</span>
            </div>
            <div>
              <h3 className="text-sm font-bold text-danger">Verification Failed</h3>
              <p className="text-xs text-danger/80 m-0 mt-0.5">{verificationError}</p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default LandingPage;
