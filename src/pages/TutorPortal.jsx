import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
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
  Plus,
  X,
  Image,
  DollarSign,
  Calendar,
  Lock,
  Upload,
  ArrowLeft,
  Users
} from 'lucide-react';
import { useApp } from '../context/AppContext';

// Import subcomponents
import TutorStats from '../components/tutor/TutorStats';
import CourseList from '../components/tutor/CourseList';
import DoubtSolver from '../components/tutor/DoubtSolver';
import WebinarScheduler from '../components/tutor/WebinarScheduler';
import TutorEarnings from '../components/tutor/TutorEarnings';

import './MentorDashboard.css'; // Share styling

const QUALIFICATION_LEVELS = [
  { key: '10th', label: '10th Standard', placeholder: 'Board Name, Percentage/CGPA' },
  { key: '12th', label: '12th Standard', placeholder: 'Board/Stream, Percentage/CGPA' },
  { key: 'graduation', label: 'Graduation', placeholder: 'University, Degree, Year' },
  { key: 'postGrad', label: 'Post-Graduation (Optional)', placeholder: 'University, Degree, Year', optional: true },
  { key: 'highest', label: 'Highest Qualification', placeholder: 'PhD / Certification / Other', optional: true }
];

export default function TutorPortal() {
  const { theme, changeTheme, logout, currentUser, applyForMentor } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState(() => {
    const queryTab = new URLSearchParams(window.location.search).get('tab');
    return queryTab || 'overview';
  });
  const [selectedTutorId, setSelectedTutorId] = useState(currentUser?._id || 'tutor_1');
  const [tutorData, setTutorData] = useState(null);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // State for enrolled students
  const [students, setStudents] = useState([]);
  const [studentsLoading, setStudentsLoading] = useState(false);

  // Course creation states
  const [showCreateCourse, setShowCreateCourse] = useState(false);
  const [courseForm, setCourseForm] = useState({
    title: '', description: '', price: '', type: 'preposted', duration: '', scheduledAt: '', image: '', modules: [{ title: '', duration: '' }]
  });
  const [courseCreating, setCourseCreating] = useState(false);
  const [courseSuccess, setCourseSuccess] = useState('');

  // Tutor application state (full qualifications + proposal)
  const [appForm, setAppForm] = useState({
    bio: '',
    topics: '',
    proposal: '',
    experienceYears: '',
    experienceProofName: '',
    qualifications: QUALIFICATION_LEVELS.map(q => ({
      level: q.label, key: q.key, institution: '', score: '', year: '', proofName: ''
    }))
  });
  const [appSubmitted, setAppSubmitted] = useState(false);
  const [appSubmitting, setAppSubmitting] = useState(false);
  const [appError, setAppError] = useState('');

  const handleFileUpload = (fieldName, fileName) => {
    if (fieldName === 'experience') {
      setAppForm(p => ({ ...p, experienceProofName: fileName }));
    } else {
      setAppForm(p => {
        const quals = p.qualifications.map(q => q.key === fieldName ? { ...q, proofName: fileName } : q);
        return { ...p, qualifications: quals };
      });
    }
  };

  const API_URL = 'http://localhost:5000/api';

  const isApproved = currentUser?.mentorStatus === 'Approved' || selectedTutorId !== currentUser?._id;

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

      // Fetch enrolled students
      setStudentsLoading(true);
      const studentsRes = await fetch(`${API_URL}/tutor/${selectedTutorId}/students`);
      const studentsResult = await studentsRes.json();
      if (studentsResult.success) {
        setStudents(studentsResult.data || []);
      }
    } catch (err) {
      setError('Could not connect to backend server. Make sure server is running.');
    } finally {
      setLoading(false);
      setStudentsLoading(false);
    }
  };

  useEffect(() => {
    fetchTutorProfile();
  }, [selectedTutorId]);

  useEffect(() => {
    const queryTab = new URLSearchParams(location.search).get('tab');
    if (queryTab) {
      setActiveTab(queryTab);
    }
  }, [location.search]);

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
        setCourseSuccess(data.course.type === 'live' ? '🎬 Live course scheduled! Video will auto-save after the session.' : '✅ Course created successfully!');
        setCourses(prev => [data.course, ...prev]);
        setTimeout(() => {
          setShowCreateCourse(false);
          setCourseSuccess('');
          setCourseForm({ title: '', description: '', price: '', type: 'preposted', duration: '', scheduledAt: '', image: '', modules: [{ title: '', duration: '' }] });
        }, 2000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setCourseCreating(false);
    }
  };

  const addModule = () => {
    setCourseForm(p => ({ ...p, modules: [...p.modules, { title: '', duration: '' }] }));
  };

  const updateModule = (index, field, value) => {
    setCourseForm(p => {
      const copy = [...p.modules];
      copy[index][field] = value;
      return { ...p, modules: copy };
    });
  };

  const removeModule = (index) => {
    setCourseForm(p => ({ ...p, modules: p.modules.filter((_, i) => i !== index) }));
  };

  const handleAppSubmit = async (e) => {
    e.preventDefault();
    setAppError('');

    if (!appForm.bio.trim() || !appForm.topics.trim() || !appForm.proposal.trim()) {
      setAppError('Please fill in all required fields.');
      return;
    }

    const requiredQuals = appForm.qualifications.filter(q => !['postGrad', 'highest'].includes(q.key));
    const missingQual = requiredQuals.find(q => !q.institution.trim());
    if (missingQual) {
      setAppError(`Please provide school/institution details for ${missingQual.level}.`);
      return;
    }

    const missingQualProof = requiredQuals.find(q => !q.proofName);
    if (missingQualProof) {
      setAppError(`Please upload academic document proof for ${missingQualProof.level}.`);
      return;
    }

    if (!appForm.experienceYears || parseInt(appForm.experienceYears) < 0) {
      setAppError('Please enter your professional experience in years.');
      return;
    }

    if (!appForm.experienceProofName) {
      setAppError('Please upload your professional experience proof.');
      return;
    }

    setAppSubmitting(true);
    try {
      const result = await applyForMentor(currentUser._id, {
        title: appForm.topics,
        company: 'Matrik Certified Tutor',
        skills: appForm.topics,
        experience: appForm.bio,
        portfolio: appForm.proposal,
        experienceYears: parseInt(appForm.experienceYears) || 0,
        experienceProof: appForm.experienceProofName,
        qualifications: appForm.qualifications.filter(q => q.institution.trim())
      });
      if (result.success) {
        setAppSubmitted(true);
      } else {
        setAppError(result.error || 'Failed to submit onboarding proposal.');
      }
    } catch (err) {
      setAppError('Network error. Please try again.');
    } finally {
      setAppSubmitting(false);
    }
  };

  const menuItems = [
    { id: 'overview', label: 'Overview', icon: Home, always: true },
    { id: 'webinar', label: 'Webinar Scheduler', icon: Video },
    { id: 'earnings', label: 'Earnings', icon: Wallet },
    { id: 'profile-preview', label: 'Profile Preview', icon: Eye, always: true },
    { id: 'settings', label: 'Profile Setup', icon: Settings, always: true }
  ];

  const renderActiveSection = () => {
    if (!isApproved && activeTab !== 'settings') {
      return (
        <div className="tutor-section-view glass" style={{ padding: '2.5rem', borderRadius: '12px' }}>
          <h2>Apply to Teach on Matrik</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>
            Publish modular recorded lectures, schedule live webinar classrooms, and conduct personal 1-on-1 tuition.
          </p>
          
          {currentUser?.mentorStatus === 'Pending' || appSubmitted ? (
            <div className="app-success-banner" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', padding: '2rem' }}>
              <CheckCircle size={32} />
              <h4>Tutor Application Received!</h4>
              <p>Our admin team will review your teaching proposal and schedule an introductory onboarding call.</p>
            </div>
          ) : (
            <form onSubmit={handleAppSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', textAlign: 'left' }}>
              {appError && <div className="mentor-error-card" style={{ padding: '1rem', color: 'var(--accent-rose)', border: '1px solid var(--accent-rose)', borderRadius: '6px', background: 'rgba(244,63,94,0.08)' }}>{appError}</div>}
              
              <div className="form-group">
                <label className="form-label">Teaching Biography *</label>
                <textarea className="form-input" rows={3} placeholder="Tell us about your teaching background..." value={appForm.bio} onChange={e => setAppForm(p => ({ ...p, bio: e.target.value }))} required />
              </div>
              <div className="form-group">
                <label className="form-label">Target Stacks & Subjects *</label>
                <input type="text" className="form-input" placeholder="e.g. React, Docker, System Design" value={appForm.topics} onChange={e => setAppForm(p => ({ ...p, topics: e.target.value }))} required />
              </div>
              <div className="form-group">
                <label className="form-label">Course / Syllabus Proposal *</label>
                <textarea className="form-input" rows={4} placeholder="Outline the modules of the first course you plan to host..." value={appForm.proposal} onChange={e => setAppForm(p => ({ ...p, proposal: e.target.value }))} required />
              </div>

              <div className="form-group" style={{ maxWidth: '300px' }}>
                <label className="form-label">Years of Professional Teaching Experience *</label>
                <input type="number" className="form-input" placeholder="e.g. 4" value={appForm.experienceYears} onChange={e => setAppForm(p => ({ ...p, experienceYears: e.target.value }))} required />
              </div>

              {/* Experience proof document upload */}
              <div className="form-group" style={{ marginBottom: '1.5rem' }}>
                <label className="form-label">Upload Experience Proof (Teaching Certificate/Contract/Letter) *</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <input type="file" id="tutor-exp-proof" style={{ display: 'none' }} onChange={e => handleFileUpload('experience', e.target.files[0]?.name)} />
                  <label htmlFor="tutor-exp-proof" className="btn btn-outline" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                    <Upload size={14} /> Choose File
                  </label>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{appForm.experienceProofName || 'No document selected'}</span>
                </div>
              </div>

              {/* Qualifications Proof checklist */}
              <h3 style={{ fontSize: '1.1rem', margin: '1.5rem 0 0.5rem 0', color: 'var(--text-primary)', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
                🎓 Academic Qualifications & Documents Proof
              </h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1rem' }}>
                Please specify your educational timeline from 10th Standard up to your highest qualification, attaching official certificate copies as proof.
              </p>

              {appForm.qualifications.map((qual, idx) => (
                <div key={qual.key} className="qual-onboard-row" style={{ display: 'grid', gridTemplateColumns: '1.5fr 2fr 1.2fr 1.5fr', gap: '1rem', marginBottom: '1rem', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-primary)' }}>{qual.level}</span>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder={QUALIFICATION_LEVELS[idx].placeholder} 
                    value={qual.institution} 
                    onChange={e => {
                      const quals = [...appForm.qualifications];
                      quals[idx].institution = e.target.value;
                      setAppForm(p => ({ ...p, qualifications: quals }));
                    }}
                    required={!QUALIFICATION_LEVELS[idx].optional}
                  />
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="Score/GPA" 
                    value={qual.score} 
                    onChange={e => {
                      const quals = [...appForm.qualifications];
                      quals[idx].score = e.target.value;
                      setAppForm(p => ({ ...p, qualifications: quals }));
                    }}
                    required={!QUALIFICATION_LEVELS[idx].optional}
                  />
                  <div>
                    <input type="file" id={`tutor-file-${qual.key}`} style={{ display: 'none' }} onChange={e => handleFileUpload(qual.key, e.target.files[0]?.name)} />
                    <label htmlFor={`tutor-file-${qual.key}`} className="btn btn-outline btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer', padding: '0.4rem 0.75rem', fontSize: '0.72rem' }}>
                      <Upload size={12} /> {qual.proofName ? 'Uploaded' : 'Upload Proof'}
                    </label>
                    {qual.proofName && <span style={{ fontSize: '0.7rem', color: 'var(--accent)', display: 'block', marginTop: '0.2rem' }}>{qual.proofName}</span>}
                  </div>
                </div>
              ))}

              <button type="submit" className="btn btn-primary" disabled={appSubmitting} style={{ width: 'fit-content', marginTop: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                {appSubmitting ? 'Submitting...' : 'Submit Onboarding Proposal'}
              </button>
            </form>
          )}
        </div>
      );
    }

    switch (activeTab) {
      case 'overview':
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
      case 'students':
        return (
          <div className="tutor-section-view animate-fade-in" style={{ textAlign: 'left' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
              <div>
                <h3 className="gradient-text" style={{ fontSize: '1.25rem', fontWeight: '700', margin: 0 }}>Enrolled Students</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginTop: '0.25rem' }}>
                  Track who is studying your course and their progress. Total: <strong>{students.length}</strong> students.
                </p>
              </div>
            </div>

            {studentsLoading ? (
              <p style={{ color: 'var(--text-muted)' }}>Loading student enrollment records...</p>
            ) : students.length === 0 ? (
              <div className="glass" style={{ padding: '3rem', textAlign: 'center', borderRadius: '12px' }}>
                <Users size={40} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
                <h4 style={{ color: 'var(--text-primary)' }}>No Enrolled Students Yet</h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>Students will show up here as they start trials or buy your courses.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {students.map((student, idx) => (
                  <div key={idx} className="glass" style={{ padding: '1.25rem', borderRadius: '12px', border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                      <img src={student.studentAvatar} alt={student.studentName} style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover', border: '2px solid var(--primary)' }} />
                      <div>
                        <h4 style={{ color: 'var(--text-primary)', fontWeight: '700', fontSize: '0.95rem' }}>{student.studentName}</h4>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.78rem' }}>{student.studentEmail}</p>
                      </div>
                    </div>
                    
                    <div style={{ textAlign: 'left' }}>
                      <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--text-muted)', display: 'block', fontWeight: '600' }}>Enrolled Course</span>
                      <strong style={{ color: 'var(--text-primary)', fontSize: '0.85rem' }}>{student.courseTitle}</strong>
                    </div>

                    <div style={{ width: '150px' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginBottom: '0.25rem', color: 'var(--text-secondary)' }}>
                        <span>Progress</span>
                        <strong>{student.progress}%</strong>
                      </div>
                      <div style={{ width: '100%', height: '6px', background: 'rgba(255,255,255,0.06)', borderRadius: '3px', overflow: 'hidden' }}>
                        <div style={{ width: `${student.progress}%`, height: '100%', background: 'var(--primary)' }}></div>
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <span className="badge badge-accent" style={{ fontSize: '0.7rem' }}>{student.status}</span>
                      <span style={{ display: 'block', fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>Since {new Date(student.startDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      case 'profile-preview':
        return (
          <div className="tutor-section-view animate-fade-in" style={{ textAlign: 'left' }}>
            <h3 className="gradient-text" style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1.5rem' }}>Educator Portfolio Preview</h3>
            
            {/* Real Educational Platform Mentor Profile Mock Layout */}
            <div className="glass" style={{ borderRadius: '16px', border: '1px solid var(--border)', overflow: 'hidden' }}>
              <div style={{ background: 'linear-gradient(135deg, rgba(164, 53, 240, 0.15) 0%, rgba(99, 102, 241, 0.05) 100%)', padding: '2.5rem 2rem', display: 'flex', gap: '2rem', alignItems: 'center', borderBottom: '1px solid var(--border-light)' }}>
                <img 
                  src={tutorData?.avatar || 'https://images.unsplash.com/photo-1579038773867-044c48829161?auto=format&fit=crop&q=80&w=200'} 
                  alt={tutorData?.name} 
                  style={{ width: '120px', height: '120px', borderRadius: '50%', objectFit: 'cover', border: '4px solid var(--primary)', boxShadow: '0 8px 30px rgba(164, 53, 240, 0.25)' }} 
                />
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <h2 style={{ fontSize: '1.75rem', fontWeight: '800', color: 'var(--text-primary)', margin: 0 }}>{tutorData?.name}</h2>
                    <span className="badge badge-accent" style={{ fontSize: '0.72rem', background: 'rgba(16,185,129,0.1)', color: '#10b981', border: '1px solid rgba(16,185,129,0.2)' }}>✓ Verified Instructor</span>
                  </div>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginTop: '0.25rem', fontWeight: '500' }}>
                    {tutorData?.role || 'Senior Software Educator at Matrik'}
                  </p>
                  
                  <div style={{ display: 'flex', gap: '1rem', marginTop: '0.85rem' }}>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      ⭐ <strong>{tutorData?.stats?.avgRating || '4.9'}</strong> Instructor Rating
                    </span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      👥 <strong>{students.length || tutorData?.stats?.totalStudents || '1,240'}</strong> Students
                    </span>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      📚 <strong>{courses.length}</strong> Courses
                    </span>
                  </div>
                </div>
              </div>

              <div style={{ padding: '2rem', display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '2rem' }}>
                <div>
                  <h4 style={{ fontSize: '1.05rem', color: 'var(--text-primary)', marginBottom: '0.75rem', fontWeight: '700' }}>About Me</h4>
                  <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: '1.6', marginBottom: '1.5rem' }}>
                    {tutorData?.experience || 'Professional software engineer dedicated to building clean interfaces and teaching cutting-edge technical stacks.'}
                  </p>

                  <h4 style={{ fontSize: '1.05rem', color: 'var(--text-primary)', marginBottom: '0.75rem', fontWeight: '700' }}>Educator Credentials & Stacks</h4>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1.5rem' }}>
                    {(tutorData?.skills || ['React', 'Next.js', 'TypeScript', 'Node.js', 'System Design']).map((skill, idx) => (
                      <span key={idx} style={{ background: 'rgba(164, 53, 240, 0.08)', color: 'var(--text-primary)', border: '1px solid rgba(164, 53, 240, 0.15)', padding: '0.3rem 0.75rem', borderRadius: '4px', fontSize: '0.78rem', fontWeight: '600' }}>
                        {skill}
                      </span>
                    ))}
                  </div>

                  <h4 style={{ fontSize: '1.05rem', color: 'var(--text-primary)', marginBottom: '0.75rem', fontWeight: '700', borderTop: '1px solid var(--border-light)', paddingTop: '1.5rem' }}>Instructed Courses</h4>
                  {courses.length === 0 ? (
                    <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>No published courses yet.</p>
                  ) : (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginBottom: '1.5rem' }}>
                      {courses.map((course) => (
                        <div key={course._id} className="glass" style={{ padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-light)', display: 'flex', gap: '1rem' }}>
                          <img src={course.image || 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=150'} alt={course.title} style={{ width: '80px', height: '60px', borderRadius: '4px', objectFit: 'cover' }} />
                          <div style={{ flex: 1 }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                              <h5 style={{ fontSize: '0.9rem', fontWeight: '700', color: 'var(--text-primary)', margin: 0 }}>{course.title}</h5>
                              <span style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--primary)' }}>{course.price || 'Free'}</span>
                            </div>
                            <p style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', margin: '0.2rem 0 0.5rem 0' }}>{course.description}</p>
                            {course.modules && course.modules.length > 0 && (
                              <div style={{ background: 'rgba(0,0,0,0.1)', padding: '0.5rem', borderRadius: '4px', fontSize: '0.75rem' }}>
                                <strong style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--text-muted)', display: 'block', marginBottom: '0.25rem' }}>Syllabus Modules:</strong>
                                {course.modules.map((m, mIdx) => (
                                  <div key={mIdx} style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-secondary)', padding: '0.1rem 0' }}>
                                    <span>• {m.title}</span>
                                    <span style={{ color: 'var(--text-muted)' }}>{m.duration}</span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  <h4 style={{ fontSize: '1.05rem', color: 'var(--text-primary)', marginBottom: '1rem', fontWeight: '700', borderTop: '1px solid var(--border-light)', paddingTop: '1.5rem' }}>Student Feedback & Reviews</h4>
                  <div style={{ display: 'flex', gap: '2rem', marginBottom: '1.5rem', alignItems: 'center' }}>
                    <div style={{ textAlign: 'center' }}>
                      <h3 style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--primary)', margin: 0 }}>4.9</h3>
                      <div style={{ color: 'var(--accent-orange)', fontSize: '0.95rem', margin: '0.25rem 0' }}>★★★★★</div>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Instructor Rating</span>
                    </div>
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                      {[
                        { stars: 5, pct: 92 },
                        { stars: 4, pct: 6 },
                        { stars: 3, pct: 2 },
                        { stars: 2, pct: 0 },
                        { stars: 1, pct: 0 }
                      ].map((item, idx) => (
                        <div key={idx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.75rem' }}>
                          <span style={{ width: '45px', color: 'var(--text-secondary)' }}>{item.stars} stars</span>
                          <div style={{ flex: 1, height: '6px', background: 'rgba(255,255,255,0.06)', borderRadius: '3px', overflow: 'hidden' }}>
                            <div style={{ width: `${item.pct}%`, height: '100%', background: 'var(--primary)' }}></div>
                          </div>
                          <span style={{ width: '30px', color: 'var(--text-muted)', textAlign: 'right' }}>{item.pct}%</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {[
                      { name: 'Arjun Mehta', date: '2 days ago', rating: 5, comment: 'Exceptional teaching style! David breaks down complex system design patterns into modular steps that are easy to absorb. Highly recommended.' },
                      { name: 'Sarah L.', date: '1 week ago', rating: 5, comment: 'The live webinar session on Next.js server components was brilliant. Got my doubts cleared on the spot.' }
                    ].map((review, idx) => (
                      <div key={idx} className="glass" style={{ padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', fontSize: '0.8rem' }}>
                          <strong style={{ color: 'var(--text-primary)' }}>{review.name}</strong>
                          <span style={{ color: 'var(--text-muted)' }}>{review.date}</span>
                        </div>
                        <div style={{ color: 'var(--accent-orange)', fontSize: '0.75rem', marginBottom: '0.4rem' }}>{'★'.repeat(review.rating)}</div>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', margin: 0 }}>"{review.comment}"</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ borderLeft: '1px solid var(--border-light)', paddingLeft: '2rem' }}>
                  <h4 style={{ fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '1rem', fontWeight: '700' }}>Teaching Services</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div className="glass" style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
                      <strong style={{ fontSize: '0.82rem', color: 'var(--text-primary)' }}>Modular Courses</strong>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>Pre-recorded lectures on targeted engineering tasks.</p>
                    </div>
                    <div className="glass" style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
                      <strong style={{ fontSize: '0.82rem', color: 'var(--text-primary)' }}>Webinars</strong>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>Scheduled live-streams and collaborative whiteboarding.</p>
                    </div>
                    <div className="glass" style={{ padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-light)' }}>
                      <strong style={{ fontSize: '0.82rem', color: 'var(--text-primary)' }}>1-on-1 Doubt Solver</strong>
                      <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>Direct ticket queues for code debugging and suggestions.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      case 'doubts':
        return <DoubtSolver tutorId={selectedTutorId} API_URL={API_URL} />;
      case 'webinar':
        return <WebinarScheduler tutorId={selectedTutorId} API_URL={API_URL} onWebinarCreated={fetchTutorProfile} />;
      case 'earnings':
        return <TutorEarnings tutorId={selectedTutorId} API_URL={API_URL} />;
      case 'settings':
        return (
          <div className="tutor-section-view glass" style={{ padding: '2rem', borderRadius: '12px' }}>
            <h3 className="gradient-text" style={{ fontSize: '1.25rem', marginBottom: '1.5rem', fontWeight: '700' }}>Tutor Preferences</h3>
            <div className="form-group" style={{ maxWidth: '350px' }}>
              <label className="form-label">Active Testing Profile</label>
              <select className="project-select-dropdown" value={selectedTutorId} onChange={(e) => { setSelectedTutorId(e.target.value); setActiveTab('overview'); }} style={{ width: '100%' }}>
                {currentUser && (
                  <option value={currentUser._id}>{currentUser.name} (You)</option>
                )}
                <option value="tutor_1">David Miller (Vercel Staff Engineer)</option>
                <option value="tutor_2">Sophia Chen (Netflix Principal Architect)</option>
              </select>
            </div>
            <div style={{ marginTop: '2rem', borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
              <h4 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem', fontSize: '0.95rem', fontWeight: '600' }}>Tutor Settings</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Adjust stream options, default tuition pricing, and payout info.</p>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="tutor-dashboard-container animate-fade-in" style={{ display: 'flex', minHeight: 'calc(100vh - 72px)', marginTop: '0' }}>
      <aside className="tutor-sidebar glass">
        <div className="tutor-profile-header">
          <img src={tutorData?.avatar || 'https://images.unsplash.com/photo-1579038773867-044c48829161?auto=format&fit=crop&q=80&w=200'} alt={tutorData?.name} className="tutor-dashboard-avatar" />
          <h4 className="tutor-dashboard-name">{tutorData?.name || currentUser?.name || 'Tutor'}</h4>
          <span className="tutor-dashboard-tagline">{tutorData?.role || 'Course Tutor'}</span>
          <span className={`status-badge approved`} style={{ background: 'rgba(99,102,241,0.12)', color: 'var(--primary)', border: '1px solid rgba(99,102,241,0.2)' }}>Tutor Dashboard</span>
        </div>

        <nav className="tutor-nav-links">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button 
                key={item.id} 
                onClick={() => {
                  setActiveTab(item.id);
                  navigate(`/tutor-portal?tab=${item.id}`);
                }}
                className={`tutor-nav-item ${activeTab === item.id ? 'active' : ''} ${!isApproved && !item.always ? 'nav-locked' : ''}`}
                disabled={!isApproved && !item.always}
              >
                <Icon size={18} className="tutor-nav-icon" />
                <span>{item.label}</span>
                {!isApproved && !item.always && <Lock size={12} className="nav-lock-icon" />}
              </button>
            );
          })}
        </nav>

        <div className="tutor-sidebar-footer">
          <button 
            onClick={logout} 
            className="btn btn-outline btn-sm" 
            style={{ 
              width: '100%', 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.5rem', 
              justifyContent: 'center',
              borderColor: 'rgba(239, 68, 68, 0.3)',
              color: '#f87171'
            }}
          >
            <LogOut size={12} /> Log Out
          </button>
        </div>
      </aside>

      <main className="tutor-main-content" style={{ flex: 1, padding: '2rem' }}>
        {renderActiveSection()}
      </main>

      {/* Course Creation Modal */}
      {showCreateCourse && (
        <div className="booking-modal-overlay" onClick={() => setShowCreateCourse(false)}>
          <div className="create-course-modal glass" onClick={e => e.stopPropagation()}>
            <button className="modal-close-btn" onClick={() => setShowCreateCourse(false)}><X size={18} /></button>
            <h2 className="gradient-text" style={{ fontSize: '1.35rem', fontWeight: '800', marginBottom: '0.25rem' }}>Create New Course</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginBottom: '1.5rem' }}>Create a recorded course or schedule a live class.</p>

            {courseSuccess ? (
              <div className="app-success-banner" style={{ padding: '1.5rem', justifyContent: 'center' }}>{courseSuccess}</div>
            ) : (
              <form onSubmit={handleCreateCourse}>
                <div className="course-type-toggle" style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem' }}>
                  <button type="button" className={`type-toggle-btn ${courseForm.type === 'preposted' ? 'active' : ''}`} onClick={() => setCourseForm(p => ({ ...p, type: 'preposted' }))}>Recorded</button>
                  <button type="button" className={`type-toggle-btn ${courseForm.type === 'live' ? 'active' : ''}`} onClick={() => setCourseForm(p => ({ ...p, type: 'live' }))}>Live Course</button>
                </div>

                <div className="create-course-grid">
                  <div className="form-group full-width">
                    <label className="form-label">Course Title *</label>
                    <input type="text" className="form-input" placeholder="e.g. Advanced Python Stacks" value={courseForm.title} onChange={e => setCourseForm(p => ({ ...p, title: e.target.value }))} required />
                  </div>
                  <div className="form-group full-width">
                    <label className="form-label">Description *</label>
                    <textarea className="form-input" rows={3} placeholder="Syllabus details..." value={courseForm.description} onChange={e => setCourseForm(p => ({ ...p, description: e.target.value }))} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Price</label>
                    <input type="text" className="form-input" placeholder="e.g. $39" value={courseForm.price} onChange={e => setCourseForm(p => ({ ...p, price: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Duration</label>
                    <input type="text" className="form-input" placeholder="e.g. 10 hours" value={courseForm.duration} onChange={e => setCourseForm(p => ({ ...p, duration: e.target.value }))} />
                  </div>
                  {courseForm.type === 'live' && (
                    <div className="form-group full-width">
                      <label className="form-label">Date & Time</label>
                      <input type="text" className="form-input" placeholder="e.g. June 25 at 5:00 PM" value={courseForm.scheduledAt} onChange={e => setCourseForm(p => ({ ...p, scheduledAt: e.target.value }))} />
                    </div>
                  )}
                </div>

                <div style={{ marginTop: '1rem' }}>
                  <button type="button" className="btn btn-outline btn-sm" onClick={addModule}>+ Add Syllabus Module</button>
                  {courseForm.modules.map((mod, idx) => (
                    <div key={idx} style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                      <input type="text" className="form-input" placeholder="Module Title" value={mod.title} onChange={e => updateModule(idx, 'title', e.target.value)} style={{ flex: 2 }} />
                      <input type="text" className="form-input" placeholder="Duration" value={mod.duration} onChange={e => updateModule(idx, 'duration', e.target.value)} style={{ flex: 1 }} />
                      <button type="button" onClick={() => removeModule(idx)} style={{ background: 'transparent', border: 'none', color: 'var(--accent-rose)' }}><X size={14} /></button>
                    </div>
                  ))}
                </div>

                <button type="submit" className="btn btn-primary" disabled={courseCreating} style={{ width: '100%', marginTop: '1.5rem' }}>
                  Create Course
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
