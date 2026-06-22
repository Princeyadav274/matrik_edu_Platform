import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { 
  CheckSquare, 
  Clock, 
  CheckCircle2, 
  Plus, 
  Send, 
  Video, 
  Calendar,
  MessageSquare,
  Sparkles,
  ClipboardList,
  FolderOpen,
  UserCheck,
  CreditCard,
  User,
  Star
} from 'lucide-react';
import './MentorHub.css';

export default function MentorHub() {
  const { 
    mentors, 
    mentorships, 
    activeMentorshipId, 
    setActiveMentorshipId, 
    activeMentorship, 
    addMilestoneTask, 
    updateMilestoneStatus, 
    sendMentorMessage, 
    subscribeToMentor,
    currentUser,
    requestMentorship,
    payForMentorship,
    fetchData,
    fetchMentorshipsOnly,
    bookMentorshipMeeting
  } = useApp();

  const [newTaskText, setNewTaskText] = useState('');
  const [chatInput, setChatInput] = useState('');
  
  // Guided project hiring modal states
  const [isHiringModalOpen, setIsHiringModalOpen] = useState(false);
  const [hiringMentor, setHiringMentor] = useState(null);
  const [newProjectTitle, setNewProjectTitle] = useState('');
  const [newProjectDesc, setNewProjectDesc] = useState('');
  const [hiringError, setHiringError] = useState('');

  // Dynamic Meetings from active mentorship
  const bookedSessions = activeMentorship?.meetings || [];

  // Video Conference states
  const [activeCallSession, setActiveCallSession] = useState(null);
  const [micMuted, setMicMuted] = useState(false);
  const [cameraOff, setCameraOff] = useState(false);
  const [screenSharing, setScreenSharing] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [bookingTopic, setBookingTopic] = useState('');
  const [showScheduler, setShowScheduler] = useState(false);

  // Billing & Stripe simulation states
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [processingStep, setProcessingStep] = useState('');
  const [billingError, setBillingError] = useState('');
  const [isToppingUp, setIsToppingUp] = useState(false);

  const availableSlots = [
    { date: 'June 19, 2026', time: '3:00 PM (IST)' },
    { date: 'June 20, 2026', time: '10:00 AM (IST)' },
    { date: 'June 21, 2026', time: '5:30 PM (IST)' }
  ];

  const handleCardNumberChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 16) value = value.slice(0, 16);
    const matches = value.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];

    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }

    if (parts.length > 0) {
      setCardNumber(parts.join(' '));
    } else {
      setCardNumber(value);
    }
  };

  const handleExpiryChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 4) value = value.slice(0, 4);
    if (value.length >= 2) {
      setCardExpiry(`${value.slice(0, 2)}/${value.slice(2)}`);
    } else {
      setCardExpiry(value);
    }
  };

  const handleSimulatedTopup = async () => {
    setIsToppingUp(true);
    setBillingError('');
    try {
      const res = await fetch(`http://localhost:5000/api/admin/users/${currentUser._id}/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ walletBalance: (currentUser.walletBalance || 0) + 150 })
      });
      const data = await res.json();
      if (data.success) {
        await fetchData();
      } else {
        setBillingError('Failed to top up wallet balance.');
      }
    } catch (err) {
      console.error(err);
      setBillingError('Could not connect to server.');
    } finally {
      setIsToppingUp(false);
    }
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    if (!cardNumber || !cardExpiry || !cardCvc || !cardName) {
      setBillingError('Please complete all credit card fields.');
      return;
    }
    
    // Quick validation
    if (cardNumber.replace(/\s/g, '').length < 16) {
      setBillingError('Invalid card number. Must be 16 digits.');
      return;
    }
    if (cardExpiry.length < 5) {
      setBillingError('Invalid expiry date. Must be MM/YY.');
      return;
    }
    if (cardCvc.length < 3) {
      setBillingError('Invalid CVV code. Must be 3 digits.');
      return;
    }

    const rateNumber = parseFloat(activeMentorship.mentor.monthlyRate?.replace('$', '').split('/')[0]) || 149;
    if (currentUser?.walletBalance < rateNumber) {
      setBillingError('Insufficient wallet balance to cover subscription fee. Please add credits.');
      return;
    }

    setBillingError('');
    setIsProcessingPayment(true);
    
    const steps = [
      'Establishing secure SSL connection to Stripe gateway...',
      'Authorizing credit card credentials with escrow...',
      'Deducting Matrik tuition subscription credits...',
      'Activating student-mentor Kanban milestone environment...'
    ];
    
    for (let i = 0; i < steps.length; i++) {
      setProcessingStep(steps[i]);
      await new Promise(resolve => setTimeout(resolve, 800));
    }
    
    try {
      const result = await payForMentorship(activeMentorship._id);
      if (result.success) {
        setCardName('');
        setCardNumber('');
        setCardExpiry('');
        setCardCvc('');
      } else {
        setBillingError(result.error || 'Payment processing error.');
      }
    } catch (err) {
      setBillingError('Connection error. Failed to reach transaction processor.');
    } finally {
      setIsProcessingPayment(false);
    }
  };

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTaskText.trim() || !activeMentorship) return;
    addMilestoneTask(activeMentorship._id, newTaskText);
    setNewTaskText('');
  };

  // Poll mentorships for live updates every 5 seconds
  React.useEffect(() => {
    if (currentUser?._id) {
      fetchMentorshipsOnly();
      const interval = setInterval(fetchMentorshipsOnly, 5000);
      return () => clearInterval(interval);
    }
  }, [currentUser?._id]);

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!chatInput.trim() || !activeMentorship) return;
    sendMentorMessage(activeMentorship._id, chatInput, 'user');
    setChatInput('');
  };

  const handleBookSession = async (e) => {
    e.preventDefault();
    if (!selectedSlot || !bookingTopic.trim() || !activeMentorship) return;
    const slotObj = JSON.parse(selectedSlot);
    
    try {
      const res = await bookMentorshipMeeting(activeMentorship._id, slotObj.date, slotObj.time, bookingTopic);
      if (res.success) {
        setBookingTopic('');
        setSelectedSlot('');
        setShowScheduler(false);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenHiring = () => {
    setHiringMentor(mentors[0]); // Default to first mentor
    setNewProjectTitle('');
    setNewProjectDesc('');
    setHiringError('');
    setIsHiringModalOpen(true);
  };

  const handleHireSubmit = async (e) => {
    e.preventDefault();
    setHiringError('');
    if (!hiringMentor || !newProjectTitle.trim()) return;
    
    const result = await requestMentorship(hiringMentor, newProjectTitle, newProjectDesc);
    if (result.success) {
      setIsHiringModalOpen(false);
    } else {
      setHiringError(result.error || 'Failed to request mentorship.');
    }
  };

  return (
    <div className="mentor-hub-container animate-fade-in">
      
      {/* Selector and hiring header row */}
      <header className="workspace-header-bar glass" style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center', 
        padding: '1rem 1.5rem', 
        borderRadius: 'var(--radius-md)',
        marginBottom: '1.5rem'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
          <FolderOpen className="text-indigo" size={24} />
          <div style={{ display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600, textTransform: 'uppercase' }}>Active Workspace</span>
            {mentorships.length > 0 ? (
              <select 
                className="form-select" 
                style={{ padding: '0.35rem 2.25rem 0.35rem 0.75rem', width: 'auto', backgroundPosition: 'right 0.75rem center', border: '1px solid var(--border)' }}
                value={activeMentorshipId || ''} 
                onChange={(e) => setActiveMentorshipId(e.target.value)}
              >
                {mentorships.map(m => (
                  <option key={m._id} value={m._id}>
                    {m.projectTitle} ({m.status || 'Active'})
                  </option>
                ))}
              </select>
            ) : (
              <strong style={{ fontSize: '0.95rem' }}>No Active Project</strong>
            )}
          </div>
        </div>

        <button className="btn btn-sm btn-primary" onClick={handleOpenHiring}>
          <Plus size={16} /> Start New Guided Project
        </button>
      </header>

      {/* Render workspace when a project is selected */}
      {activeMentorship ? (
        activeMentorship.status === 'Requested' ? (
          /* REQUESTED STATE: Awaiting Mentor Approval */
          <div className="glass" style={{ padding: '3rem 2rem', borderRadius: '16px', border: '1px solid var(--border)', textAlign: 'center', maxWidth: '800px', margin: '2rem auto' }}>
            <Clock size={48} className="text-indigo animate-pulse-slow" style={{ marginBottom: '1.5rem', margin: '0 auto 1.5rem auto' }} />
            
            <h2 className="gradient-text" style={{ fontSize: '1.6rem', fontWeight: '800', marginBottom: '0.5rem' }}>Mentorship Request Pending Approval</h2>
            <p style={{ color: 'var(--text-secondary)', maxWidth: '580px', margin: '0 auto 2rem auto', fontSize: '0.9rem', lineHeight: '1.5' }}>
              Your application for project mentorship is currently being reviewed by your selected mentor, <strong>{activeMentorship.mentor.name}</strong>. Once they approve the project details, you will be prompted to authorize billing.
            </p>

            {/* Timeline Graphic */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', maxWidth: '500px', margin: '0 auto 2.5rem auto', position: 'relative' }}>
              <div style={{ position: 'absolute', top: '15px', left: '10%', right: '10%', height: '2px', background: 'rgba(255,255,255,0.06)', zIndex: 0 }}>
                <div style={{ width: '50%', height: '100%', background: 'var(--primary)' }}></div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', zIndex: 1 }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--primary)', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: '700' }}>✓</div>
                <span style={{ fontSize: '0.72rem', fontWeight: '600', color: 'var(--text-primary)' }}>Submitted</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', zIndex: 1 }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#3b82f6', color: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: '700', border: '2px solid var(--border)' }} className="animate-pulse">2</div>
                <span style={{ fontSize: '0.72rem', fontWeight: '600', color: 'var(--text-primary)' }}>Mentor Review</span>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.5rem', zIndex: 1 }}>
                <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(255,255,255,0.02)', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: '700', border: '2px solid var(--border)' }}>3</div>
                <span style={{ fontSize: '0.72rem', fontWeight: '600', color: 'var(--text-muted)' }}>Payment</span>
              </div>
            </div>

            {/* Application Summary Box */}
            <div className="glass" style={{ padding: '1.25rem', borderRadius: '12px', textAlign: 'left', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-light)' }}>
              <h4 style={{ fontSize: '0.8rem', textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: '0.75rem', fontWeight: '700', letterSpacing: '0.05em' }}>Request Summary</h4>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-primary)', marginBottom: '0.35rem' }}><strong>Project Name:</strong> {activeMentorship.projectTitle}</p>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}><strong>Description:</strong> "{activeMentorship.projectDescription || 'No overview provided'}"</p>
              <div style={{ display: 'flex', gap: '1.5rem', borderTop: '1px solid var(--border-light)', paddingTop: '0.75rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                <span>Requested Mentor: <strong>{activeMentorship.mentor.name}</strong></span>
                <span>Proposed Rate: <strong style={{ color: 'var(--primary)' }}>{activeMentorship.mentor.monthlyRate}</strong></span>
              </div>
            </div>
          </div>
        ) : activeMentorship.status === 'Accepted' ? (
          /* ACCEPTED STATE: Secure Credit Card Stripe-like Payment form */
          <div style={{ maxWidth: '850px', margin: '2rem auto', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem', textAlign: 'left' }} className="animate-fade-in">
            {/* Left: Summary & Wallet Balance */}
            <div className="glass" style={{ padding: '2rem', borderRadius: '16px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <span style={{ fontSize: '0.7rem', textTransform: 'uppercase', color: 'var(--accent)', fontWeight: '800', letterSpacing: '0.05em' }}>Subscription Approval</span>
                <h2 style={{ fontSize: '1.35rem', fontWeight: '800', color: 'var(--text-primary)', marginTop: '0.25rem', marginBottom: '0.75rem' }}>Mentor Ready to Begin!</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', lineHeight: '1.5', marginBottom: '1.5rem' }}>
                  Great news! <strong>{activeMentorship.mentor.name}</strong> reviewed and accepted your guided project request. Authorize the monthly subscription fee below to unlock your active workspace.
                </p>

                <div className="glass" style={{ padding: '1rem', borderRadius: '8px', border: '1px solid var(--border-light)', background: 'rgba(255,255,255,0.01)', marginBottom: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
                    <span>Mentorship Rate ({activeMentorship.mentor.name})</span>
                    <strong>{activeMentorship.mentor.monthlyRate || '$149/mo'}</strong>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    <span>Access Duration</span>
                    <span>1 Month (Renewable)</span>
                  </div>
                  <div style={{ borderTop: '1px solid var(--border-light)', marginTop: '0.75rem', paddingTop: '0.75rem', display: 'flex', justifyContent: 'space-between', fontWeight: '800', color: 'var(--primary)', fontSize: '1rem' }}>
                    <span>Total Due Now</span>
                    <span>{activeMentorship.mentor.monthlyRate || '$149.00'}</span>
                  </div>
                </div>
              </div>

              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                  <span>Current Wallet Balance:</span>
                  <strong style={{ color: 'var(--text-primary)', fontSize: '0.95rem' }}>${currentUser?.walletBalance?.toFixed(2) || '0.00'}</strong>
                </div>

                {currentUser?.walletBalance < (parseFloat(activeMentorship.mentor.monthlyRate?.replace('$', '')) || 149) ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <div className="badge badge-orange" style={{ background: 'rgba(245,158,11,0.08)', color: 'var(--accent-orange)', borderColor: 'rgba(245,158,11,0.15)', padding: '0.75rem', textTransform: 'none', display: 'block', fontSize: '0.78rem', lineHeight: '1.4' }}>
                      ⚠️ Insufficient wallet funds. Please top up your simulated wallet to complete this purchase.
                    </div>
                    <button 
                      type="button" 
                      onClick={handleSimulatedTopup} 
                      disabled={isToppingUp}
                      className="btn btn-secondary btn-sm"
                      style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                    >
                      {isToppingUp ? 'Adding credits...' : 'Simulate $150 Wallet Credit'}
                    </button>
                  </div>
                ) : (
                  <div className="badge badge-accent" style={{ background: 'rgba(16,185,129,0.08)', color: '#10b981', borderColor: 'rgba(16,185,129,0.15)', padding: '0.5rem', width: '100%', justifyContent: 'center' }}>
                    ✓ Sufficient Wallet Balance Available
                  </div>
                )}
              </div>
            </div>

            {/* Right: Stripe Simulated Credit Card Checkout */}
            <div className="glass" style={{ padding: '2rem', borderRadius: '16px', border: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '1.5rem' }}>
                <CreditCard className="text-indigo" size={18} />
                <h3 style={{ fontSize: '1rem', fontWeight: '800', color: 'var(--text-primary)', margin: 0 }}>Stripe Secure Checkout</h3>
              </div>

              {billingError && (
                <div className="badge badge-orange" style={{ background: 'rgba(244,63,94,0.08)', color: '#f43f5e', borderColor: 'rgba(244,63,94,0.15)', padding: '0.75rem', marginBottom: '1rem', textTransform: 'none', width: '100%', display: 'block' }}>
                  {billingError}
                </div>
              )}

              {isProcessingPayment ? (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', padding: '3rem 1rem', textAlign: 'center' }}>
                  <svg className="animate-spin" style={{ animation: 'spin 2s linear infinite', width: '36px', height: '36px', color: 'var(--primary)' }} xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  <p style={{ color: 'var(--text-primary)', fontSize: '0.9rem', fontWeight: '600' }}>{processingStep}</p>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>Securing digital asset key exchange...</span>
                </div>
              ) : (
                <form onSubmit={handlePaymentSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                  <div className="form-group">
                    <label className="form-label" style={{ fontSize: '0.75rem', fontWeight: '600' }}>Name on Card</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder="e.g. John Doe"
                      value={cardName}
                      onChange={e => setCardName(e.target.value)}
                      required 
                    />
                  </div>
                  
                  <div className="form-group">
                    <label className="form-label" style={{ fontSize: '0.75rem', fontWeight: '600' }}>Card Number</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder="4242 4242 4242 4242"
                      value={cardNumber}
                      onChange={handleCardNumberChange}
                      required 
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                    <div className="form-group">
                      <label className="form-label" style={{ fontSize: '0.75rem', fontWeight: '600' }}>Expiration Date</label>
                      <input 
                        type="text" 
                        className="form-input" 
                        placeholder="MM/YY"
                        value={cardExpiry}
                        onChange={handleExpiryChange}
                        required 
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label" style={{ fontSize: '0.75rem', fontWeight: '600' }}>CVC / CVV</label>
                      <input 
                        type="password" 
                        className="form-input" 
                        placeholder="***"
                        maxLength="4"
                        value={cardCvc}
                        onChange={e => setCardCvc(e.target.value.replace(/\D/g, ''))}
                        required 
                      />
                    </div>
                  </div>

                  <button 
                    type="submit" 
                    className="btn btn-primary" 
                    style={{ width: '100%', marginTop: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
                    disabled={currentUser?.walletBalance < (parseFloat(activeMentorship.mentor.monthlyRate?.replace('$', '')) || 149)}
                  >
                    <CreditCard size={16} /> Pay & Unlock Workspace
                  </button>
                </form>
              )}
            </div>
          </div>
        ) : (
          /* ACTIVE STATE: Render Full Workspace Dashboard */
          <>
            {/* Project Status Panel */}
            <section className="project-status-bar glass">
              <div className="mentor-profile-mini">
                <img src={activeMentorship.mentor.avatar} alt={activeMentorship.mentor.name} className="mentor-avatar-hub" />
                <div>
                  <span className="hub-tag">Your Personal Mentor</span>
                  <h3>{activeMentorship.mentor.name}</h3>
                  <span className="mentor-company-text">{activeMentorship.mentor.role}</span>
                </div>
              </div>

              <div className="project-progress-area">
                <div className="progress-label-row">
                  <span>Project: <strong>{activeMentorship.projectTitle}</strong></span>
                  <span>{activeMentorship.progress || 0}% Complete</span>
                </div>
                <div className="progress-bar-bg">
                  <div className="progress-bar-fill" style={{ width: `${activeMentorship.progress || 0}%` }}></div>
                </div>
              </div>

              <div className="hub-actions">
                <button className="btn btn-sm btn-accent" onClick={() => setShowScheduler(true)}>
                  <Video size={16} /> Schedule 1-on-1 Call
                </button>
              </div>
            </section>

            {/* Main Workspace Layout */}
            <div className="workspace-layout">
              
              {/* Left Area: Tasks & Meetings */}
              <div className="workspace-main">
                
                {/* Milestone Board (Kanban Columns) */}
                <section className="kanban-section glass">
                  <div className="kanban-header">
                    <div className="title-row">
                      <ClipboardList className="text-indigo" size={20} />
                      <h3>Project Milestone Board</h3>
                    </div>
                    <form onSubmit={handleAddTask} className="add-task-form">
                      <input 
                        type="text" 
                        placeholder="New milestone task..." 
                        value={newTaskText} 
                        onChange={(e) => setNewTaskText(e.target.value)}
                        className="form-input btn-sm"
                      />
                      <button type="submit" className="btn btn-sm btn-primary">
                        <Plus size={16} />
                      </button>
                    </form>
                  </div>

                  <div className="kanban-grid">
                    
                    {/* Column 1: To Do */}
                    <div className="kanban-col">
                      <h4 className="col-title text-muted">To Do ({activeMentorship.milestones ? activeMentorship.milestones.filter(m => m.status === 'todo').length : 0})</h4>
                      <div className="task-list">
                        {activeMentorship.milestones && activeMentorship.milestones.filter(m => m.status === 'todo').map(m => (
                          <div key={m._id} className="task-card glass glass-hover" onClick={() => updateMilestoneStatus(activeMentorship._id, m._id, 'progress')}>
                            <p>{m.text}</p>
                            <span className="task-action-tip">Click to Start →</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Column 2: In Progress */}
                    <div className="kanban-col">
                      <h4 className="col-title text-indigo">In Progress ({activeMentorship.milestones ? activeMentorship.milestones.filter(m => m.status === 'progress').length : 0})</h4>
                      <div className="task-list">
                        {activeMentorship.milestones && activeMentorship.milestones.filter(m => m.status === 'progress').map(m => (
                          <div key={m._id} className="task-card glass card-in-progress glass-hover" onClick={() => updateMilestoneStatus(activeMentorship._id, m._id, 'done')}>
                            <p>{m.text}</p>
                            <span className="task-action-tip text-indigo">Click to Complete ✓</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Column 3: Completed */}
                    <div className="kanban-col">
                      <h4 className="col-title text-emerald">Completed ({activeMentorship.milestones ? activeMentorship.milestones.filter(m => m.status === 'done').length : 0})</h4>
                      <div className="task-list">
                        {activeMentorship.milestones && activeMentorship.milestones.filter(m => m.status === 'done').map(m => (
                          <div key={m._id} className="task-card glass card-completed glass-hover" onClick={() => updateMilestoneStatus(activeMentorship._id, m._id, 'todo')}>
                            <p>{m.text}</p>
                            <span className="task-action-tip text-emerald">Click to Reset ↺</span>
                          </div>
                        ))}
                      </div>
                    </div>

                  </div>
                </section>

                {/* Mentor profile detail card & Scheduled Meetings Row */}
                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1.5rem' }}>
                  <section className="mentor-details-section glass" style={{ padding: '1.25rem' }}>
                    <h3 style={{ fontSize: '1.05rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem', marginBottom: '0.85rem' }}>
                      Mentor Profile & Service
                    </h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.75rem' }}>
                      {activeMentorship.mentor.experience}
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem', marginBottom: '0.75rem' }}>
                      {activeMentorship.mentor.skills && activeMentorship.mentor.skills.map(s => (
                        <span key={s} className="badge badge-primary" style={{ fontSize: '0.7rem' }}>{s}</span>
                      ))}
                    </div>
                    <div style={{ 
                      padding: '0.75rem', 
                      background: 'rgba(99, 102, 241, 0.03)', 
                      border: '1px solid rgba(99, 102, 241, 0.15)', 
                      borderRadius: '8px', 
                      fontSize: '0.75rem', 
                      color: 'var(--text-primary)' 
                    }}>
                      <strong>Subscribed Service:</strong> Personal 1-on-1 architecture checks, project milestones setup, private chat, and call booking ({activeMentorship.mentor.monthlyRate}).
                    </div>
                  </section>

                  <section className="meetings-section glass" style={{ height: 'fit-content' }}>
                    <h3>Upcoming Live Calls</h3>
                    <div className="meetings-list" style={{ gap: '0.75rem' }}>
                      {bookedSessions.map((session) => (
                        <div key={session.id || session._id} className="session-card glass" style={{ padding: '0.65rem 0.85rem' }}>
                          <div className="session-info">
                            <Calendar size={16} className="text-indigo" />
                            <div>
                              <h4 style={{ fontSize: '0.85rem' }}>{session.topic}</h4>
                              <p style={{ fontSize: '0.75rem' }}>{session.date} at {session.time}</p>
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
                      ))}
                    </div>
                  </section>
                </div>

              </div>

              {/* Right Area: Dedicated Chat Panel */}
              <aside className="workspace-sidebar glass">
                <div className="chat-header">
                  <MessageSquare size={20} className="text-purple" />
                  <div>
                    <h3>Mentor Chat</h3>
                    <span>{activeMentorship.mentor.name} is online</span>
                  </div>
                </div>

                <div className="chat-messages scroll-y">
                  {activeMentorship.chat && activeMentorship.chat.map((msg, idx) => (
                    <div key={idx} className={`chat-bubble-wrapper ${msg.sender === 'user' ? 'bubble-user' : 'bubble-mentor'}`}>
                      <div className="chat-bubble">
                        <p>{msg.text}</p>
                        <span className="chat-time">{msg.time}</span>
                      </div>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSendMessage} className="chat-input-bar">
                  <input 
                    type="text" 
                    placeholder={`Ask ${activeMentorship.mentor.name} a question...`} 
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    className="form-input"
                  />
                  <button type="submit" className="btn btn-primary chat-send-btn">
                    <Send size={16} />
                  </button>
                </form>
              </aside>

            </div>
          </>
        )
      ) : (
        /* Empty State: Prompt to hire their first mentor */
        <div className="empty-workspace glass flex-center animate-fade-in" style={{ 
          flexDirection: 'column', 
          padding: '4rem 2rem', 
          textAlign: 'center', 
          gap: '1.5rem',
          maxWidth: '800px',
          margin: '2rem auto'
        }}>
          <UserCheck size={64} className="text-indigo animate-pulse-slow" />
          <div>
            <h2 className="gradient-text" style={{ fontSize: '1.85rem', marginBottom: '0.5rem' }}>
              Get a Personal Industry Expert Mentor
            </h2>
            <p style={{ color: 'var(--text-secondary)', maxWidth: '560px', margin: '0 auto', fontSize: '0.95rem' }}>
              Work 1-on-1 with senior developers from Microsoft, Google, or Spotify to map out your architecture, scope milestones, and push production-ready code.
            </p>
          </div>
          <button className="btn btn-primary" onClick={handleOpenHiring}>
            <Plus size={18} /> Hire Your Dedicated Project Mentor
          </button>
        </div>
      )}

      {/* Hire Mentor / Start Guided Project Modal */}
      {isHiringModalOpen && (
        <div className="modal-backdrop flex-center">
          <div className="modal-content glass animate-fade-in" style={{ maxWidth: '640px', width: '95%' }}>
            <form onSubmit={handleHireSubmit}>
              <div className="modal-header">
                <h3>Subscribe & Start Guided Project</h3>
                <button type="button" className="close-btn" onClick={() => setIsHiringModalOpen(false)}>×</button>
              </div>
              
              <div className="modal-body" style={{ maxHeight: '70vh', overflowY: 'auto', gap: '1.25rem', display: 'flex', flexDirection: 'column' }}>
                
                {hiringError && (
                  <div className="badge badge-orange" style={{ background: 'rgba(244, 63, 94, 0.1)', color: '#f43f5e', borderColor: 'rgba(244, 63, 94, 0.2)', width: '100%', justifyContent: 'center', textTransform: 'none' }}>
                    {hiringError}
                  </div>
                )}

                {/* Step 1: Select Mentor */}
                <div className="form-group">
                  <label className="form-label" style={{ fontWeight: 700 }}>1. Choose Your Industry Expert Mentor</label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: '0.85rem', marginTop: '0.5rem' }}>
                    {mentors.map(m => (
                      <div 
                        key={m.id} 
                        className={`mentor-select-card glass ${hiringMentor?.id === m.id ? 'active-selection' : ''}`}
                        onClick={() => setHiringMentor(m)}
                        style={{ 
                          padding: '0.85rem', 
                          borderRadius: '8px', 
                          cursor: 'pointer',
                          border: hiringMentor?.id === m.id ? '2px solid var(--primary)' : '1px solid var(--border)',
                          background: hiringMentor?.id === m.id ? 'rgba(99, 102, 241, 0.05)' : 'transparent',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          textAlign: 'center'
                        }}
                      >
                        <img src={m.avatar} alt={m.name} style={{ width: '48px', height: '48px', borderRadius: '50%', objectFit: 'cover', marginBottom: '0.5rem' }} />
                        <h4 style={{ fontSize: '0.85rem', fontWeight: 700, margin: '0 0 0.15rem 0' }}>{m.name}</h4>
                        <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.5rem' }}>{m.company}</span>
                        <span style={{ fontSize: '0.75rem', fontWeight: 800, color: 'var(--secondary)' }}>{m.monthlyRate}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Step 1.5: Detailed selected mentor profile */}
                {hiringMentor && (
                  <div className="glass" style={{ padding: '0.85rem', fontSize: '0.75rem', background: 'rgba(255,255,255,0.01)', border: '1px solid var(--border-light)' }}>
                    <div style={{ fontWeight: 700, color: 'var(--text-primary)', marginBottom: '0.35rem' }}>
                      Profile: {hiringMentor.name} ({hiringMentor.title})
                    </div>
                    <p style={{ color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>{hiringMentor.experience}</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.25rem', marginBottom: '0.5rem' }}>
                      {hiringMentor.skills.map(s => (
                        <span key={s} style={{ background: 'rgba(99, 102, 241, 0.05)', color: '#cbd5e1', padding: '0.05rem 0.35rem', borderRadius: '4px', fontSize: '0.65rem' }}>{s}</span>
                      ))}
                    </div>
                    <div style={{ color: 'var(--primary)', fontWeight: 600 }}>
                      Service: Personal 1-on-1 checks, milestone setup, call scheduling, and chat assistance.
                    </div>
                  </div>
                )}

                {/* Step 2: Project Info */}
                <div className="form-group">
                  <label className="form-label">2. Your Project Details</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="Project Title (e.g. Matrik Platform)"
                    value={newProjectTitle}
                    onChange={(e) => setNewProjectTitle(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Project Overview</label>
                  <textarea 
                    className="form-input" 
                    rows="3"
                    placeholder="Briefly describe what you plan to build..."
                    value={newProjectDesc}
                    onChange={(e) => setNewProjectDesc(e.target.value)}
                  />
                </div>

                {hiringMentor && (
                  <div className="swap-offer-pill" style={{ background: 'rgba(168, 85, 247, 0.08)', color: '#d8b4fe', borderColor: 'rgba(168, 85, 247, 0.2)', padding: '0.65rem', borderRadius: '8px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <CreditCard size={16} />
                    <span>Tuition rate: <strong>{hiringMentor.monthlyRate}</strong> (Billed to your wallet. Balance: ${currentUser?.walletBalance?.toFixed(2) || '0.00'})</span>
                  </div>
                )}

              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setIsHiringModalOpen(false)}>Cancel</button>
                <button type="submit" className="btn btn-secondary">Hire Mentor & Subscribe</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Call Scheduler Modal */}
      {showScheduler && activeMentorship && (
        <div className="modal-backdrop flex-center">
          <div className="modal-content glass animate-fade-in">
            <form onSubmit={handleBookSession}>
              <div className="modal-header">
                <h3>Schedule Session with {activeMentorship.mentor.name}</h3>
                <button type="button" className="close-btn" onClick={() => setShowScheduler(false)}>×</button>
              </div>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Select Date & Time Slot</label>
                  <select 
                    className="form-select"
                    value={selectedSlot}
                    onChange={(e) => setSelectedSlot(e.target.value)}
                    required
                  >
                    <option value="">-- Choose an available slot --</option>
                    {availableSlots.map((slot, idx) => (
                      <option key={idx} value={JSON.stringify(slot)}>
                        {slot.date} @ {slot.time}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Discussion Topic</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="e.g. Discuss Database Structure"
                    value={bookingTopic}
                    onChange={(e) => setBookingTopic(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-outline" onClick={() => setShowScheduler(false)}>Cancel</button>
                <button type="submit" className="btn btn-accent">Schedule Session</button>
              </div>
            </form>
          </div>
        </div>
      )}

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
            {/* Peer Feed */}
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
                src={activeMentorship?.mentor?.avatar || 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=600'}
                alt="Mentor Webcam" 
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
                <span>{activeMentorship?.mentor?.name} (Connected)</span>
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

            {/* Self Feed */}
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
                  src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=600'} 
                  alt="Student Webcam" 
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
              <h3 style={{ color: '#fff', fontWeight: '800', marginBottom: '0.5rem' }}>🖥️ Sharing Workspace Codebase</h3>
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>Your mentor is reviewing your live edit session</p>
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
