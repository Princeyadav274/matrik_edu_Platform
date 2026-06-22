import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  Video, Sparkles, Star, Clock, BookOpen, ChevronLeft, ChevronRight, Play, Heart, Bell, Eye, Users, Shield, LogOut, Wallet, Search, ArrowRight, Milestone, SlidersHorizontal, ChevronDown, ChevronUp
} from 'lucide-react';
import './LandingPage.css';

export default function LandingPage() {
  const navigate = useNavigate();
  const { courses, mentors, mentorships, isAuthenticated, currentUser, openSignIn, openSignUp, startCourseTrial } = useApp();
  
  useEffect(() => {
    if (isAuthenticated && currentUser) {
      if (currentUser.role === 'Admin') {
        navigate('/admin-approvals');
      } else if (currentUser.role === 'Tutor') {
        navigate('/tutor-portal');
      } else if (currentUser.role === 'Project Mentor') {
        navigate('/mentor-portal');
      }
    }
  }, [isAuthenticated, currentUser, navigate]);

  const [activeTab, setActiveTab] = useState('All');
  const [isDashboardCollapsed, setIsDashboardCollapsed] = useState(() => {
    const saved = localStorage.getItem('matrik_dashboard_collapsed');
    return saved === 'true';
  });
  const [activeSlide, setActiveSlide] = useState(0);
  const [activities, setActivities] = useState([
    {
      id: 1,
      user: 'Amit K.',
      action: 'enrolled in',
      item: 'Full Stack React & Node Masterclass',
      price: '$49',
      status: 'Enrolled just now'
    },
    {
      id: 2,
      user: 'Sarah Jen.',
      action: 'booked personal tuition with',
      item: 'David Miller (Vercel)',
      price: '$60/hr',
      status: 'Booked 2 mins ago'
    },
    {
      id: 3,
      user: 'Zoe L.',
      action: 'submitted project review request to',
      item: 'Elena Rostova (Spotify)',
      price: '$49',
      status: 'Submitted 5 mins ago'
    }
  ]);

  const slides = [
    {
      id: 0,
      title: "Build in-demand skills",
      subtitle: "Get access to modular courses and personal tutoring from real-world experts with one subscription.",
      buttonText: "Get Personal Plan",
      image: "https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?auto=format&fit=crop&q=80&w=600",
      bgClass: "slide-yellow",
      action: () => isAuthenticated ? navigate("/explore") : openSignUp()
    },
    {
      id: 1,
      title: "Turn learning into credentials",
      subtitle: "Achieve your project goals with practice tests, project reviews, and design critiques from tech leads.",
      buttonText: "Save Now",
      image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=600",
      bgClass: "slide-lavender",
      action: () => isAuthenticated ? navigate("/showcase") : openSignIn()
    }
  ];

  useEffect(() => {
    const users = ['Priya S.', 'Michael T.', 'Zoe L.', 'Kenji O.', 'Ravi P.', 'Ananya R.'];
    const actions = [
      { action: 'enrolled in', item: 'Full Stack React & Node Masterclass', price: '$49' },
      { action: 'enrolled in', item: 'Advanced System Design for Scale', price: '$79' },
      { action: 'booked personal tuition with', item: 'David Miller (Vercel)', price: '$60/hr' },
      { action: 'booked personal tuition with', item: 'Sarah Jenkins (Microsoft)', price: '$50/hr' },
      { action: 'submitted project review request to', item: 'Elena Rostova (Spotify)', price: '$49' }
    ];

    const interval = setInterval(() => {
      const randomAction = actions[Math.floor(Math.random() * actions.length)];
      const randomUser = users[Math.floor(Math.random() * users.length)];
      const newActivity = {
        id: Date.now(),
        user: randomUser,
        action: randomAction.action,
        item: randomAction.item,
        price: randomAction.price,
        status: 'Just now'
      };
      setActivities(prev => [newActivity, prev[0], prev[1]]);
    }, 4500);

    return () => clearInterval(interval);
  }, []);

  const filteredCourses = !courses || courses.length === 0 ? [] :
    activeTab === 'All' ? courses :
    activeTab === 'WebDev' ? courses.filter(c => c.title.toLowerCase().includes('react') || c.title.toLowerCase().includes('css') || c.title.toLowerCase().includes('node')) :
    activeTab === 'SysDesign' ? courses.filter(c => c.title.toLowerCase().includes('system') || c.title.toLowerCase().includes('scale')) :
    activeTab === 'Live' ? courses.filter(c => c.type === 'live') : courses;

  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    for (let i = 0; i < 5; i++) {
      stars.push(
        <Star
          key={i}
          size={14}
          className={i < fullStars ? "star-icon filled" : "star-icon"}
          fill={i < fullStars ? "var(--accent-orange)" : "none"}
        />
      );
    }
    return stars;
  };

  const getTrialStatus = (courseId) => {
    if (!currentUser?.trials) return { status: 'none' };
    const trial = currentUser.trials.find(t => t.courseId === courseId || t.courseId === String(courseId));
    if (!trial) return { status: 'none' };
    const startDate = new Date(trial.startDate);
    const hoursElapsed = (new Date() - startDate) / (1000 * 60 * 60);
    if (hoursElapsed < 72) {
      return { status: 'active', hoursLeft: Math.ceil(72 - hoursElapsed) };
    } else {
      return { status: 'expired' };
    }
  };

  const getCourseProgress = (course) => {
    if (!course.modules || course.modules.length === 0) return 0;
    const completedCount = course.modules.filter(m => m.completed).length;
    return Math.round((completedCount / course.modules.length) * 100);
  };

  const userCourses = courses.filter(course => {
    const trialStatus = getTrialStatus(course._id || course.id);
    const isTrial = trialStatus.status === 'active' || trialStatus.status === 'expired';
    const isRegistered = course.registered === true;
    const hasCompletedModules = course.modules && course.modules.some(m => m.completed);
    return isTrial || isRegistered || hasCompletedModules;
  });

  const ongoingCourses = userCourses.filter(c => getCourseProgress(c) < 100);
  const completedCourses = userCourses.filter(c => getCourseProgress(c) === 100);
  const availableToStart = courses.filter(c => !userCourses.some(uc => String(uc._id || uc.id) === String(c._id || c.id)));

  const handleStartCourse = async (courseId) => {
    const trialStatus = getTrialStatus(courseId);
    if (trialStatus.status === 'none') {
      await startCourseTrial(courseId);
    }
    navigate(`/classroom?courseId=${courseId}`);
  };

  return (
    <div className="landing-container animate-fade-in">
      {isAuthenticated && currentUser ? (
        <section className="landing-carousel-banner" style={{ marginBottom: '2.5rem' }}>
          <div className="carousel-slide slide-lavender" style={{ height: 'auto', display: 'block', padding: '2.5rem', border: '1px solid var(--border)', boxShadow: 'var(--shadow-lg), var(--shadow-glow)' }}>
            <div className="slide-abstract-shapes" style={{ opacity: 0.4 }}>
              <div className="abstract-blob" style={{ right: '10%', top: '10%' }}></div>
              <div className="abstract-stripes" style={{ left: '60%', top: '5%' }}></div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: isDashboardCollapsed ? '0' : '2rem', position: 'relative', zIndex: 10 }}>
              <div>
                <h1 className="gradient-text" style={{ fontSize: '2.25rem', fontWeight: '800', margin: 0, letterSpacing: '-0.025em' }}>
                  My Learning ({currentUser.name})
                </h1>
                {!isDashboardCollapsed && (
                  <p style={{ color: 'var(--text-secondary)', margin: '0.25rem 0 0 0', fontSize: '0.95rem' }}>
                    Track your active courses, ongoing builds, and professional mentorship.
                  </p>
                )}
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
                <span className="badge badge-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}>
                  {currentUser.subscriptionStatus || 'Premium'} Member
                </span>
                <button
                  onClick={() => {
                    const next = !isDashboardCollapsed;
                    setIsDashboardCollapsed(next);
                    localStorage.setItem('matrik_dashboard_collapsed', String(next));
                  }}
                  className="btn btn-outline"
                  style={{
                    padding: '0.4rem 0.75rem',
                    borderRadius: '6px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.35rem',
                    fontSize: '0.8rem',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid var(--border)'
                  }}
                  title={isDashboardCollapsed ? "Expand Panel" : "Collapse Panel"}
                >
                  {isDashboardCollapsed ? <ChevronDown size={14} /> : <ChevronUp size={14} />}
                  <span>{isDashboardCollapsed ? "Open" : "Shrink"}</span>
                </button>
              </div>
            </div>

            {!isDashboardCollapsed && (
              <>
                <div className="student-dashboard-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '2rem', marginTop: '1rem', position: 'relative', zIndex: 10 }}>
                  {/* Left Column: Course Progress */}
                  <div className="dashboard-card glass" style={{ padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
                      📚 Course Learning
                    </h3>
                    
                    {/* 1. Currently Going On Section */}
                    <div style={{ marginBottom: '1.5rem' }}>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                        <span className="live-pulse" style={{ width: '8px', height: '8px', display: 'inline-block' }}></span> Currently Going On
                      </h4>
                      
                      {ongoingCourses.length === 0 ? (
                        <div style={{ padding: '0.75rem', background: 'var(--border-light)', borderRadius: '8px', marginBottom: '1rem' }}>
                          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1rem', lineHeight: '1.4' }}>
                            No active courses. Start one of our certified courses to begin:
                          </p>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                            {availableToStart.slice(0, 2).map(course => (
                              <div key={course._id || course.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0.75rem', background: 'var(--border-light)', borderRadius: '6px' }}>
                                <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-primary)' }}>{course.title}</span>
                                <button className="btn btn-primary btn-xs" onClick={() => handleStartCourse(course._id || course.id)} style={{ borderRadius: '4px', fontSize: '0.75rem', padding: '0.25rem 0.6rem' }}>
                                  Start Learning
                                </button>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                          {ongoingCourses.map(course => {
                            const progress = getCourseProgress(course);
                            return (
                              <div key={course._id || course.id} style={{ borderBottom: '1px solid var(--border-light)', paddingBottom: '1rem' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                                  <span style={{ fontSize: '0.9rem', fontWeight: '600', color: 'var(--text-primary)' }}>{course.title}</span>
                                  <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--primary)' }}>
                                    {progress}%
                                  </span>
                                </div>
                                
                                {/* Coursera-style Progress Bar */}
                                <div style={{ width: '100%', height: '8px', background: 'var(--border-light)', borderRadius: '4px', overflow: 'hidden', position: 'relative' }}>
                                  <div style={{ width: `${progress}%`, height: '100%', background: 'linear-gradient(90deg, var(--primary) 0%, var(--secondary) 100%)', borderRadius: '4px', transition: 'width 0.4s ease' }}></div>
                                </div>

                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.75rem' }}>
                                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>In Progress</span>
                                  <button className="btn btn-primary btn-xs" onClick={() => navigate(`/classroom?courseId=${course._id || course.id}`)} style={{ padding: '0.25rem 0.6rem', fontSize: '0.75rem', borderRadius: '4px' }}>
                                    Resume Learning →
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* 2. Completed Courses Section */}
                    <div>
                      <h4 style={{ fontSize: '0.95rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                        🏆 Completed Courses
                      </h4>
                      
                      {completedCourses.length === 0 ? (
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', fontStyle: 'italic', paddingLeft: '0.5rem' }}>
                          No completed courses yet. Work through modules to earn certificates!
                        </p>
                      ) : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                          {completedCourses.map(course => (
                            <div key={course._id || course.id} style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', background: 'rgba(16, 185, 129, 0.03)', border: '1px solid rgba(16, 185, 129, 0.1)', padding: '0.75rem', borderRadius: '8px' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '0.88rem', fontWeight: '600', color: 'var(--text-primary)' }}>{course.title}</span>
                                <span style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--accent)', display: 'flex', alignItems: 'center', gap: '0.2rem' }}>
                                  ✓ Completed
                                </span>
                              </div>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.25rem' }}>
                                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Certified Course</span>
                                <button className="btn btn-outline btn-xs" style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem', borderRadius: '4px' }}>
                                  Download Certificate
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Column: Ongoing Projects */}
                  <div className="dashboard-card glass" style={{ padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--border-light)' }}>
                    <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-primary)', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.5rem' }}>
                      🚀 My Projects Going On
                    </h3>

                    {(!mentorships || mentorships.length === 0) ? (
                      <div style={{ textAlign: 'center', padding: '1.5rem' }}>
                        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1.25rem', lineHeight: '1.4' }}>
                          No active project builds. Get 1-on-1 mentorship to start building.
                        </p>
                        <button className="btn btn-primary btn-sm" onClick={() => navigate('/mentorship')} style={{ borderRadius: '6px' }}>
                          Find a Mentor
                        </button>
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {mentorships.map(m => (
                          <div key={m._id} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', borderBottom: '1px solid var(--border-light)', paddingBottom: '0.75rem' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <span style={{ fontSize: '0.9rem', fontWeight: '600', color: 'var(--text-primary)' }}>{m.projectTitle}</span>
                              <span className="badge badge-outline" style={{ fontSize: '0.75rem' }}>{m.progress}% Built</span>
                            </div>
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                              {m.projectDescription}
                            </p>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.25rem' }}>
                              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Mentor: {m.mentor?.name}</span>
                              <button className="btn btn-outline btn-xs" onClick={() => navigate('/mentorship')} style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem', borderRadius: '4px' }}>
                                Open Kanban Workspace →
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* List of Industry Experts section */}
                <div style={{ marginTop: '2.5rem', position: 'relative', zIndex: 10 }}>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: '800', marginBottom: '1rem', color: 'var(--text-primary)' }}>
                    🎯 Get 1-on-1 Project Mentorship (Industry Experts)
                  </h3>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '1.25rem' }}>
                    {mentors && mentors.slice(0, 3).map(mentor => (
                      <div key={mentor.id || mentor._id} className="glass" style={{ padding: '1.25rem', borderRadius: '12px', display: 'flex', flexDirection: 'column', gap: '0.75rem', border: '1px solid var(--border-light)' }}>
                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                          <img src={mentor.avatar} alt={mentor.name} style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover', border: '1px solid var(--primary)' }} />
                          <div>
                            <h4 style={{ margin: 0, fontSize: '0.95rem', fontWeight: '700', color: 'var(--text-primary)' }}>{mentor.name}</h4>
                            <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-secondary)' }}>{mentor.role}</p>
                          </div>
                        </div>
                        <div style={{ display: 'flex', gap: '0.35rem', flexWrap: 'wrap' }}>
                          {mentor.skills.map((s, idx) => (
                            <span key={idx} style={{ fontSize: '0.7rem', padding: '0.15rem 0.4rem', borderRadius: '4px', background: 'var(--border-light)', color: 'var(--text-secondary)', border: '1px solid var(--border-light)' }}>
                              {s}
                            </span>
                          ))}
                        </div>
                        <button className="btn btn-primary btn-sm" onClick={() => navigate(`/mentor-profile/${mentor.id || mentor._id}`)} style={{ width: '100%', marginTop: 'auto', borderRadius: '6px', fontSize: '0.8rem', padding: '0.4rem' }}>
                          Get Mentorship
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </section>
      ) : (
        <section className="landing-carousel-banner">
          <div className={`carousel-slide ${slides[activeSlide].bgClass}`}>
            <div className="slide-image-wrapper">
              <img src={slides[activeSlide].image} alt="Student" className="student-face-img" />
            </div>
            <div className="slide-text-card glass animate-fade-in" key={activeSlide}>
              <h2>{slides[activeSlide].title}</h2>
              <p>{slides[activeSlide].subtitle}</p>
              <button className="btn btn-primary slider-action-btn" onClick={slides[activeSlide].action}>
                {slides[activeSlide].buttonText}
              </button>
            </div>
            <div className="slide-abstract-shapes">
              <div className="abstract-blob"></div>
              <div className="abstract-stripes"></div>
            </div>
            <button className="slider-arrow prev" onClick={() => setActiveSlide(prev => prev === 0 ? slides.length - 1 : prev - 1)} title="Previous slide">
              ‹
            </button>
            <button className="slider-arrow next" onClick={() => setActiveSlide(prev => prev === slides.length - 1 ? 0 : prev + 1)} title="Next slide">
              ›
            </button>
          </div>
          <div className="carousel-indicators">
            {slides.map((slide, idx) => (
              <button
                key={idx}
                className={`indicator-dot-btn ${activeSlide === idx ? 'active' : ''}`}
                onClick={() => setActiveSlide(idx)}
                title={`Go to slide ${idx + 1}`}
              />
            ))}
          </div>
        </section>
      )}

      <section className="udemy-features-section" style={{ padding: '3rem 0' }}>
        <h2 className="features-section-title" style={{ fontSize: '1.5rem', fontWeight: '800', textAlign: 'left', marginBottom: '1.5rem' }}>
          Top categories
        </h2>
        <div className="features-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1rem' }}>
          {[
            { title: 'Development', icon: BookOpen, path: '/explore?category=Development' },
            { title: 'Business', icon: Milestone, path: '/explore?category=Business' },
            { title: 'IT & Software', icon: SlidersHorizontal, path: '/explore?category=IT' },
            { title: 'Design', icon: Sparkles, path: '/explore?category=Design' },
            { title: 'Marketing', icon: Star, path: '/explore?category=Marketing' },
            { title: 'Personal Development', icon: Users, path: '/explore?category=Personal' }
          ].map((cat, idx) => {
            const IconComponent = cat.icon;
            return (
              <div 
                key={idx}
                className="feature-graphic-card glass glass-hover" 
                onClick={() => navigate(cat.path)} 
                style={{ 
                  cursor: 'pointer', 
                  padding: '1rem 1.25rem', 
                  display: 'flex', 
                  flexDirection: 'row', 
                  alignItems: 'center', 
                  gap: '1rem', 
                  border: '1px solid var(--border)', 
                  borderRadius: '8px', 
                  background: 'var(--bg-surface)', 
                  transition: 'all 0.2s',
                  height: 'auto'
                }}
              >
                <div style={{ 
                  width: '40px', 
                  height: '40px', 
                  background: 'var(--badge-primary-bg)', 
                  color: 'var(--primary)', 
                  display: 'flex', 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  borderRadius: '6px',
                  flexShrink: 0
                }}>
                  <IconComponent size={20} />
                </div>
                <h3 style={{ 
                  fontSize: '0.9rem', 
                  fontWeight: '700', 
                  textAlign: 'left', 
                  margin: '0', 
                  color: 'var(--text-primary)',
                  lineHeight: '1.2' 
                }}>
                  {cat.title}
                </h3>
              </div>
            );
          })}
        </div>
      </section>

      <section className="partner-showcase-section">
        <p className="partner-title">LEARN FROM MENTORS WORKING AT TOP LEADING COMPANIES</p>
        <div className="partner-logos-container">
          <div className="partner-logo" title="Google">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12.24 10.285V13.4h6.887c-.275 1.565-1.88 4.604-6.887 4.604-4.33 0-7.859-3.578-7.859-8s3.529-8 7.859-8c2.46 0 4.105 1.025 5.047 1.926l2.427-2.334C18.155 2.103 15.429 1 12.24 1 5.922 1 1 5.922 1 12s4.922 11 11.24 11c6.596 0 11-4.633 11-11.218 0-.756-.082-1.334-.183-1.782H12.24z" />
            </svg>
            <span>Google</span>
          </div>
          <div className="partner-logo" title="Microsoft">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M0 0h11.4v11.4H0V0zm12.6 0H24v11.4H12.6V0zM0 12.6h11.4V24H0V12.6zm12.6 0H24V24H12.6V12.6z" />
            </svg>
            <span>Microsoft</span>
          </div>
          <div className="partner-logo" title="Meta">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M22.5 10.5c-.3-1.5-1.2-2.8-2.6-3.6-1.4-.8-3.1-1.1-4.7-.7-1.3.3-2.5 1-3.2 2-.7-1-1.9-1.7-3.2-2-1.6-.4-3.3-.1-4.7.7-1.4.8-2.3 2.1-2.6 3.6-.3 1.6 0 3.3.9 4.6.9 1.3 2.3 2.2 3.8 2.5 1.3.3 2.7.1 3.9-.5.7-.4 1.4-.9 1.9-1.5.5.6 1.2 1.1 1.9 1.5 1.2.6 2.6.8 3.9.5 1.5-.3 2.9-1.2 3.8-2.5.9-1.3 1.2-3 1-4.6zm-14.8 3.6c-.7.4-1.5.5-2.2.4-.8-.1-1.5-.5-2-1.1-.5-.6-.7-1.4-.5-2.2.2-.8.7-1.4 1.4-1.8.7-.4 1.5-.5 2.2-.4.8.1 1.5.5 2 1.1.5.6.7 1.4.5 2.2-.2.8-.7 1.4-1.4 1.8zm9.6 0c-.7-.4-1.2-1-1.4-1.8-.2-.8 0-1.6.5-2.2.5-.6 1.2-1 2-1.1.8-.1 1.6 0 2.2.4.7.4 1.2 1 1.4 1.8.2.8 0 1.6-.5 2.2-.5.6-1.2 1-2 1.1-.8.1-1.6 0-2.2-.4z" />
            </svg>
            <span>Meta</span>
          </div>
          <div className="partner-logo" title="Spotify">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0C5.372 0 0 5.372 0 12s5.372 12 12 12 12-5.372 12-12S18.628 0 12 0zm5.502 17.31c-.22.36-.688.478-1.048.258-2.9-1.772-6.55-2.172-10.85-1.188-.41.094-.822-.16-.916-.57-.094-.41.16-.822.57-.916 4.708-1.076 8.73-.615 11.986 1.378.36.22.478.688.258 1.048zm1.47-3.262c-.276.45-.863.593-1.313.317-3.318-2.04-8.377-2.632-12.3-1.442-.504.153-1.037-.137-1.19-.64-.153-.503.137-1.037.64-1.19 4.474-1.358 10.046-.703 13.846 1.636.45.276.593.863.317 1.313zm.126-3.41c-3.98-2.362-10.55-2.58-14.35-1.425-.61.185-1.25-.167-1.436-.777-.185-.61.168-1.25.777-1.435 4.37-1.327 11.61-1.077 16.2 1.646.55.327.73 1.037.4 1.587-.327.55-1.037.73-1.587.4z" />
            </svg>
            <span>Spotify</span>
          </div>
          <div className="partner-logo" title="Netflix">
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M16 0h4v24h-4V0zM4 0h4v24H4V0zm6 0h4v24h-4V0z" fill="none" />
              <path d="M5.998 0h3.504l8.5 24h-3.504z" />
            </svg>
            <span>Netflix</span>
          </div>
        </div>
      </section>

      {/* What We Offer / 3 Pillars Section */}
      {(!currentUser || currentUser.role === 'Student') && (
        <section className="pillars-section" style={{ marginTop: '2rem' }}>
          <div className="section-title-wrap">
            <h2 className="gradient-text" style={{ fontSize: '2.25rem', fontWeight: '800' }}>What We Offer</h2>
            <p style={{ marginTop: '0.25rem' }}>Accelerate your software engineering journey with our three core learning pillars.</p>
          </div>
          <div className="pillars-grid">
            <div className="pillar-card glass glass-hover" onClick={() => navigate('/explore')}>
              <div className="pillar-header">
                <div className="pillar-icon-wrapper bg-indigo-glow">
                  <BookOpen size={20} />
                </div>
                <span className="badge badge-primary">Learn</span>
              </div>
              <h3>Course Learning</h3>
              <p>Access high-quality modular video courses, recorded lectures, and live webinar streams. All courses are certified to validate your knowledge. Start with a 3-day free trial.</p>
              <span className="pillar-link">Browse Courses <ArrowRight size={14} /></span>
            </div>

            <div className="pillar-card glass glass-hover" onClick={() => navigate('/mentorship')}>
              <div className="pillar-header">
                <div className="pillar-icon-wrapper bg-purple-glow">
                  <Users size={20} />
                </div>
                <span className="badge badge-secondary">Build</span>
              </div>
              <h3>1-on-1 Mentorship on Project</h3>
              <p>Work with an industry mentor on your build. Define your project scope, track milestones on a shared Kanban, and get expert guidance.</p>
              <span className="pillar-link" style={{ color: '#a855f7' }}>Find a Mentor <ArrowRight size={14} /></span>
            </div>

            <div className="pillar-card glass glass-hover" onClick={() => navigate('/showcase')}>
              <div className="pillar-header">
                <div className="pillar-icon-wrapper bg-emerald-glow">
                  <Shield size={20} />
                </div>
                <span className="badge badge-accent">Review</span>
              </div>
              <h3>Project Review</h3>
              <p>Submit your active project directly to industry experts for review (not a standard codebase audit). Get feedback to see if any advancement or enhancement is necessary.</p>
              <span className="pillar-link" style={{ color: 'var(--accent)' }}>Request Review <ArrowRight size={14} /></span>
            </div>
          </div>
        </section>
      )}

      <section className="recommendations-section">
        <div className="section-header-left">
          <h2>A broad selection of programs & modular learning</h2>
          <p>Choose from live streams, modular courses, or book a dedicated mentor subscription.</p>
        </div>
        <div className="recommendations-tabs">
          <button className={`tab-btn ${activeTab === 'All' ? 'active' : ''}`} onClick={() => setActiveTab('All')}>
            All Courses
          </button>
          <button className={`tab-btn ${activeTab === 'WebDev' ? 'active' : ''}`} onClick={() => setActiveTab('WebDev')}>
            Web Development
          </button>
          <button className={`tab-btn ${activeTab === 'SysDesign' ? 'active' : ''}`} onClick={() => setActiveTab('SysDesign')}>
            System Design
          </button>
          <button className={`tab-btn ${activeTab === 'Live' ? 'active' : ''}`} onClick={() => setActiveTab('Live')}>
            Live Webinars
          </button>
        </div>
        
        {filteredCourses.length === 0 ? (
          <div className="empty-catalog glass">
            <BookOpen size={44} />
            <p>No courses matched in this category. Check other tabs or search above.</p>
          </div>
        ) : (
          <div className="udemy-courses-grid">
            {filteredCourses.map(course => {
              const originalPrice = (parseFloat(course.price.replace('$', '')) || 0) * 2 || 99;
              return (
                <div key={course._id || course.id} className="udemy-course-card glass" onClick={() => navigate('/explore')}>
                  <div className="card-image-wrap">
                    <img src={course.image} alt={course.title} />
                    <div className="card-badge-overlay">
                      {course.type === 'live' ? (
                        <span className="badge-pill live"><Video size={10} /> Live Webinar</span>
                      ) : (
                        <span className="badge-pill best"><Sparkles size={10} /> Modular</span>
                      )}
                    </div>
                  </div>
                  <div className="card-details">
                    <h4 className="course-card-title">{course.title}</h4>
                    <p className="course-card-instructor">{course.instructor}</p>
                    <div className="course-card-rating">
                      <span className="rating-score">{course.rating.toFixed(1)}</span>
                      <div className="stars-row">{renderStars(course.rating)}</div>
                      <span className="students-count">({course.studentsCount || 100})</span>
                    </div>
                    <div className="course-card-meta">
                      <span><Clock size={11} /> {course.duration || 'Self-paced'}</span>
                      <span>• 3-Day Trial</span>
                    </div>
                    <div className="course-card-price-row">
                      <span className="current-price">{course.price}</span>
                      <span className="original-price">${originalPrice}</span>
                      <span className="discount-tag">50% OFF</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {!isAuthenticated && (
        <section className="become-instructor-promo" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '3rem', padding: '4rem 2rem', alignItems: 'center', background: 'var(--bg-secondary)', border: '1px solid var(--border)', borderRadius: '0px', marginTop: '3rem' }}>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <img src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=400" alt="Instructor" style={{ width: '100%', maxWidth: '350px', objectFit: 'cover', border: '1px solid var(--border)', boxShadow: 'var(--shadow-md)' }} />
          </div>
          <div className="mentor-banner-left" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', textAlign: 'left' }}>
            <h2 style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--text-primary)' }}>Become an instructor</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '1rem', lineHeight: '1.6' }}>
              Instructors from around the world teach millions of learners on Matrik. We provide the tools and platform to teach what you love. Join our global community today.
            </p>
            <button className="btn btn-primary" onClick={() => navigate('/guide/tutor')} style={{ width: 'fit-content', padding: '0.75rem 1.5rem', borderRadius: '0px', background: 'var(--secondary)', color: '#fff', fontWeight: '700', border: '1px solid var(--secondary)' }}>
              Start teaching today
            </button>
          </div>
        </section>
      )}
    </div>
  );
}