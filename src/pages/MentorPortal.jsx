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
  Lock,
  Upload,
  Briefcase,
  GraduationCap,
  ChevronRight,
  MessageSquare,
  AlertCircle,
  ArrowLeft,
  Code,
  ClipboardList
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import DoubtSolver from '../components/tutor/DoubtSolver';
import './MentorDashboard.css'; // Reuse portal sidebar/layouts

const QUALIFICATION_LEVELS = [
  { key: '10th', label: '10th Standard', placeholder: 'Board Name, Percentage/CGPA' },
  { key: '12th', label: '12th Standard', placeholder: 'Board/Stream, Percentage/CGPA' },
  { key: 'graduation', label: 'Graduation', placeholder: 'University, Degree, Year' },
  { key: 'postGrad', label: 'Post-Graduation (Optional)', placeholder: 'University, Degree, Year', optional: true },
  { key: 'highest', label: 'Highest Qualification', placeholder: 'PhD / Certification / Other', optional: true }
];

export default function MentorPortal() {
  const { 
    theme, 
    changeTheme, 
    logout, 
    currentUser, 
    applyForMentor, 
    mentorships, 
    updateMilestoneStatus, 
    addMilestoneTask, 
    sendMentorMessage, 
    acceptMentorshipRequest,
    fetchMentorshipsOnly 
  } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState(() => {
    const queryTab = new URLSearchParams(window.location.search).get('tab');
    return queryTab || 'projects';
  });
  const API_URL = 'http://localhost:5000/api';
  
  // Mentor testing profile selector
  const [selectedMentorId, setSelectedMentorId] = useState(currentUser?._id || 'mentor_1');
  const [loading, setLoading] = useState(false);

  // Active Guided Project selection inside dashboard
  const [activeMshipId, setActiveMshipId] = useState(null);
  const [newTaskText, setNewTaskText] = useState('');
  const [chatInput, setChatInput] = useState('');

  // Codebase audit report writer states
  const [activeAuditId, setActiveAuditId] = useState(null);
  const [auditReport, setAuditReport] = useState('');
  const [auditSuccess, setAuditSuccess] = useState('');

  // Video Conference states
  const [activeCallSession, setActiveCallSession] = useState(null);
  const [micMuted, setMicMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);
  const [screenSharing, setScreenSharing] = useState(false);

  // Onboarding Form State
  const [appForm, setAppForm] = useState({
    title: '', company: '', skills: '', experience: '', portfolio: '', experienceYears: '', experienceProofName: '',
    qualifications: QUALIFICATION_LEVELS.map(q => ({
      level: q.label, key: q.key, institution: '', score: '', year: '', proofName: ''
    }))
  });
  const [appSubmitting, setAppSubmitting] = useState(false);
  const [appError, setAppError] = useState('');
  const [appSuccess, setAppSuccess] = useState(false);

  const mentorStatus = currentUser?.mentorStatus || 'Not Applied';
  const isApproved = mentorStatus === 'Approved' || selectedMentorId !== currentUser?._id;
  const isPending = mentorStatus === 'Pending' && selectedMentorId === currentUser?._id;
  const isNotApplied = mentorStatus === 'Not Applied' && selectedMentorId === currentUser?._id;

  const activeProjects = mentorships.filter(m => m.status === 'Active' || !m.status);
  
  // Auto select first active guided mentorship
  useEffect(() => {
    if (activeProjects.length > 0 && !activeMshipId) {
      setActiveMshipId(activeProjects[0]._id);
    }
  }, [activeProjects]);

  useEffect(() => {
    const queryTab = new URLSearchParams(location.search).get('tab');
    if (queryTab) {
      setActiveTab(queryTab);
    }
  }, [location.search]);

  // Poll mentorships for live updates every 5 seconds
  useEffect(() => {
    if (currentUser?._id) {
      fetchMentorshipsOnly();
      const interval = setInterval(fetchMentorshipsOnly, 5000);
      return () => clearInterval(interval);
    }
  }, [currentUser?._id]);

  const handleAcceptRequest = async (mshipId) => {
    await acceptMentorshipRequest(mshipId);
  };

  // Handle application submission
  const handleApplicationSubmit = async (e) => {
    e.preventDefault();
    setAppError('');
    setAppSuccess(false);

    if (!appForm.title.trim() || !appForm.skills.trim() || !appForm.experience.trim()) {
      setAppError('Please fill in all required fields.');
      return;
    }

    const requiredQuals = appForm.qualifications.filter(q => !['postGrad', 'highest'].includes(q.key));
    const missingQual = requiredQuals.find(q => !q.institution.trim());
    if (missingQual) {
      setAppError(`Please provide school/institution details for ${missingQual.level}.`);
      return;
    }

    if (!appForm.experienceYears || parseInt(appForm.experienceYears) < 0) {
      setAppError('Please enter your professional experience in years.');
      return;
    }

    setAppSubmitting(true);
    try {
      const result = await applyForMentor(currentUser._id, {
        title: appForm.title,
        company: appForm.company,
        skills: appForm.skills,
        experience: appForm.experience,
        portfolio: appForm.portfolio,
        experienceYears: parseInt(appForm.experienceYears),
        experienceProof: appForm.experienceProofName,
        qualifications: appForm.qualifications.filter(q => q.institution.trim())
      });
      if (result.success) {
        setAppSuccess(true);
      } else {
        setAppError(result.error || 'Failed to submit application.');
      }
    } catch (err) {
      setAppError('Network error. Please try again.');
    } finally {
      setAppSubmitting(false);
    }
  };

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

  // Guided project chat & milestones
  const activeMship = mentorships.find(m => m._id === activeMshipId) || null;

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTaskText.trim() || !activeMshipId) return;
    addMilestoneTask(activeMshipId, newTaskText);
    setNewTaskText('');
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!chatInput.trim() || !activeMshipId) return;
    sendMentorMessage(activeMshipId, chatInput);
    setChatInput('');
  };

  // Code Auditing
  const [mockAudits, setMockAudits] = useState([
    { id: 'audit-1', student: 'Priya Sharma', project: 'React e-Commerce Sandbox', repo: 'https://github.com/priya/react-sandbox', status: 'Pending', query: 'Please review my JWT auth storage logic.' },
    { id: 'audit-2', student: 'Michael Chang', project: 'Distributed Go Cache', repo: 'https://github.com/mikec/dist-cache', status: 'Audited', report: 'The cache ring hashing logic is correct. Need to secure mutex read locking.', query: 'Check lock contention on cache keys.' }
  ]);

  const handleSubmitAuditReport = (e) => {
    e.preventDefault();
    if (!auditReport.trim() || !activeAuditId) return;
    setMockAudits(prev => prev.map(a => a.id === activeAuditId ? { ...a, status: 'Audited', report: auditReport } : a));
    setAuditSuccess('✅ Codebase audit report submitted successfully! Wallet credited.');
    setTimeout(() => {
      setActiveAuditId(null);
      setAuditReport('');
      setAuditSuccess('');
    }, 2000);
  };

  const renderActiveSection = () => {
    if (!isApproved) {
      return (
        <div className="tutor-section-view glass" style={{ padding: '2.5rem', borderRadius: '12px' }}>
          <h2>Apply as Project Mentor & Code Auditor</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
            Set Kanban milestones, review student commits, perform repository security reviews, and guide their software builds.
          </p>

          {isPending ? (
            <div className="app-success-banner" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <CheckCircle size={32} />
              <h4>Application Under Review</h4>
              <p>Your academic proofs and experience details are queued for manual admin verification. Introductions will begin shortly.</p>
            </div>
          ) : appSuccess ? (
            <div className="app-success-banner" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <CheckCircle size={32} />
              <h4>Onboarding Credentials Saved!</h4>
              <p>Verification is in progress. Dashboard features will unlock upon approval.</p>
            </div>
          ) : (
            <form onSubmit={handleApplicationSubmit} className="mentor-onboarding-form" style={{ textAlign: 'left' }}>
              {appError && <div className="mentor-error-card" style={{ padding: '1rem', marginBottom: '1rem' }}>{appError}</div>}
              
              <div className="app-form-grid">
                <div className="form-group">
                  <label className="form-label">Professional Title *</label>
                  <input type="text" className="form-input" placeholder="e.g. Senior Staff Engineer" value={appForm.title} onChange={e => setAppForm(p => ({ ...p, title: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Current Company</label>
                  <input type="text" className="form-input" placeholder="e.g. Microsoft" value={appForm.company} onChange={e => setAppForm(p => ({ ...p, company: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label className="form-label">Skills (comma separated) *</label>
                  <input type="text" className="form-input" placeholder="React, Go, Docker" value={appForm.skills} onChange={e => setAppForm(p => ({ ...p, skills: e.target.value }))} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Years of Experience *</label>
                  <input type="number" className="form-input" placeholder="e.g. 5" value={appForm.experienceYears} onChange={e => setAppForm(p => ({ ...p, experienceYears: e.target.value }))} required />
                </div>
              </div>

              {/* Experience proof document upload */}
              <div className="form-group" style={{ margin: '1rem 0 2rem 0' }}>
                <label className="form-label">Upload Experience Proof (Certificate/Contract/Letter) *</label>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <input type="file" id="exp-proof" style={{ display: 'none' }} onChange={e => handleFileUpload('experience', e.target.files[0]?.name)} />
                  <label htmlFor="exp-proof" className="btn btn-outline" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                    <Upload size={14} /> Choose File
                  </label>
                  <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{appForm.experienceProofName || 'No document selected'}</span>
                </div>
              </div>

              {/* Qualifications Proof checklist */}
              <h3 style={{ fontSize: '1.1rem', margin: '2rem 0 1rem 0', color: 'var(--text-primary)', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
                🎓 Academic Qualifications & Documents Proof
              </h3>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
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
                    <input type="file" id={`file-${qual.key}`} style={{ display: 'none' }} onChange={e => handleFileUpload(qual.key, e.target.files[0]?.name)} />
                    <label htmlFor={`file-${qual.key}`} className="btn btn-outline btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem', cursor: 'pointer', padding: '0.4rem 0.75rem', fontSize: '0.72rem' }}>
                      <Upload size={12} /> {qual.proofName ? 'Uploaded' : 'Upload Proof'}
                    </label>
                    {qual.proofName && <span style={{ fontSize: '0.7rem', color: 'var(--accent)', display: 'block', marginTop: '0.2rem' }}>{qual.proofName}</span>}
                  </div>
                </div>
              ))}

              <div className="form-group" style={{ marginTop: '1.5rem' }}>
                <label className="form-label">Professional Experience Bio *</label>
                <textarea className="form-input" rows={3} placeholder="Tell us about your engineering career highlights..." value={appForm.experience} onChange={e => setAppForm(p => ({ ...p, experience: e.target.value }))} required />
              </div>

              <button type="submit" className="btn btn-primary" disabled={appSubmitting} style={{ marginTop: '1.5rem' }}>
                {appSubmitting ? 'Submitting Application...' : 'Submit Mentor Application'}
              </button>
            </form>
          )}
        </div>
      );
    }

    switch (activeTab) {
      case 'projects':
        return (
          <div className="mentor-workspace-section animate-fade-in" style={{ display: 'grid', gridTemplateColumns: '0.35fr 0.65fr', gap: '1.5rem', textAlign: 'left' }}>
            {/* Left Sidebar: Projects List */}
            <div className="workspace-sidebar glass" style={{ padding: '1rem', borderRadius: '12px' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '1rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>Guided Projects</h3>
              {activeProjects.length === 0 ? (
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No active projects being mentored.</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                  {activeProjects.map(m => (
                    <button
                      key={m._id}
                      onClick={() => setActiveMshipId(m._id)}
                      style={{
                        padding: '0.75rem',
                        borderRadius: '8px',
                        border: 'none',
                        background: activeMshipId === m._id ? 'var(--badge-primary-bg)' : 'transparent',
                        color: activeMshipId === m._id ? 'var(--primary)' : 'var(--text-secondary)',
                        textAlign: 'left',
                        cursor: 'pointer',
                        fontSize: '0.82rem',
                        fontWeight: activeMshipId === m._id ? '700' : '500'
                      }}
                    >
                      {m.projectTitle} ({m.studentName || 'Student'})
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right Pane: Kanban & Chat Workspace */}
            {activeMship ? (
              <div className="workspace-pane" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {/* Kanban Milestone Board */}
                <div className="kanban-card glass" style={{ padding: '1.5rem', borderRadius: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: '700' }}>Kanban Project Milestones</h3>
                    <form onSubmit={handleAddTask} style={{ display: 'flex', gap: '0.5rem' }}>
                      <input type="text" className="form-input" placeholder="New task..." value={newTaskText} onChange={e => setNewTaskText(e.target.value)} style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }} />
                      <button type="submit" className="btn btn-primary btn-sm">+</button>
                    </form>
                  </div>

                  <div className="kanban-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
                    {['todo', 'in_progress', 'done'].map(col => (
                      <div key={col} className="kanban-column" style={{ background: 'rgba(0,0,0,0.15)', borderRadius: '8px', padding: '0.75rem', minHeight: '120px' }}>
                        <h4 style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.5rem', fontWeight: '700' }}>{col.replace('_', ' ')}</h4>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                          {activeMship.milestones && activeMship.milestones.filter(t => t.status === col).map(task => (
                            <div key={task.id} style={{ background: 'var(--bg-surface)', padding: '0.5rem', borderRadius: '4px', fontSize: '0.75rem', border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <span>{task.text}</span>
                              {col !== 'done' && (
                                <button 
                                  onClick={() => updateMilestoneStatus(activeMship._id, task.id, col === 'todo' ? 'in_progress' : 'done')}
                                  style={{ background: 'transparent', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: '0.7rem' }}
                                >
                                  →
                                </button>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1.5rem' }}>
                  {/* Shared Project Chat */}
                  <div className="chat-card glass" style={{ padding: '1.5rem', borderRadius: '12px', display: 'flex', flexDirection: 'column', height: '300px' }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '0.75rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <MessageSquare size={16} /> Student Workspace Chat
                    </h3>
                    
                    <div className="chat-messages" style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '0.5rem', paddingRight: '0.5rem', marginBottom: '1rem' }}>
                      {activeMship.chat && activeMship.chat.map((msg, idx) => (
                        <div key={idx} style={{ 
                          padding: '0.5rem 0.75rem', 
                          borderRadius: '8px', 
                          maxWidth: '75%', 
                          alignSelf: msg.sender === 'user' ? 'flex-start' : 'flex-end',
                          background: msg.sender === 'user' ? 'rgba(255,255,255,0.04)' : 'var(--badge-primary-bg)',
                          color: 'var(--text-primary)',
                          fontSize: '0.8rem',
                          textAlign: 'left'
                        }}>
                          <strong>{msg.sender === 'user' ? 'Student' : 'Mentor'}:</strong> {msg.text}
                        </div>
                      ))}
                    </div>

                    <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '0.5rem' }}>
                      <input type="text" className="form-input" placeholder="Type message..." value={chatInput} onChange={e => setChatInput(e.target.value)} style={{ flex: 1, padding: '0.5rem', fontSize: '0.8rem' }} />
                      <button type="submit" className="btn btn-primary btn-sm"><Send size={14} /></button>
                    </form>
                  </div>

                  {/* Upcoming Live Calls */}
                  <div className="meetings-section glass" style={{ padding: '1.5rem', borderRadius: '12px', height: 'fit-content' }}>
                    <h3 style={{ fontSize: '1rem', fontWeight: '700', marginBottom: '0.75rem' }}>Upcoming Live Calls</h3>
                    <div className="meetings-list" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                      {(!activeMship.meetings || activeMship.meetings.length === 0) ? (
                        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>No live calls scheduled yet.</p>
                      ) : (
                        activeMship.meetings.map((session) => (
                          <div key={session.id || session._id} className="session-card glass" style={{ padding: '0.65rem 0.85rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
                            <div className="session-info" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                              <Calendar size={16} className="text-indigo" style={{ flexShrink: 0 }} />
                              <div>
                                <h4 style={{ fontSize: '0.85rem', margin: 0, fontWeight: '700', color: 'var(--text-primary)' }}>{session.topic}</h4>
                                <p style={{ fontSize: '0.75rem', margin: '0.15rem 0 0 0', color: 'var(--text-secondary)' }}>{session.date} at {session.time}</p>
                              </div>
                            </div>
                            <button 
                              onClick={() => setActiveCallSession(session)}
                              className="btn btn-sm btn-accent" 
                              style={{ fontSize: '0.75rem', padding: '0.35rem 0.75rem' }}
                            >
                              Join Room
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Select a project workspace from the left panel.</p>
            )}
          </div>
        );
      case 'audits':
        return (
          <div className="audit-workspace-section animate-fade-in" style={{ textAlign: 'left' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '1.25rem' }}>Repository Codebase Reviews (Audits)</h3>
            
            {activeAuditId ? (
              <div className="audit-writer-card glass" style={{ padding: '2rem', borderRadius: '12px' }}>
                <button className="btn btn-outline btn-sm" onClick={() => setActiveAuditId(null)} style={{ marginBottom: '1.25rem' }}><ArrowLeft size={12} /> Back to Audits List</button>
                <h4>Audit Request details:</h4>
                <div style={{ background: 'rgba(0,0,0,0.15)', padding: '1rem', borderRadius: '8px', marginBottom: '1.5rem', fontSize: '0.85rem' }}>
                  <p><strong>Project:</strong> {mockAudits.find(a => a.id === activeAuditId).project}</p>
                  <p><strong>Repository URL:</strong> <a href={mockAudits.find(a => a.id === activeAuditId).repo} target="_blank" rel="noreferrer" style={{ color: 'var(--primary)', textDecoration: 'underline' }}>{mockAudits.find(a => a.id === activeAuditId).repo}</a></p>
                  <p><strong>Student Query:</strong> "{mockAudits.find(a => a.id === activeAuditId).query}"</p>
                </div>

                {auditSuccess ? (
                  <div className="app-success-banner" style={{ padding: '1.5rem', justifyContent: 'center' }}>{auditSuccess}</div>
                ) : (
                  <form onSubmit={handleSubmitAuditReport}>
                    <div className="form-group">
                      <label className="form-label">Code Review & Architectural Audit Report (Markdown supported)</label>
                      <textarea className="form-input" rows={6} placeholder="Write your codebase structural feedback here..." value={auditReport} onChange={e => setAuditReport(e.target.value)} required />
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem' }}>Submit Audit Report</button>
                  </form>
                )}
              </div>
            ) : (
              <div className="audits-grid" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {mockAudits.map(audit => (
                  <div key={audit.id} className="dash-audit-card glass" style={{ padding: '1.5rem', borderRadius: '12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h4 style={{ fontSize: '1rem', fontWeight: '700' }}>{audit.project}</h4>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Student: {audit.student}</p>
                      <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Query: "{audit.query}"</p>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.75rem' }}>
                      <span className={`status-pill ${audit.status.toLowerCase()}`} style={{ fontSize: '0.7rem', padding: '0.2rem 0.5rem', borderRadius: '4px', textTransform: 'uppercase', background: audit.status === 'Pending' ? 'rgba(245,158,11,0.12)' : 'rgba(16,185,129,0.12)', color: audit.status === 'Pending' ? 'var(--accent-orange)' : 'var(--accent)' }}>{audit.status}</span>
                      {audit.status === 'Pending' ? (
                        <button className="btn btn-primary btn-sm" onClick={() => { setActiveAuditId(audit.id); setAuditReport(''); }}>
                          <Code size={12} /> Write Audit Report
                        </button>
                      ) : (
                        <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>Report submitted</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      case 'requests':
        const pendingRequests = mentorships.filter(m => m.status === 'Requested' || m.status === 'Accepted');
        return (
          <div className="tutor-section-view animate-fade-in" style={{ textAlign: 'left' }}>
            <h3 className="gradient-text" style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '1rem' }}>Mentorship Inbox</h3>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.8rem', marginBottom: '1.5rem' }}>
              Review mentorship applications sent by students. Approve ready requests to send them the subscription payment gateway link.
            </p>

            {pendingRequests.length === 0 ? (
              <div className="glass" style={{ padding: '3rem', textAlign: 'center', borderRadius: '12px' }}>
                <ClipboardList size={42} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
                <h4 style={{ color: 'var(--text-primary)' }}>Inbox Empty</h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>No pending student requests at this time.</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {pendingRequests.map(req => (
                  <div key={req._id} className="glass" style={{ padding: '1.5rem', borderRadius: '12px', border: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div style={{ flex: 1, marginRight: '2rem' }}>
                      <span style={{ fontSize: '0.72rem', textTransform: 'uppercase', color: 'var(--primary)', fontWeight: '700', display: 'block', marginBottom: '0.25rem' }}>
                        Proposed Project
                      </span>
                      <h4 style={{ color: 'var(--text-primary)', fontSize: '1.1rem', fontWeight: '700', margin: '0 0 0.5rem 0' }}>{req.projectTitle}</h4>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.88rem', lineHeight: '1.4' }}>"{req.projectDescription}"</p>
                      
                      <div style={{ display: 'flex', gap: '1rem', marginTop: '0.75rem', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                        <span>Student ID: <strong>{req.studentId}</strong></span>
                        <span>Rate: <strong>{req.mentor.monthlyRate}</strong></span>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.75rem' }}>
                      <span className={`status-pill ${req.status.toLowerCase()}`} style={{ fontSize: '0.7rem', padding: '0.2rem 0.5rem', borderRadius: '4px', textTransform: 'uppercase', background: req.status === 'Requested' ? 'rgba(245,158,11,0.12)' : 'rgba(16,185,129,0.12)', color: req.status === 'Requested' ? 'var(--accent-orange)' : 'var(--accent)' }}>
                        {req.status === 'Requested' ? 'Awaiting Approval' : 'Awaiting Payment'}
                      </span>
                      
                      {req.status === 'Requested' ? (
                        <button 
                          className="btn btn-primary btn-sm" 
                          onClick={() => handleAcceptRequest(req._id)}
                        >
                          Accept & Request Payment
                        </button>
                      ) : (
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>Pending Payment</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );
      case 'earnings':
        return (
          <div className="mentor-earnings-pane animate-fade-in" style={{ textAlign: 'left' }}>
            <h3 style={{ fontSize: '1.2rem', fontWeight: '700', marginBottom: '1.25rem' }}>Earnings & Payout Transactions</h3>
            <div className="overview-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '2rem' }}>
              <div className="quick-stat-item glass" style={{ minWidth: 'auto', padding: '1.25rem' }}>
                <span className="stat-label">Guided Subscriptions</span>
                <span className="stat-val">$298.00</span>
              </div>
              <div className="quick-stat-item glass" style={{ minWidth: 'auto', padding: '1.25rem' }}>
                <span className="stat-label">Codebase Audits</span>
                <span className="stat-val">$49.00</span>
              </div>
              <div className="quick-stat-item glass" style={{ minWidth: 'auto', padding: '1.25rem' }}>
                <span className="stat-label">Pending Payout</span>
                <span className="stat-val">$347.00</span>
              </div>
            </div>
          </div>
        );
      case 'settings':
        return (
          <div className="tutor-section-view glass" style={{ padding: '2rem', borderRadius: '12px', textAlign: 'left' }}>
            <h3 className="gradient-text" style={{ fontSize: '1.25rem', marginBottom: '1.5rem', fontWeight: '700' }}>Mentor Settings</h3>
            <div className="form-group" style={{ maxWidth: '350px' }}>
              <label className="form-label">Active Testing Profile</label>
              <select className="project-select-dropdown" value={selectedMentorId} onChange={(e) => { setSelectedMentorId(e.target.value); setActiveTab('projects'); }} style={{ width: '100%' }}>
                {currentUser && (
                  <option value={currentUser._id}>{currentUser.name} (You)</option>
                )}
                <option value="mentor_1">Sarah Jenkins (Staff Engineer Microsoft)</option>
                <option value="mentor_2">Alex Rivera (Senior Cloud Google)</option>
              </select>
            </div>
            <div style={{ marginTop: '2rem', borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
              <h4 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem', fontSize: '0.95rem', fontWeight: '600' }}>Mentor Preferences</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Set your maximum active student capacity and configure repo commit alerts.</p>
            </div>
          </div>
        );
      case 'doubts':
        return <DoubtSolver tutorId={selectedMentorId} API_URL={API_URL} portalRole="mentor" />;
      default:
        return null;
    }
  };

  const menuItems = [
    { id: 'earnings', label: 'Earnings', icon: Wallet },
    { id: 'settings', label: 'Profile Settings', icon: Settings, always: true }
  ];

  return (
    <div className="tutor-dashboard-container animate-fade-in" style={{ display: 'flex', minHeight: 'calc(100vh - 72px)', marginTop: '0' }}>
      <aside className="tutor-sidebar glass">
        <div className="tutor-profile-header">
          <img src={currentUser?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200'} alt={currentUser?.name} className="tutor-dashboard-avatar" />
          <h4 className="tutor-dashboard-name">{currentUser?.name || 'Mentor'}</h4>
          <span className="tutor-dashboard-tagline">{currentUser?.role || 'Project Mentor'}</span>
          <span className={`status-badge approved`} style={{ background: 'rgba(16,185,129,0.12)', color: 'var(--accent)', border: '1px solid rgba(16,185,129,0.2)' }}>Mentor Portal</span>
        </div>

        <nav className="tutor-nav-links">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button 
                key={item.id} 
                onClick={() => {
                  setActiveTab(item.id);
                  navigate(`/mentor-portal?tab=${item.id}`);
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

      {/* Premium Video Conference Overlay */}
      {activeCallSession && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(10, 10, 12, 0.96)',
          zIndex: 9999,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2rem',
          backdropFilter: 'blur(20px)',
          animation: 'fadeIn 0.3s ease-out'
        }}>
          {/* Top Info Bar */}
          <div style={{
            position: 'absolute',
            top: '2rem',
            left: '2rem',
            right: '2rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            color: '#fff'
          }}>
            <div>
              <span className="badge badge-accent" style={{ fontSize: '0.65rem', background: '#10b981', color: '#fff', display: 'inline-flex', alignItems: 'center', gap: '0.25rem', marginBottom: '0.4rem', border: 'none' }}>
                <span className="live-pulse"></span> LIVE CONFERENCE
              </span>
              <h2 style={{ fontSize: '1.25rem', fontWeight: '800', margin: 0, color: '#fff' }}>{activeCallSession.topic}</h2>
              <span style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>Scheduled at {activeCallSession.date} • {activeCallSession.time}</span>
            </div>
            <div style={{ background: 'rgba(255,255,255,0.06)', padding: '0.5rem 1rem', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.1)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#fff' }}>
              <span style={{ width: '8px', height: '8px', background: '#10b981', borderRadius: '50%' }}></span>
              <span>Encrypted Matrik Tunnel Peer (100% Secure)</span>
            </div>
          </div>

          {/* Video Feeds Grid */}
          <div style={{
            width: '100%',
            maxWidth: '1100px',
            height: '60vh',
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '1.5rem',
            marginTop: '2rem',
            marginBottom: '2rem',
            position: 'relative'
          }}>
            {/* Peer Feed (Student) */}
            <div style={{
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '16px',
              overflow: 'hidden',
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              <img 
                src={activeMship?.studentAvatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=600'}
                alt="Student Webcam" 
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <div style={{
                position: 'absolute',
                bottom: '1rem',
                left: '1rem',
                background: 'rgba(0,0,0,0.6)',
                padding: '0.35rem 0.75rem',
                borderRadius: '6px',
                color: '#fff',
                fontSize: '0.8rem',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem'
              }}>
                <span style={{ width: '6px', height: '6px', background: '#10b981', borderRadius: '50%', display: 'inline-block' }}></span>
                <span>{activeMship?.studentName || 'Student'} (Connected)</span>
              </div>
              <div style={{
                position: 'absolute',
                top: '1rem',
                right: '1rem',
                background: 'rgba(164, 53, 240, 0.6)',
                padding: '0.25rem 0.5rem',
                borderRadius: '4px',
                color: '#fff',
                fontSize: '0.7rem',
                fontWeight: '700'
              }}>
                ⚡ Speaking
              </div>
            </div>

            {/* Self Feed (Mentor) */}
            <div style={{
              background: 'rgba(255,255,255,0.02)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: '16px',
              overflow: 'hidden',
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}>
              {cameraOff ? (
                <div style={{ color: 'rgba(255,255,255,0.3)', fontSize: '0.9rem', textAlign: 'center' }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>📷</div>
                  Camera is turned off
                </div>
              ) : (
                <img 
                  src={currentUser?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=600'} 
                  alt="Mentor Webcam" 
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                />
              )}
              <div style={{
                position: 'absolute',
                bottom: '1rem',
                left: '1rem',
                background: 'rgba(0,0,0,0.6)',
                padding: '0.35rem 0.75rem',
                borderRadius: '6px',
                color: '#fff',
                fontSize: '0.8rem',
                fontWeight: '600',
                display: 'flex',
                alignItems: 'center',
                gap: '0.4rem'
              }}>
                <span>{currentUser?.name} (You)</span>
              </div>
              {micMuted && (
                <div style={{
                  position: 'absolute',
                  top: '1rem',
                  right: '1rem',
                  background: 'rgba(239, 68, 68, 0.8)',
                  padding: '0.25rem 0.5rem',
                  borderRadius: '4px',
                  color: '#fff',
                  fontSize: '0.7rem',
                  fontWeight: '700'
                }}>
                  🎙️ Muted
                </div>
              )}
            </div>
          </div>

          {/* Screen sharing mock overlay */}
          {screenSharing && (
            <div style={{
              position: 'absolute',
              top: '15vh',
              left: '5vw',
              right: '5vw',
              height: '50vh',
              background: 'rgba(0, 0, 0, 0.95)',
              borderRadius: '16px',
              border: '2px solid var(--primary)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 1000,
              boxShadow: '0 0 40px rgba(164, 53, 240, 0.3)'
            }}>
              <h3 style={{ color: '#fff', fontWeight: '800', marginBottom: '0.5rem' }}>🖥️ Reviewing Student Codebase</h3>
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>Reviewing active live edit session</p>
              <div style={{ background: '#1e1e1e', width: '90%', height: '65%', borderRadius: '8px', padding: '1rem', fontFamily: 'monospace', fontSize: '0.78rem', color: '#10b981', textAlign: 'left', overflow: 'hidden' }}>
                <span style={{ color: '#e06c75' }}>import</span> React, &#123; useState, useEffect &#125; <span style={{ color: '#e06c75' }}>from</span> <span style={{ color: '#98c379' }}>'react'</span>;<br/>
                <span style={{ color: '#c678dd' }}>function</span> <span style={{ color: '#61afef' }}>VideoConference</span>() &#123;<br/>
                &nbsp;&nbsp;<span style={{ color: '#c678dd' }}>return</span> (<br/>
                &nbsp;&nbsp;&nbsp;&nbsp;&lt;<span style={{ color: '#e06c75' }}>div</span> className=<span style={{ color: '#98c379' }}>"live-room"</span>&gt;<br/>
                &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&lt;<span style={{ color: '#e06c75' }}>h1</span>&gt;Matrik Live Call Tunnel Active&lt;/<span style={{ color: '#e06c75' }}>h1</span>&gt;<br/>
                &nbsp;&nbsp;&nbsp;&nbsp;&lt;/<span style={{ color: '#e06c75' }}>div</span>&gt;<br/>
                &nbsp;&nbsp;);<br/>
                &#125;
              </div>
              <button className="btn btn-sm btn-outline" onClick={() => setScreenSharing(false)} style={{ marginTop: '1.25rem', borderColor: 'var(--primary)', color: '#fff' }}>
                Stop Screen Share
              </button>
            </div>
          )}

          {/* Media Control Bar */}
          <div style={{
            display: 'flex',
            gap: '1.25rem',
            alignItems: 'center',
            background: 'rgba(255,255,255,0.05)',
            border: '1px solid rgba(255,255,255,0.1)',
            padding: '1rem 2rem',
            borderRadius: '100px',
            boxShadow: '0 8px 32px rgba(0,0,0,0.3)'
          }}>
            <button 
              onClick={() => setMicMuted(!micMuted)}
              style={{
                background: micMuted ? 'rgba(239, 68, 68, 0.2)' : 'rgba(255,255,255,0.06)',
                border: micMuted ? '1px solid rgba(239, 68, 68, 0.4)' : '1px solid rgba(255,255,255,0.1)',
                color: micMuted ? '#f87171' : '#fff',
                width: '45px',
                height: '45px',
                borderRadius: '50%',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s'
              }}
              title={micMuted ? "Unmute Mic" : "Mute Mic"}
            >
              🎙️
            </button>
            <button 
              onClick={() => setCameraOff(!cameraOff)}
              style={{
                background: cameraOff ? 'rgba(239, 68, 68, 0.2)' : 'rgba(255,255,255,0.06)',
                border: cameraOff ? '1px solid rgba(239, 68, 68, 0.4)' : '1px solid rgba(255,255,255,0.1)',
                color: cameraOff ? '#f87171' : '#fff',
                width: '45px',
                height: '45px',
                borderRadius: '50%',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s'
              }}
              title={cameraOff ? "Turn Camera On" : "Turn Camera Off"}
            >
              📷
            </button>
            <button 
              onClick={() => setScreenSharing(!screenSharing)}
              style={{
                background: screenSharing ? 'rgba(164, 53, 240, 0.2)' : 'rgba(255,255,255,0.06)',
                border: screenSharing ? '1px solid rgba(164, 53, 240, 0.4)' : '1px solid rgba(255,255,255,0.1)',
                color: screenSharing ? '#a5b4fc' : '#fff',
                width: '45px',
                height: '45px',
                borderRadius: '50%',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.2s'
              }}
              title={screenSharing ? "Share Screen" : "Stop Screen Share"}
            >
              🖥️
            </button>
            <div style={{ width: '1px', height: '30px', background: 'rgba(255,255,255,0.1)' }}></div>
            <button 
              onClick={() => {
                setActiveCallSession(null);
                setScreenSharing(false);
              }}
              style={{
                background: '#ef4444',
                border: 'none',
                color: '#fff',
                padding: '0.65rem 1.5rem',
                borderRadius: '100px',
                fontWeight: '700',
                cursor: 'pointer',
                boxShadow: '0 4px 15px rgba(239, 68, 68, 0.4)',
                fontSize: '0.85rem'
              }}
            >
              🔴 End Meeting
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
