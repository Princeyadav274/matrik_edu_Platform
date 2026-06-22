import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Home, 
  BookOpen, 
  HelpCircle, 
  Video, 
  Wallet, 
  Settings, 
  LogOut,
  Moon,
  Sun,
  Eye,
  FileText,
  CheckCircle,
  Clock,
  Send,
  Award,
  Briefcase,
  Code,
  Globe,
  AlertCircle,
  Lock,
  GraduationCap,
  Upload,
  Plus,
  X,
  Image,
  DollarSign,
  Calendar,
  Users
} from 'lucide-react';
import { useApp } from '../context/AppContext';

// Import components
import TutorStats from '../components/tutor/TutorStats';
import CourseList from '../components/tutor/CourseList';
import DoubtSolver from '../components/tutor/DoubtSolver';
import WebinarScheduler from '../components/tutor/WebinarScheduler';
import TutorEarnings from '../components/tutor/TutorEarnings';

import './MentorDashboard.css';

// Qualification levels config
const QUALIFICATION_LEVELS = [
  { key: '10th', label: '10th Standard', placeholder: 'Board Name, Percentage/CGPA' },
  { key: '12th', label: '12th Standard', placeholder: 'Board/Stream, Percentage/CGPA' },
  { key: 'graduation', label: 'Graduation', placeholder: 'University, Degree, Year' },
  { key: 'postGrad', label: 'Post-Graduation (Optional)', placeholder: 'University, Degree, Year', optional: true },
  { key: 'highest', label: 'Highest Qualification', placeholder: 'PhD / Certification / Other', optional: true }
];

