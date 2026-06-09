import React, {useState, useEffect} from 'react';
import {useSelector} from 'react-redux';
import {Button, Progress, Card} from 'antd';
import {
  CloseOutlined,
  LeftOutlined,
  RightOutlined,
  TrophyOutlined,
  BookOutlined,
  PlayCircleOutlined,
  PauseCircleOutlined,
  CheckCircleOutlined,
  SafetyCertificateOutlined,
  QuestionCircleOutlined,
} from '@ant-design/icons';

function StudentOnboardingTour({onClose}) {
  const {user} = useSelector((state) => state.auth);
  const [currentSlide, setCurrentSlide] = useState(0);

  // Slide 2: Progress simulator state
  const [simProgress, setSimProgress] = useState(85);
  const [simCompleted, setSimCompleted] = useState(0);
  const [simStatus, setSimStatus] = useState('active'); // active | completed

  // Slide 3: Video player simulator state
  const [videoPlaying, setVideoPlaying] = useState(false);
  const [videoTime, setVideoTime] = useState(15);

  // Slide 4: Quiz state
  const [selectedOption, setSelectedOption] = useState(null); // 'A' | 'B'

  // 3D Tilt effect state for Slide 5 (Certificate)
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);

  // Video playback timer simulator
  useEffect(() => {
    let interval = null;
    if (videoPlaying) {
      interval = setInterval(() => {
        setVideoTime((prev) => {
          if (prev >= 150) {
            setVideoPlaying(false);
            return 150;
          }
          return prev + 5;
        });
      }, 300);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [videoPlaying]);

  const handleNext = () => {
    if (currentSlide < 4) {
      setCurrentSlide(currentSlide + 1);
    } else {
      onClose();
    }
  };

  const handleBack = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  const formatVideoTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  // 3D tilt calculations for certificate
  const handleMouseMove = (e) => {
    const card = e.currentTarget;
    const box = card.getBoundingClientRect();
    const x = e.clientX - box.left - box.width / 2;
    const y = e.clientY - box.top - box.height / 2;
    setRotateX(-y / 10);
    setRotateY(x / 10);
  };

  const handleMouseLeave = () => {
    setRotateX(0);
    setRotateY(0);
  };

  const handleSimulateCompletion = () => {
    if (simStatus === 'completed') return;
    setSimProgress(100);
    setSimStatus('completed');
    setTimeout(() => {
      setSimCompleted(1);
    }, 400);
  };

  // Render individual slide content
  const renderSlideContent = () => {
    switch (currentSlide) {
      case 0:
        return (
          <div className="flex flex-col items-center text-center gap-6 animate-fadeIn">
            <div className="relative w-28 h-28 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full bg-primary/20 border-2 border-primary/40 animate-ping duration-1000"/>
              <div className="absolute inset-2 rounded-full bg-gradient-to-tr from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/30">
                <BookOutlined className="text-4xl text-surface2 animate-pulse"/>
              </div>
            </div>
            <div>
              <h3 className="text-2xl md:text-3xl font-extrabold text-text1 leading-tight tracking-tight">
                Welcome to Your Learning Workspace, <span className="text-primary">{user?.name || 'Learner'}</span>!
              </h3>
              <p className="text-text2 text-sm md:text-base max-w-md mx-auto mt-3">
                We have built a state-of-the-art Multi-Tenant Learning Management Platform designed to give you a smooth, focused, and rewarding educational journey.
              </p>
            </div>
            <div className="bg-surface3/40 border border-white/5 rounded-xl px-5 py-4 w-full max-w-md text-left">
              <span className="text-[10px] uppercase font-bold text-primary tracking-wider block mb-2">Workspace Overview</span>
              <div className="flex flex-col gap-2.5 text-xs text-text2">
                <div className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary"/>
                  <span>Interactive course timeline & progress tracking</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary"/>
                  <span>Self-paced lesson player with automatic completion</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-primary"/>
                  <span>Graded checks, assessments, and instant certificates</span>
                </div>
              </div>
            </div>
          </div>
        );

      case 1:
        return (
          <div className="flex flex-col md:flex-row items-center gap-8 animate-fadeIn">
            <div className="flex-1 text-left">
              <div className="inline-flex items-center gap-2 bg-primary-hover/10 border border-primary/20 px-2.5 py-1 rounded-full mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"/>
                <span className="text-[10px] uppercase font-bold text-primary tracking-wider">Dashboard Simulator</span>
              </div>
              <h3 className="text-2xl font-extrabold text-text1 leading-snug">
                Track Progress dynamically
              </h3>
              <p className="text-text2 text-sm mt-3">
                Never lose your place. Your main dashboard aggregates active courses, overall completion status, and certificate availability.
              </p>
              <p className="text-text3 text-xs mt-2">
                👇 Try the simulator to see what happens when you complete a course!
              </p>
            </div>

            <div className="w-full md:w-[320px] flex flex-shrink-0 flex-col gap-3.5 bg-surface2/60 border border-white/10 rounded-2xl p-4 shadow-2xl relative overflow-hidden backdrop-blur-sm">
              <div className="flex justify-between items-center text-xs border-b border-white/5 pb-2">
                <span className="font-semibold text-text2">Simulated Dashboard</span>
                <span className="text-text3 text-[10px] font-mono">Real-time stats</span>
              </div>

              {/* Stats Cards simulation */}
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-surface/80 border border-white/5 rounded-lg p-2.5 text-center">
                  <span className="text-lg font-extrabold text-text1 block">1</span>
                  <span className="text-[9px] uppercase tracking-wider text-text3 font-semibold">Active Course</span>
                </div>
                <div className="bg-surface/80 border border-white/5 rounded-lg p-2.5 text-center transition-all duration-300">
                  <span className="text-lg font-extrabold text-emerald-400 block animate-bounce">{simCompleted}</span>
                  <span className="text-[9px] uppercase tracking-wider text-text3 font-semibold">Completed</span>
                </div>
              </div>

              {/* Course Card progress */}
              <div className="bg-surface/80 border border-white/5 rounded-lg p-3 flex flex-col gap-2.5">
                <div className="flex justify-between items-start gap-2">
                  <span className="text-xs font-semibold text-text1 truncate max-w-[160px]">Advanced UX Design</span>
                  {simStatus === 'completed' && (
                    <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] font-mono font-bold uppercase px-1 rounded animate-scaleUp">
                      Completed
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Progress
                    percent={simProgress}
                    strokeColor={simStatus === 'completed' ? '#10b981' : '#0cdeed'}
                    railColor="rgba(255,255,255,0.05)"
                    showInfo={false}
                    className="flex-1 !m-0"
                  />
                  <span className="text-[10px] font-mono font-semibold text-text2 w-8 text-right">
                    {simProgress}%
                  </span>
                </div>
              </div>

              <Button
                type="primary"
                onClick={handleSimulateCompletion}
                disabled={simStatus === 'completed'}
                className="w-full text-xs py-1.5 h-auto font-bold border-0 bg-primary text-dark hover:bg-primary-hover"
              >
                {simStatus === 'completed' ? 'Course Completed ✓' : 'Click to Complete Course'}
              </Button>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="flex flex-col md:flex-row items-center gap-8 animate-fadeIn">
            <div className="flex-1 text-left">
              <div className="inline-flex items-center gap-2 bg-primary-hover/10 border border-primary/20 px-2.5 py-1 rounded-full mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"/>
                <span className="text-[10px] uppercase font-bold text-primary tracking-wider">Lesson Player Simulator</span>
              </div>
              <h3 className="text-2xl font-extrabold text-text1 leading-snug">
                Premium Video Lesson Player
              </h3>
              <p className="text-text2 text-sm mt-3">
                Our optimized player streams adaptive content, saves your current location automatically, and handles lesson marks without interruption.
              </p>
              <p className="text-text3 text-xs mt-2">
                👇 Try clicking "Play" below to watch the video mockup stream!
              </p>
            </div>

            <div className="w-full md:w-[320px] flex flex-shrink-0 flex-col bg-surface2/60 border border-white/10 rounded-2xl overflow-hidden shadow-2xl backdrop-blur-sm">
              <div className="relative aspect-video bg-black flex items-center justify-center group overflow-hidden">
                {/* Visual player background overlay */}
                <div className={`absolute inset-0 bg-gradient-to-tr from-cyan-950/40 to-slate-900 transition-opacity duration-300 ${videoPlaying ? 'opacity-90' : 'opacity-70'}`}/>
                
                {/* Mini animated waves if playing */}
                {videoPlaying && (
                  <div className="absolute inset-0 flex items-center justify-center opacity-10">
                    <div className="w-24 h-24 rounded-full border-2 border-primary animate-ping duration-1000"/>
                  </div>
                )}

                <span className="absolute top-2 left-2 bg-black/60 backdrop-blur-md text-[9px] font-mono text-primary px-1.5 py-0.5 rounded border border-white/5 uppercase font-bold tracking-wider">
                  {videoPlaying ? 'Streaming HD' : 'Paused'}
                </span>

                <Button
                  shape="circle"
                  size="large"
                  type="text"
                  icon={videoPlaying ? <PauseCircleOutlined className="text-3xl text-primary"/> : <PlayCircleOutlined className="text-3xl text-text1"/>}
                  onClick={() => setVideoPlaying(!videoPlaying)}
                  className="z-10 hover:scale-110 transition-transform h-14 w-14 bg-black/40 border-0 hover:bg-black/60 flex items-center justify-center"
                />

                <div className="absolute bottom-1 right-2 text-[10px] font-mono text-text3 bg-black/45 px-1 py-0.2 rounded">
                  {formatVideoTime(videoTime)} / 2:30
                </div>
              </div>
              <div className="p-3.5 text-left border-t border-white/5">
                <span className="text-[10px] font-mono font-bold text-primary block">Module 1 · Lesson 2</span>
                <span className="text-xs font-bold text-text1 block mt-0.5 truncate">Introductory concepts to the platform</span>
                <div className="w-full bg-white/5 h-1 rounded-full overflow-hidden mt-3">
                  <div 
                    className="bg-primary h-full transition-all duration-300"
                    style={{width: `${(videoTime / 150) * 100}%`}}
                  />
                </div>
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="flex flex-col md:flex-row items-center gap-8 animate-fadeIn">
            <div className="flex-1 text-left">
              <div className="inline-flex items-center gap-2 bg-primary-hover/10 border border-primary/20 px-2.5 py-1 rounded-full mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"/>
                <span className="text-[10px] uppercase font-bold text-primary tracking-wider">Knowledge Checks</span>
              </div>
              <h3 className="text-2xl font-extrabold text-text1 leading-snug">
                Interactive Graded Quizzes
              </h3>
              <p className="text-text2 text-sm mt-3">
                Verify your understanding of course modules through interactive quizzes. View scores instantly to assess your learning progress.
              </p>
              <p className="text-text3 text-xs mt-2">
                👇 Select an option in the mini quiz below to check your answer!
              </p>
            </div>

            <div className="w-full md:w-[320px] flex flex-shrink-0 flex-col gap-3.5 bg-surface2/60 border border-white/10 rounded-2xl p-4 shadow-2xl backdrop-blur-sm">
              <div className="flex items-center gap-2 text-xs border-b border-white/5 pb-2">
                <QuestionCircleOutlined className="text-primary"/>
                <span className="font-semibold text-text2">Mock Quiz question</span>
              </div>
              
              <div className="text-xs text-text1 font-bold text-left leading-normal min-h-[36px]">
                Which of the following describes the most efficient study practice?
              </div>

              <div className="flex flex-col gap-2">
                <button
                  onClick={() => setSelectedOption('A')}
                  className={
                    `w-full text-left p-3 rounded-lg border text-xs transition-all duration-200 cursor-pointer ${
                      selectedOption === 'A'
                        ? 'border-red-500 bg-red-950/10 text-red-400'
                        : 'border-white/5 bg-surface/50 hover:border-white/20 text-text2'
                    }`
                  }
                >
                  <div className="flex justify-between items-center w-full">
                    <span>A. Rereading highlight notes repeatedly</span>
                    {selectedOption === 'A' && <span className="font-bold">✗</span>}
                  </div>
                </button>

                <button
                  onClick={() => setSelectedOption('B')}
                  className={
                    `w-full text-left p-3 rounded-lg border text-xs transition-all duration-200 cursor-pointer ${
                      selectedOption === 'B'
                        ? 'border-emerald-500 bg-emerald-950/10 text-emerald-400 font-semibold shadow-lg shadow-emerald-500/5'
                        : 'border-white/5 bg-surface/50 hover:border-white/20 text-text2'
                    }`
                  }
                >
                  <div className="flex justify-between items-center w-full">
                    <span>B. Active recall & practice testing</span>
                    {selectedOption === 'B' && <span className="font-bold">✓</span>}
                  </div>
                </button>
              </div>

              {selectedOption === 'A' && (
                <div className="text-[10px] text-red-400 text-left bg-red-950/10 border border-red-500/10 p-2 rounded animate-fadeIn">
                  Rereading is passive studying. Try Option B for active recall!
                </div>
              )}
              {selectedOption === 'B' && (
                <div className="text-[10px] text-emerald-400 text-left bg-emerald-950/10 border border-emerald-500/10 p-2 rounded animate-scaleUp">
                  Correct! Testing retrieve path reinforces long-term consolidation.
                </div>
              )}
            </div>
          </div>
        );

      case 4:
        return (
          <div className="flex flex-col md:flex-row items-center gap-8 animate-fadeIn">
            <div className="flex-1 text-left">
              <div className="inline-flex items-center gap-2 bg-primary-hover/10 border border-primary/20 px-2.5 py-1 rounded-full mb-3">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"/>
                <span className="text-[10px] uppercase font-bold text-primary tracking-wider">Certificates</span>
              </div>
              <h3 className="text-2xl font-extrabold text-text1 leading-snug">
                Earn Verifiable Credentials
              </h3>
              <p className="text-text2 text-sm mt-3">
                Complete all requirements to generate an organization-branded PDF certificate. Anyone can verify its authenticity using the public verification URL or QR code.
              </p>
              <p className="text-text3 text-xs mt-2">
                👇 Hover your mouse or finger over the certificate below to see it shine!
              </p>
            </div>

            <div className="w-full md:w-[320px] flex flex-shrink-0 justify-center items-center">
              <div
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                className="relative w-full max-w-[280px] aspect-[1.4/1] rounded-xl border border-amber-500/30 bg-gradient-to-br from-zinc-900 to-black p-4 flex flex-col justify-between shadow-[0_15px_35px_rgba(245,158,11,0.15)] overflow-hidden cursor-pointer select-none transition-transform duration-100 ease-out"
                style={{
                  transform: `perspective(600px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`,
                }}
              >
                {/* Golden shimmering glow sweep */}
                <div className="absolute inset-0 bg-gradient-to-r from-transparent via-amber-400/10 to-transparent -translate-x-full hover:animate-shimmer pointer-events-none"/>

                {/* Card Border frame */}
                <div className="absolute inset-1.5 border border-amber-500/10 rounded-lg pointer-events-none"/>

                <div className="flex justify-between items-start">
                  <div className="flex flex-col text-left">
                    <span className="text-[7px] uppercase font-mono font-bold text-amber-500 tracking-widest">Certificate of Merit</span>
                    <span className="text-[10px] font-extrabold text-text1 mt-0.5 tracking-tight">VERIFIED CREDENTIAL</span>
                  </div>
                  <SafetyCertificateOutlined className="text-xl text-amber-500"/>
                </div>

                <div className="my-3 text-center">
                  <span className="text-[7px] text-text3 font-semibold block uppercase">This is successfully awarded to</span>
                  <span className="text-sm font-extrabold text-text1 border-b border-white/10 pb-0.5 inline-block px-3 mt-1.5 max-w-[220px] truncate">
                    {user?.name || 'Jane Doe'}
                  </span>
                </div>

                <div className="flex justify-between items-end border-t border-white/5 pt-2">
                  <div className="flex flex-col text-left">
                    <span className="text-[6px] text-text3 uppercase font-mono">Verify Code</span>
                    <span className="text-[8px] font-mono text-amber-500/80 font-semibold">LMS-2026-X79Z</span>
                  </div>
                  <div className="h-6 w-6 bg-white/10 rounded border border-white/10 flex items-center justify-center flex-shrink-0">
                    {/* Simulated QR Code representation */}
                    <div className="grid grid-cols-3 gap-0.5 p-0.5 w-full h-full">
                      <div className="bg-text1"/><div className="bg-transparent"/><div className="bg-text1"/>
                      <div className="bg-transparent"/><div className="bg-text1"/><div className="bg-transparent"/>
                      <div className="bg-text1"/><div className="bg-transparent"/><div className="bg-text1"/>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center px-4 bg-black/75 backdrop-blur-md transition-opacity duration-300">
      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes scaleUp {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        @keyframes shimmer {
          0% { transform: translateX(-150%); }
          50% { transform: translateX(150%); }
          100% { transform: translateX(150%); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .animate-scaleUp {
          animation: scaleUp 0.3s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
        }
        .hover\\:animate-shimmer:hover {
          animation: shimmer 2.2s infinite ease-in-out;
        }
      `}</style>

      <div className="relative w-full max-w-3xl bg-surface border border-white/10 rounded-3xl shadow-[0_25px_60px_-15px_rgba(0,0,0,0.8)] overflow-hidden">
        {/* Top-right floating close button */}
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-text3 hover:text-text1 hover:bg-surface3/40 rounded-full h-8 w-8 flex items-center justify-center transition-all duration-200 border-0 cursor-pointer z-55"
        >
          <CloseOutlined className="text-sm" />
        </button>

        {/* Diagonal glowing backdrop effect inside modal */}
        <div className="absolute top-0 left-0 w-80 h-80 bg-primary/5 rounded-full filter blur-[80px] pointer-events-none" />
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-accent/5 rounded-full filter blur-[80px] pointer-events-none" />

        {/* Main interactive sliding window */}
        <div className="px-6 py-10 md:px-12 md:py-16 min-h-[380px] flex items-center justify-center">
          {renderSlideContent()}
        </div>

        {/* Control Footer */}
        <div className="border-t border-white/5 px-6 py-5 md:px-12 flex items-center justify-between bg-surface2/50 backdrop-blur-md">
          {/* Progress dots indicator */}
          <div className="flex gap-2">
            {[0, 1, 2, 3, 4].map((idx) => (
              <button
                key={idx}
                onClick={() => setCurrentSlide(idx)}
                className={
                  `h-2 rounded-full transition-all duration-300 border-0 p-0 cursor-pointer ${
                    currentSlide === idx ? 'w-6 bg-primary' : 'w-2 bg-white/20 hover:bg-white/40'
                  }`
                }
              />
            ))}
          </div>

          {/* Action buttons */}
          <div className="flex gap-2.5">
            {currentSlide > 0 && (
              <Button
                type="text"
                icon={<LeftOutlined />}
                onClick={handleBack}
                className="text-text2 hover:text-text1 hover:bg-white/5 border border-white/5 font-semibold text-xs flex items-center gap-1 px-3"
              >
                Back
              </Button>
            )}
            
            <Button
              type="text"
              onClick={onClose}
              className="text-text3 hover:text-text2 font-semibold text-xs border-0 bg-transparent hover:bg-transparent"
            >
              Skip Tour
            </Button>

            <Button
              type="primary"
              onClick={handleNext}
              className="px-5 font-bold flex items-center gap-1 text-xs border-0 bg-primary text-dark hover:bg-primary-hover"
            >
              <span>{currentSlide === 4 ? 'Let\'s Learn!' : 'Next'}</span>
              {currentSlide < 4 && <RightOutlined className="text-[10px]" />}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StudentOnboardingTour;
