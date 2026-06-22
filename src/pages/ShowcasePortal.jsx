import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  GitBranch, 
  ExternalLink, 
  Clock, 
  CheckCircle2, 
  Star, 
  UserCheck, 
  MessageSquarePlus, 
  FileText,
  CreditCard
} from 'lucide-react';
import './ShowcasePortal.css';

// Inline Github Icon to replace deprecated lucide-react brand icons
const GithubIcon = (props) => (
  <svg 
    viewBox="0 0 24 24" 
    width="16" 
    height="16" 
    stroke="currentColor" 
    strokeWidth="2" 
    fill="none" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    {...props}
  >
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

export default function ShowcasePortal() {
  const { currentUser, mentors, reviewRequests, submitReviewRequest } = useApp();
  
  const [isRequestOpen, setIsRequestOpen] = useState(false);
  const [selectedReviewerId, setSelectedReviewerId] = useState('');
  const [requestText, setRequestText] = useState('');
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Available mentors for quick project review
  const availableReviewers = mentors.filter(m => m.id !== 'mentor-1'); 

  const handleRequestSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    if (!selectedReviewerId || !requestText.trim()) return;

    const reviewer = availableReviewers.find(r => r.id === selectedReviewerId);
    if (!reviewer) return;

    const result = await submitReviewRequest(
      reviewer.name,
      reviewer.company,
      reviewer.avatar,
      requestText
    );

    if (result.success) {
      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        setIsRequestOpen(false);
        setSelectedReviewerId('');
        setRequestText('');
      }, 1800);
    } else {
      setErrorMessage(result.error || 'Failed to submit review request.');
    }
  };

  const projectStack = ['React', 'Node.js', 'Express', 'Vite', 'CSS Variables', 'MongoDB'];

  return (
    <div className="showcase-container animate-fade-in">
      {/* Project Showcase Header Card */}
      <section className="project-display-card glass">
        <div className="project-info-header">
          <div className="project-title-area">
            <span className="badge badge-accent">Featured Project</span>
            <h2>{currentUser?.currentProject?.title || 'Matrik Platform'}</h2>
            <p className="project-desc">{currentUser?.currentProject?.description || 'Project details workspace.'}</p>
          </div>
          <div className="project-links">
            <a href={`https://${currentUser?.currentProject?.github || 'github.com'}`} target="_blank" rel="noreferrer" className="btn btn-sm btn-outline">
              <GithubIcon /> Repository
            </a>
            <a href={`https://${currentUser?.currentProject?.demo || 'vercel.app'}`} target="_blank" rel="noreferrer" className="btn btn-sm btn-primary">
              <ExternalLink size={16} /> Live Demo
            </a>
          </div>
        </div>

        <div className="project-tech-stack">
          <span className="tech-stack-label">Stack:</span>
          <div className="tech-tags">
            {projectStack.map(t => <span key={t} className="tech-tag tag-teach" style={{ background: 'rgba(99, 102, 241, 0.05)', color: '#a5b4fc', border: '1px solid rgba(99, 102, 241, 0.15)' }}>{t}</span>)}
          </div>
        </div>
      </section>

      {/* Grid Layout: Sent Requests vs Tutor Reviews */}
      <div className="showcase-grid-layout">
        
        {/* Left: Project Review Requests History */}
        <div className="review-history-section">
          <div className="section-header-row">
            <h3>Sent Project Review Requests</h3>
            <button className="btn btn-sm btn-accent" onClick={() => setIsRequestOpen(true)}>
              <MessageSquarePlus size={16} /> Request Project Review
            </button>
          </div>

          <div className="requests-list">
            {reviewRequests.map((req) => (
              <div key={req._id || req.id} className="request-card glass">
                
                {/* Header */}
                <div className="request-card-header">
                  <div className="reviewer-info">
                    <img src={req.avatar} alt={req.requestedMentor} className="reviewer-avatar-mini" />
                    <div>
                      <h4>{req.requestedMentor}</h4>
                      <p className="reviewer-meta-text">Tutor @ {req.company}</p>
                    </div>
                  </div>
                  <span className={`badge ${req.status === 'Reviewed' ? 'badge-accent' : 'badge-orange animate-pulse-slow'}`}>
                    {req.status}
                  </span>
                </div>

                {/* Question Details */}
                <div className="request-card-details">
                  <span className="meta-label">Your Ask ({req.requestDate}):</span>
                  <p className="ask-text">"{req.reviewMessage}"</p>
                </div>

                {/* Feedback suggestions */}
                {req.feedback ? (
                  <div className="feedback-response glass">
                    <div className="feedback-header">
                      <span className="reviewer-name-badge">✓ Suggestions from {req.feedback.reviewer}</span>
                      <span className="feedback-rating">
                        {Array.from({ length: req.feedback.rating }).map((_, i) => (
                          <Star key={i} size={12} className="star-filled" />
                        ))}
                      </span>
                    </div>
                    <p className="feedback-comments">"{req.feedback.comments}"</p>
                    <span className="feedback-date">Received on {req.feedback.date}</span>
                  </div>
                ) : (
                  <div className="feedback-pending">
                    <Clock size={16} />
                    <span>Awaiting review. Reviewer tutors typically reply within 24 hours.</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right: Project Tutor Directory */}
        <aside className="reviewers-sidebar glass">
          <div className="sidebar-title">
            <UserCheck size={18} className="text-emerald" />
            <h3>Available Review Tutors</h3>
          </div>
          <p className="sidebar-subtitle">Send a focused review request to get design and architecture suggestions.</p>
          
          <div className="experts-list" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {availableReviewers.map((exp) => (
              <div key={exp.id} className="expert-item-card glass" style={{ flexDirection: 'column', alignItems: 'stretch', padding: '1rem' }}>
                <div style={{ display: 'flex', gap: '0.85rem', marginBottom: '0.65rem' }}>
                  <img src={exp.avatar} alt={exp.name} className="expert-avatar-sidebar" />
                  <div className="expert-details-sidebar">
                    <h4 style={{ margin: 0 }}>{exp.name}</h4>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{exp.title} at <strong>{exp.company}</strong></p>
                  </div>
                </div>

                <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginBottom: '0.65rem' }}>
                  {exp.experience}
                </p>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem', marginBottom: '0.85rem' }}>
                  {exp.skills.map(s => (
                    <span key={s} className="tag-micro" style={{ background: 'rgba(255,255,255,0.02)', color: 'var(--text-secondary)' }}>{s}</span>
                  ))}
                </div>

                <div style={{ 
                  background: 'rgba(16, 185, 129, 0.03)', 
                  border: '1px solid rgba(16, 185, 129, 0.15)', 
                  padding: '0.5rem', 
                  borderRadius: '6px', 
                  fontSize: '0.7rem',
                  color: 'var(--text-primary)',
                  marginBottom: '0.85rem'
                }}>
                  <strong>Service:</strong> Deep project critique, performance checks, architecture review, and written design suggestions.
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong style={{ color: 'var(--accent)', fontSize: '0.95rem' }}>$49 / review</strong>
                  <button 
                    className="btn btn-sm btn-primary" 
                    onClick={() => { setSelectedReviewerId(exp.id); setIsRequestOpen(true); }}
                  >
                    Request Review
                  </button>
                </div>
              </div>
            ))}
          </div>
        </aside>

      </div>

      {/* Review Request Modal */}
      {isRequestOpen && (
        <div className="modal-backdrop flex-center">
          <div className="modal-content glass animate-fade-in" style={{ maxWidth: '520px', width: '95%' }}>
            {!isSuccess ? (
              <form onSubmit={handleRequestSubmit}>
                <div className="modal-header">
                  <h3>Submit Project Review Request</h3>
                  <button type="button" className="close-btn" onClick={() => setIsRequestOpen(false)}>×</button>
                </div>
                
                <div className="modal-body" style={{ gap: '1.25rem', display: 'flex', flexDirection: 'column' }}>
                  
                  {errorMessage && (
                    <div className="badge badge-orange" style={{ background: 'rgba(244, 63, 94, 0.1)', color: '#f43f5e', borderColor: 'rgba(244, 63, 94, 0.2)', width: '100%', justifyContent: 'center', textTransform: 'none' }}>
                      {errorMessage}
                    </div>
                  )}

                  <div className="form-group">
                    <label className="form-label">Reviewer Tutor</label>
                    <select 
                      className="form-select"
                      value={selectedReviewerId}
                      onChange={(e) => setSelectedReviewerId(e.target.value)}
                      required
                    >
                      <option value="">-- Choose a project tutor --</option>
                      {availableReviewers.map(exp => (
                        <option key={exp.id} value={exp.id}>
                          {exp.name} ({exp.title} @ {exp.company})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">What do you want reviewed?</label>
                    <textarea 
                      className="form-textarea" 
                      rows="4" 
                      placeholder="e.g. Please check my CSS custom properties file for clean variables design and advise on font hierarchy options..."
                      value={requestText}
                      onChange={(e) => setRequestText(e.target.value)}
                      required
                    ></textarea>
                    <span className="form-help-text">Be specific to get the best suggestions from the mentor.</span>
                  </div>

                  <div className="swap-offer-pill" style={{ background: 'rgba(16, 185, 129, 0.08)', color: '#6ee7b7', borderColor: 'rgba(16, 185, 129, 0.2)', padding: '0.65rem', borderRadius: '8px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <CreditCard size={16} />
                    <span>Review Cost: <strong>$49.00</strong> (Billed to wallet balance. Balance: ${currentUser?.walletBalance?.toFixed(2) || '0.00'})</span>
                  </div>
                </div>

                <div className="modal-footer">
                  <button type="button" className="btn btn-outline" onClick={() => setIsRequestOpen(false)}>Cancel</button>
                  <button type="submit" className="btn btn-accent">Submit & Pay $49</button>
                </div>
              </form>
            ) : (
              <div className="modal-success flex-center">
                <CheckCircle2 size={48} className="text-emerald animate-pulse-slow" />
                <h3>Project Review Request Submitted!</h3>
                <p>Your project details have been sent to the tutor. They will analyze it and provide design suggestions soon.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