export default function MentorDashboard() {
  const { theme, changeTheme, logout, currentUser, applyForMentor } = useApp();
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedTutorId, setSelectedTutorId] = useState(currentUser?._id || 'tutor_1');
  const [tutorData, setTutorData] = useState(null);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Mentor application form state
  const [appForm, setAppForm] = useState({
    title: '',
    company: '',
    skills: '',
    experience: '',
    portfolio: '',
    experienceYears: '',
    experienceProof: null,
    experienceProofName: '',
    qualifications: QUALIFICATION_LEVELS.map(q => ({
      level: q.label,
      key: q.key,
      institution: '',
      score: '',
      year: '',
      proof: null,
      proofName: ''
    }))
  });
  const [appSubmitting, setAppSubmitting] = useState(false);
  const [appError, setAppError] = useState('');
  const [appSuccess, setAppSuccess] = useState(false);

  // Course creation state
  const [showCreateCourse, setShowCreateCourse] = useState(false);
  const [courseForm, setCourseForm] = useState({
    title: '',
    description: '',
    price: '',
    type: 'preposted',
    duration: '',
    scheduledAt: '',
    image: '',
    modules: [{ title: '', duration: '' }]
  });
  const [courseCreating, setCourseCreating] = useState(false);
  const [courseSuccess, setCourseSuccess] = useState('');

  const API_URL = 'http://localhost:5000/api';

  // Determine mentor status
  const mentorStatus = currentUser?.mentorStatus || 'Not Applied';
  const isApproved = mentorStatus === 'Approved';
  const isPending = mentorStatus === 'Pending';
  const isNotApplied = mentorStatus === 'Not Applied';

  // Auto-redirect to application tab for unapproved mentors
  useEffect(() => {
    if (!isApproved && activeTab !== 'application' && activeTab !== 'settings') {
      setActiveTab('application');
    }
  }, [mentorStatus]);

  const fetchTutorProfile = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/tutor/${selectedTutorId}`);
      const result = await res.json();
      if (result.success) {
        setTutorData(result.data);
      } else {
        setError(result.error);
      }

      const coursesRes = await fetch(`${API_URL}/tutor/${selectedTutorId}/courses`);
      const coursesResult = await coursesRes.json();
      if (coursesResult.success) {
        setCourses(coursesResult.data || []);
      }
    } catch (err) {
      setError('Could not connect to backend server. Make sure server is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser?._id) {
      setSelectedTutorId(currentUser._id);
    }
  }, [currentUser?._id]);

  useEffect(() => {
    fetchTutorProfile();
  }, [selectedTutorId]);

  // Handle file upload to base64
  const handleFileUpload = (file, callback) => {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setAppError('File size must be under 2MB');
      return;
    }
    callback(file.name);
  };

  // Handle application form submission
  const handleApplicationSubmit = async (e) => {
    e.preventDefault();
    setAppError('');
    setAppSuccess(false);

    if (!appForm.title.trim() || !appForm.skills.trim() || !appForm.experience.trim()) {
      setAppError('Please fill in all required fields (Title, Skills, and Experience).');
      return;
    }

    // Validate required qualifications (10th, 12th, graduation)
    const requiredQuals = appForm.qualifications.filter(q => !['postGrad', 'highest'].includes(q.key));
    const missingQual = requiredQuals.find(q => !q.institution.trim());
    if (missingQual) {
      setAppError(`Please fill in details for ${missingQual.level}.`);
      return;
    }

    if (!appForm.experienceYears || parseInt(appForm.experienceYears) < 0) {
      setAppError('Please enter your years of experience.');
      return;
    }

    setAppSubmitting(true);
    try {
      const submissionData = {
        title: appForm.title,
        company: appForm.company,
        skills: appForm.skills,
        experience: appForm.experience,
        portfolio: appForm.portfolio,
        experienceYears: parseInt(appForm.experienceYears),
        experienceProof: appForm.experienceProofName,
        qualifications: appForm.qualifications
          .filter(q => q.institution.trim())
          .map(q => ({
            level: q.level,
            institution: q.institution,
            score: q.score,
            year: q.year,
            proofName: q.proofName
          }))
      };

      const result = await applyForMentor(currentUser._id, submissionData);
      if (result.success) {
        setAppSuccess(true);
      } else {
        setAppError(result.error || 'Application failed. Please try again.');
      }
    } catch (err) {
      setAppError('Network error. Please try again.');
    } finally {
      setAppSubmitting(false);
    }
  };

  // Handle course creation
  const handleCreateCourse = async (e) => {
    e.preventDefault();
    if (!courseForm.title.trim() || !courseForm.description.trim()) return;

    setCourseCreating(true);
    try {
      const res = await fetch(`${API_URL}/tutor/${selectedTutorId}/courses/create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...courseForm,
          modules: courseForm.modules.filter(m => m.title.trim())
        })
      });
      const data = await res.json();
      if (data.success) {
        setCourseSuccess(data.course.type === 'live' ? '🎬 Live course scheduled! Recording will auto-save after session.' : '✅ Course created successfully!');
        setCourses(prev => [data.course, ...prev]);
        setTimeout(() => {
          setShowCreateCourse(false);
          setCourseSuccess('');
          setCourseForm({ title: '', description: '', price: '', type: 'preposted', duration: '', scheduledAt: '', image: '', modules: [{ title: '', duration: '' }] });
        }, 2000);
      }
    } catch (err) {
      console.error('Course creation error:', err);
    } finally {
      setCourseCreating(false);
    }
  };

  // Add/remove module in course form
  const addModule = () => setCourseForm(p => ({ ...p, modules: [...p.modules, { title: '', duration: '' }] }));
  const removeModule = (idx) => setCourseForm(p => ({ ...p, modules: p.modules.filter((_, i) => i !== idx) }));
  const updateModule = (idx, field, value) => {
    setCourseForm(p => ({
      ...p,
      modules: p.modules.map((m, i) => i === idx ? { ...m, [field]: value } : m)
    }));
  };

  // Update qualification field
  const updateQualification = (idx, field, value) => {
    setAppForm(prev => ({
      ...prev,
      qualifications: prev.qualifications.map((q, i) => i === idx ? { ...q, [field]: value } : q)
    }));
  };

  // Build menu items based on approval status
  const menuItems = [
    { id: 'application', label: 'Application', icon: FileText, always: true },
    ...(isApproved ? [
      { id: 'overview', label: 'Overview', icon: Home },
      { id: 'courses', label: 'My Courses', icon: BookOpen },
      { id: 'doubts', label: 'Doubt Solver', icon: HelpCircle },
      { id: 'webinar', label: 'Schedule Webinar', icon: Video },
      { id: 'earnings', label: 'Earnings', icon: Wallet },
    ] : []),
    { id: 'settings', label: 'Settings', icon: Settings, always: true }
  ];

  const getStatusBadge = () => {
    if (isApproved) return <span className="mentor-status-chip approved"><CheckCircle size={10} /> Approved</span>;
    if (isPending) return <span className="mentor-status-chip pending"><Clock size={10} /> Pending</span>;
    return <span className="mentor-status-chip not-applied"><AlertCircle size={10} /> Not Applied</span>;
  };

  // ========================
  // RENDER: Application Section
  // ========================
  const renderApplicationSection = () => {
    if (isApproved) {
      return (
        <div className="tutor-section-view">
          <div className="mentor-app-status-card approved-card glass">
            <div className="app-status-icon-wrapper approved-icon">
              <CheckCircle size={48} />
            </div>
            <h2 className="gradient-text" style={{ fontSize: '1.5rem', fontWeight: '800' }}>
              🎉 You're an Approved Mentor!
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '500px', lineHeight: '1.6' }}>
              Congratulations! You now have full access to create courses, manage doubt sessions, schedule webinars, and track your earnings.
            </p>
            <div className="approved-features-grid">
              <div className="approved-feature glass" onClick={() => setActiveTab('courses')}>
                <BookOpen size={24} className="feature-icon" />
                <span>Create Courses</span>
              </div>
              <div className="approved-feature glass" onClick={() => setActiveTab('doubts')}>
                <HelpCircle size={24} className="feature-icon" />
                <span>Solve Doubts</span>
              </div>
              <div className="approved-feature glass" onClick={() => setActiveTab('webinar')}>
                <Video size={24} className="feature-icon" />
                <span>Host Webinars</span>
              </div>
              <div className="approved-feature glass" onClick={() => setActiveTab('earnings')}>
                <Wallet size={24} className="feature-icon" />
                <span>View Earnings</span>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (isPending) {
      return (
        <div className="tutor-section-view">
          <div className="mentor-app-status-card pending-card glass">
            <div className="app-status-icon-wrapper pending-icon">
              <Clock size={48} />
            </div>
            <h2 className="gradient-text" style={{ fontSize: '1.5rem', fontWeight: '800' }}>
              Application Under Review
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', maxWidth: '500px', lineHeight: '1.6' }}>
              Your application has been submitted and is currently being reviewed by our admin team.
            </p>

            {currentUser?.mentorApplication && (
              <div className="submitted-app-preview glass">
                <h4 style={{ color: 'var(--text-primary)', marginBottom: '1rem', fontSize: '0.95rem', fontWeight: '700' }}>
                  📋 Your Submitted Application
                </h4>
                <div className="app-preview-grid">
                  <div className="app-preview-item">
                    <Briefcase size={14} />
                    <div>
                      <span className="preview-label">Title</span>
                      <span className="preview-value">{currentUser.mentorApplication.title}</span>
                    </div>
                  </div>
                  {currentUser.mentorApplication.experienceYears > 0 && (
                    <div className="app-preview-item">
                      <Clock size={14} />
                      <div>
                        <span className="preview-label">Experience</span>
                        <span className="preview-value">{currentUser.mentorApplication.experienceYears}+ years</span>
                      </div>
                    </div>
                  )}
                  <div className="app-preview-item">
                    <Code size={14} />
                    <div>
                      <span className="preview-label">Skills</span>
                      <span className="preview-value">
                        {Array.isArray(currentUser.mentorApplication.skills) 
                          ? currentUser.mentorApplication.skills.join(', ') 
                          : currentUser.mentorApplication.skills}
                      </span>
                    </div>
                  </div>
                  {currentUser.mentorApplication.qualifications?.length > 0 && (
                    <div className="app-preview-item">
                      <GraduationCap size={14} />
                      <div>
                        <span className="preview-label">Qualifications</span>
                        <span className="preview-value">
                          {currentUser.mentorApplication.qualifications.map(q => q.level).join(' → ')}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="pending-timeline">
              <div className="timeline-step completed">
                <div className="timeline-dot"></div>
                <span>Submitted</span>
              </div>
              <div className="timeline-connector active"></div>
              <div className="timeline-step active">
                <div className="timeline-dot pulse"></div>
                <span>Review</span>
              </div>
              <div className="timeline-connector"></div>
              <div className="timeline-step">
                <div className="timeline-dot"></div>
                <span>Interview</span>
              </div>
              <div className="timeline-connector"></div>
              <div className="timeline-step">
                <div className="timeline-dot"></div>
                <span>Teaching</span>
              </div>
            </div>
          </div>
        </div>
      );
    }

    // NOT APPLIED — enhanced application form
    return (
      <div className="tutor-section-view">
        <div className="mentor-application-container">
          <div className="app-hero-section glass">
            <div className="app-hero-content">
              <h2 className="gradient-text" style={{ fontSize: '1.75rem', fontWeight: '800' }}>
                Become a Mentor
              </h2>
              <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: '1.6', maxWidth: '500px' }}>
                Share your expertise and earn by mentoring students worldwide. 
                Fill out your qualifications and experience below.
              </p>
            </div>
            <div className="app-hero-badges">
              <div className="hero-badge glass">
                <BookOpen size={18} />
                <span>Create & Sell Courses</span>
              </div>
              <div className="hero-badge glass">
                <Video size={18} />
                <span>Host Live Webinars</span>
              </div>
              <div className="hero-badge glass">
                <Wallet size={18} />
                <span>Earn Revenue</span>
              </div>
            </div>
          </div>

          <form className="mentor-app-form glass" onSubmit={handleApplicationSubmit}>
            <h3 style={{ color: 'var(--text-primary)', fontSize: '1.15rem', fontWeight: '700', marginBottom: '1.5rem' }}>
              📝 Mentor Application Form
            </h3>

            {appError && (
              <div className="app-error-banner">
                <AlertCircle size={14} />
                {appError}
              </div>
            )}

            {appSuccess && (
              <div className="app-success-banner">
                <CheckCircle size={14} />
                Application submitted successfully! It is now under review.
              </div>
            )}

            {/* Professional Info */}
            <div className="app-form-section-title">
              <Briefcase size={16} />
              <span>Professional Information</span>
            </div>
            <div className="app-form-grid">
              <div className="form-group">
                <label className="form-label">
                  <Briefcase size={14} />
                  Professional Title <span className="required">*</span>
                </label>
                <input 
                  type="text" className="form-input"
                  placeholder="e.g., Senior Full Stack Developer"
                  value={appForm.title}
                  onChange={(e) => setAppForm(prev => ({ ...prev, title: e.target.value }))}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">
                  <Award size={14} />
                  Company / Organization
                </label>
                <input 
                  type="text" className="form-input"
                  placeholder="e.g., Google, Microsoft, Freelance"
                  value={appForm.company}
                  onChange={(e) => setAppForm(prev => ({ ...prev, company: e.target.value }))}
                />
              </div>
              <div className="form-group full-width">
                <label className="form-label">
                  <Code size={14} />
                  Skills & Expertise <span className="required">*</span>
                </label>
                <input 
                  type="text" className="form-input"
                  placeholder="e.g., React, Node.js, Python, System Design (comma separated)"
                  value={appForm.skills}
                  onChange={(e) => setAppForm(prev => ({ ...prev, skills: e.target.value }))}
                  required
                />
              </div>
              <div className="form-group full-width">
                <label className="form-label">
                  <Globe size={14} />
                  Portfolio / LinkedIn URL
                </label>
                <input 
                  type="url" className="form-input"
                  placeholder="https://linkedin.com/in/yourprofile"
                  value={appForm.portfolio}
                  onChange={(e) => setAppForm(prev => ({ ...prev, portfolio: e.target.value }))}
                />
              </div>
            </div>

            {/* Qualifications */}
            <div className="app-form-section-title" style={{ marginTop: '2rem' }}>
              <GraduationCap size={16} />
              <span>Educational Qualifications</span>
            </div>
            <div className="qualifications-form-list">
              {appForm.qualifications.map((qual, idx) => {
                const config = QUALIFICATION_LEVELS[idx];
                return (
                  <div key={qual.key} className="qualification-form-card glass">
                    <div className="qual-form-header">
                      <div className="qual-step-badge">{idx + 1}</div>
                      <div>
                        <h4>{config.label}</h4>
                        {config.optional && <span className="form-hint">Optional</span>}
                      </div>
                    </div>
                    <div className="qual-form-fields">
                      <div className="form-group">
                        <label className="form-label">Institution / Board {!config.optional && <span className="required">*</span>}</label>
                        <input 
                          type="text" className="form-input"
                          placeholder={config.placeholder}
                          value={qual.institution}
                          onChange={(e) => updateQualification(idx, 'institution', e.target.value)}
                          required={!config.optional}
                        />
                      </div>
                      <div className="qual-form-row">
                        <div className="form-group">
                          <label className="form-label">Score / CGPA</label>
                          <input 
                            type="text" className="form-input"
                            placeholder="e.g., 85% or 8.5 CGPA"
                            value={qual.score}
                            onChange={(e) => updateQualification(idx, 'score', e.target.value)}
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Year</label>
                          <input 
                            type="text" className="form-input"
                            placeholder="e.g., 2020"
                            value={qual.year}
                            onChange={(e) => updateQualification(idx, 'year', e.target.value)}
                          />
                        </div>
                      </div>
                      <div className="form-group">
                        <label className="form-label"><Upload size={12} /> Proof Document</label>
                        <div className="file-upload-zone">
                          <input 
                            type="file"
                            accept=".pdf,.jpg,.jpeg,.png"
                            id={`proof-${qual.key}`}
                            className="file-input-hidden"
                            onChange={(e) => {
                              const file = e.target.files[0];
                              if (file) handleFileUpload(file, (name) => updateQualification(idx, 'proofName', name));
                            }}
                          />
                          <label htmlFor={`proof-${qual.key}`} className="file-upload-label">
                            {qual.proofName ? (
                              <><CheckCircle size={14} className="text-green" /> {qual.proofName}</>
                            ) : (
                              <><Upload size={14} /> Upload Certificate (PDF/Image, max 2MB)</>
                            )}
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Experience */}
            <div className="app-form-section-title" style={{ marginTop: '2rem' }}>
              <Briefcase size={16} />
              <span>Professional Experience</span>
            </div>
            <div className="app-form-grid">
              <div className="form-group">
                <label className="form-label">
                  <Clock size={14} />
                  Years of Experience <span className="required">*</span>
                </label>
                <input 
                  type="number" className="form-input"
                  placeholder="e.g., 5"
                  min="0" max="50"
                  value={appForm.experienceYears}
                  onChange={(e) => setAppForm(prev => ({ ...prev, experienceYears: e.target.value }))}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label"><Upload size={14} /> Experience Proof</label>
                <div className="file-upload-zone">
                  <input 
                    type="file"
                    accept=".pdf,.jpg,.jpeg,.png"
                    id="exp-proof"
                    className="file-input-hidden"
                    onChange={(e) => {
                      const file = e.target.files[0];
                      if (file) handleFileUpload(file, (name) => setAppForm(prev => ({ ...prev, experienceProofName: name })));
                    }}
                  />
                  <label htmlFor="exp-proof" className="file-upload-label">
                    {appForm.experienceProofName ? (
                      <><CheckCircle size={14} className="text-green" /> {appForm.experienceProofName}</>
                    ) : (
                      <><Upload size={14} /> Upload Experience Letter</>
                    )}
                  </label>
                </div>
              </div>
              <div className="form-group full-width">
                <label className="form-label">
                  <FileText size={14} />
                  Describe Your Experience <span className="required">*</span>
                </label>
                <textarea 
                  className="form-input text-area-input"
                  placeholder="Describe your teaching/mentoring experience, courses taught, workshops conducted, etc."
                  value={appForm.experience}
                  onChange={(e) => setAppForm(prev => ({ ...prev, experience: e.target.value }))}
                  required
                  rows={4}
                />
              </div>
            </div>

            <div className="app-form-footer">
              <div className="app-form-note">
                <Lock size={12} />
                <span>Your application will be reviewed by our admin team. You may be contacted for an interview.</span>
              </div>
              <button 
                type="submit" className="btn btn-primary"
                disabled={appSubmitting}
                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.75rem 2rem' }}
              >
                {appSubmitting ? (
                  <><span className="btn-spinner"></span> Submitting...</>
                ) : (
                  <><Send size={16} /> Submit Application</>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  // ========================
  // RENDER: Course Creation Modal
  // ========================
  const renderCreateCourseModal = () => (
    <div className="booking-modal-overlay" onClick={() => setShowCreateCourse(false)}>
      <div className="create-course-modal glass" onClick={e => e.stopPropagation()}>
        <button className="modal-close-btn" onClick={() => setShowCreateCourse(false)}><X size={18} /></button>
        <h2 className="gradient-text" style={{ fontSize: '1.35rem', fontWeight: '800', marginBottom: '0.25rem' }}>
          Create New Course
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginBottom: '1.5rem' }}>
          Create a pre-recorded course or schedule a live session.
        </p>

        {courseSuccess ? (
          <div className="app-success-banner" style={{ justifyContent: 'center', padding: '1.5rem', fontSize: '1rem' }}>
            {courseSuccess}
          </div>
        ) : (
          <form onSubmit={handleCreateCourse}>
            {/* Course Type Toggle */}
            <div className="course-type-toggle">
              <button
                type="button"
                className={`type-toggle-btn ${courseForm.type === 'preposted' ? 'active' : ''}`}
                onClick={() => setCourseForm(p => ({ ...p, type: 'preposted' }))}
              >
                <BookOpen size={16} /> Pre-recorded
              </button>
              <button
                type="button"
                className={`type-toggle-btn ${courseForm.type === 'live' ? 'active' : ''}`}
                onClick={() => setCourseForm(p => ({ ...p, type: 'live' }))}
              >
                <Video size={16} /> Live Course
              </button>
            </div>

            {courseForm.type === 'live' && (
              <div className="live-course-notice">
                <Video size={14} />
                <span>Live session recording will be automatically saved to your course folder after the session ends.</span>
              </div>
            )}

            <div className="create-course-grid">
              <div className="form-group full-width">
                <label className="form-label">Course Title <span className="required">*</span></label>
                <input type="text" className="form-input" placeholder="e.g., Advanced React Patterns" value={courseForm.title} onChange={e => setCourseForm(p => ({ ...p, title: e.target.value }))} required />
              </div>
              <div className="form-group full-width">
                <label className="form-label">Description <span className="required">*</span></label>
                <textarea className="form-input" rows={3} placeholder="What will students learn?" value={courseForm.description} onChange={e => setCourseForm(p => ({ ...p, description: e.target.value }))} required />
              </div>
              <div className="form-group">
                <label className="form-label"><DollarSign size={12} /> Price</label>
                <input type="text" className="form-input" placeholder="e.g., $49 or Free" value={courseForm.price} onChange={e => setCourseForm(p => ({ ...p, price: e.target.value }))} />
              </div>
              <div className="form-group">
                <label className="form-label"><Clock size={12} /> Duration</label>
                <input type="text" className="form-input" placeholder="e.g., 12 hours" value={courseForm.duration} onChange={e => setCourseForm(p => ({ ...p, duration: e.target.value }))} />
              </div>
              {courseForm.type === 'live' && (
                <div className="form-group full-width">
                  <label className="form-label"><Calendar size={12} /> Schedule Date & Time</label>
                  <input type="text" className="form-input" placeholder="e.g., June 25, 2026 at 6:00 PM (IST)" value={courseForm.scheduledAt} onChange={e => setCourseForm(p => ({ ...p, scheduledAt: e.target.value }))} />
                </div>
              )}
              <div className="form-group full-width">
                <label className="form-label"><Image size={12} /> Thumbnail URL</label>
                <input type="url" className="form-input" placeholder="https://images.unsplash.com/..." value={courseForm.image} onChange={e => setCourseForm(p => ({ ...p, image: e.target.value }))} />
              </div>
            </div>

            {/* Modules */}
            <div style={{ marginTop: '1.25rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.75rem' }}>
                <label className="form-label" style={{ margin: 0 }}>
                  <BookOpen size={12} /> Course Modules
                </label>
                <button type="button" className="btn btn-outline btn-sm" onClick={addModule} style={{ display: 'flex', alignItems: 'center', gap: '0.3rem', padding: '0.3rem 0.6rem', fontSize: '0.72rem' }}>
                  <Plus size={12} /> Add Module
                </button>
              </div>
              {courseForm.modules.map((mod, idx) => (
                <div key={idx} className="module-form-row">
                  <input type="text" className="form-input" placeholder={`Module ${idx + 1} title`} value={mod.title} onChange={e => updateModule(idx, 'title', e.target.value)} style={{ flex: 2 }} />
                  <input type="text" className="form-input" placeholder="Duration" value={mod.duration} onChange={e => updateModule(idx, 'duration', e.target.value)} style={{ flex: 1 }} />
                  {courseForm.modules.length > 1 && (
                    <button type="button" className="module-remove-btn" onClick={() => removeModule(idx)}><X size={14} /></button>
                  )}
                </div>
              ))}
            </div>

            <button type="submit" className="btn btn-primary" disabled={courseCreating} style={{ width: '100%', marginTop: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
              {courseCreating ? <><span className="btn-spinner"></span> Creating...</> : <><Plus size={16} /> Create Course</>}
            </button>
          </form>
        )}
      </div>
    </div>
  );

  // ========================
  // RENDER: Active Section
  // ========================
  const renderActiveSection = () => {
    switch (activeTab) {
      case 'application':
        return renderApplicationSection();
      case 'overview':
        if (!isApproved) return renderLockedSection('Overview');
        return (
          <div className="tutor-section-view">
            <TutorStats stats={tutorData?.stats} loading={loading} />
            <div style={{ marginTop: '2rem' }}>
              <h3 className="gradient-text" style={{ fontSize: '1.25rem', marginBottom: '1rem', fontWeight: '700' }}>Active Courses</h3>
              <CourseList courses={courses} loading={loading} />
            </div>
          </div>
        );
      case 'courses':
        if (!isApproved) return renderLockedSection('My Courses');
        return (
          <div className="tutor-section-view">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <h3 className="gradient-text" style={{ fontSize: '1.25rem', fontWeight: '700', margin: 0 }}>Your Courses</h3>
              <button className="btn btn-primary btn-sm" onClick={() => setShowCreateCourse(true)} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Plus size={15} /> Create Course
              </button>
            </div>
            <CourseList courses={courses} loading={loading} />
          </div>
        );
      case 'doubts':
        if (!isApproved) return renderLockedSection('Doubt Solver');
        return (
          <div className="tutor-section-view">
            <DoubtSolver tutorId={selectedTutorId} API_URL={API_URL} />
          </div>
        );
      case 'webinar':
        if (!isApproved) return renderLockedSection('Schedule Webinar');
        return (
          <div className="tutor-section-view">
            <WebinarScheduler 
              tutorId={selectedTutorId} 
              API_URL={API_URL} 
              onWebinarCreated={fetchTutorProfile}
            />
          </div>
        );
      case 'earnings':
        if (!isApproved) return renderLockedSection('Earnings');
        return (
          <div className="tutor-section-view">
            <TutorEarnings tutorId={selectedTutorId} API_URL={API_URL} />
          </div>
        );
      case 'settings':
        return (
          <div className="tutor-section-view glass" style={{ padding: '2rem', borderRadius: '12px' }}>
            <h3 className="gradient-text" style={{ fontSize: '1.25rem', marginBottom: '1.5rem', fontWeight: '700' }}>Mentor Profile Setup</h3>
            <div className="form-group" style={{ maxWidth: '350px' }}>
              <label className="form-label">Active Testing Profile</label>
              <select className="project-select-dropdown" value={selectedTutorId} onChange={(e) => { setSelectedTutorId(e.target.value); setActiveTab('overview'); }} style={{ width: '100%' }}>
                {currentUser && currentUser.email !== 'david@matrik.com' && currentUser.email !== 'sophia@matrik.com' && (
                  <option value={currentUser._id}>{currentUser.name} (You)</option>
                )}
                <option value="tutor_1">David Miller (Vercel Staff Engineer)</option>
                <option value="tutor_2">Sophia Chen (Netflix Principal Architect)</option>
              </select>
            </div>
            <div style={{ marginTop: '2rem', borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
              <h4 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem', fontSize: '0.95rem', fontWeight: '600' }}>Mentor Preferences</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Set your default webinar timezone, adjust pricing, and modify payout banking info.</p>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const renderLockedSection = (sectionName) => (
    <div className="tutor-section-view">
      <div className="locked-section-card glass">
        <Lock size={48} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
        <h3 style={{ color: 'var(--text-primary)', fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.5rem' }}>
          {sectionName} — Locked
        </h3>
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', maxWidth: '400px', lineHeight: '1.6' }}>
          This section is available only after your mentor application is approved.
          {isNotApplied && ' Please submit your application first.'}
          {isPending && ' Your application is currently under review.'}
        </p>
        <button className="btn btn-outline btn-sm" onClick={() => setActiveTab('application')} style={{ marginTop: '1rem' }}>
          {isNotApplied ? 'Apply Now' : 'View Application Status'}
        </button>
      </div>
    </div>
  );

  return (
    <div className="tutor-dashboard-container">
      <aside className="tutor-sidebar glass">
        <div className="tutor-profile-header">
          <div className="tutor-avatar-container">
            <img 
              src={tutorData?.avatar || 'https://images.unsplash.com/photo-1579038773867-044c48829161?auto=format&fit=crop&q=80&w=200'} 
              alt={tutorData?.name} 
              className="tutor-dashboard-avatar" 
            />
            <div className="tutor-avatar-glow"></div>
          </div>
          <h4 className="tutor-dashboard-name">{tutorData?.name || currentUser?.name || 'Mentor'}</h4>
          <span className="tutor-dashboard-tagline">{tutorData?.role || 'Mentor'}</span>
          {getStatusBadge()}
        </div>

        <nav className="tutor-nav-links">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button 
                key={item.id} 
                onClick={() => setActiveTab(item.id)}
                className={`tutor-nav-item ${activeTab === item.id ? 'active' : ''} ${!isApproved && !item.always ? 'nav-locked' : ''}`}
                disabled={!isApproved && !item.always}
              >
                <Icon size={18} className="tutor-nav-icon" />
                <span>{item.label}</span>
                {item.id === 'application' && (
                  <span className={`nav-status-dot ${mentorStatus.toLowerCase().replace(' ', '-')}`}></span>
                )}
                {!isApproved && !item.always && <Lock size={12} className="nav-lock-icon" />}
              </button>
            );
          })}
        </nav>

        <div className="tutor-sidebar-footer">
          <div className="theme-toggle-container glass">
            <button type="button" className={`theme-toggle-btn ${theme === 'dark' ? 'active' : ''}`} onClick={() => changeTheme('dark')}>
              <Moon size={13} /><span className="toggle-label" style={{ fontSize: '0.6rem' }}>Dark</span>
            </button>
            <button type="button" className={`theme-toggle-btn ${theme === 'light' ? 'active' : ''}`} onClick={() => changeTheme('light')}>
              <Sun size={13} /><span className="toggle-label" style={{ fontSize: '0.6rem' }}>Light</span>
            </button>
            <button type="button" className={`theme-toggle-btn ${theme === 'comfort' ? 'active' : ''}`} onClick={() => changeTheme('comfort')}>
              <Eye size={13} /><span className="toggle-label" style={{ fontSize: '0.6rem' }}>Comfort</span>
            </button>
          </div>
          <button onClick={logout} className="btn btn-outline btn-sm" style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center' }}>
            <LogOut size={12} /> Log Out
          </button>
        </div>
      </aside>

      <main className="tutor-main-content">
        <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="gradient-text" style={{ fontSize: '1.75rem', fontWeight: '800' }}>
              {menuItems.find(m => m.id === activeTab)?.label || 'Application'}
            </h1>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
              {isApproved 
                ? `Welcome back, ${tutorData?.name || currentUser?.name || 'Mentor'}! Manage your courses, webinars, and doubts.`
                : `Hi ${currentUser?.name || 'there'}! Complete your mentor application to unlock teaching features.`
              }
            </p>
          </div>
        </header>

        {error && activeTab !== 'application' ? (
          <div className="mentor-error-card">
            <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Connection Error</h3>
            <p style={{ color: 'var(--text-secondary)' }}>{error}</p>
          </div>
        ) : renderActiveSection()}
      </main>

      <nav className="tutor-mobile-nav glass">
        {menuItems.slice(0, 5).map((item) => {
          const Icon = item.icon;
          return (
            <button 
              key={item.id} 
              onClick={() => setActiveTab(item.id)}
              className={`tutor-mobile-nav-item ${activeTab === item.id ? 'active' : ''}`}
              title={item.label}
              disabled={!isApproved && !item.always}
            >
              <Icon size={20} />
            </button>
          );
        })}
      </nav>

      {/* Course Creation Modal */}
      {showCreateCourse && renderCreateCourseModal()}
    </div>
  );
}
