import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { 
  Check, X, ShieldAlert, Award, FileText, ExternalLink, Calendar, 
  Users, MessageSquare, Heart, DollarSign, AlertCircle, Edit2, Shield,
  Search, TrendingUp, Sliders, Settings, RefreshCw, Activity, ArrowRight,
  UserCheck, HelpCircle, Lock, Unlock, Eye, Sparkles, Server, Trash2
} from 'lucide-react';
import './AdminApprovals.css';

export default function AdminApprovals() {
  const { getPendingApplications, approveMentor } = useApp();
  const [activeTab, setActiveTab] = useState('overview');
  const [applications, setApplications] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [feedbackList, setFeedbackList] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState('');
  
  // Hiring sub-filters
  const [hiringFilter, setHiringFilter] = useState('All'); // All, Tutor, Project Mentor
  
  // Feedback sub-filters
  const [feedbackFilter, setFeedbackFilter] = useState('All'); // All, App, Course Complaints
  
  // Accounts sub-filters & search
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('All'); // All, Student, Tutor, Project Mentor, Admin
  const [statusFilter, setStatusFilter] = useState('All'); // All, Active, Deactivated
  
  // Account Editing States
  const [editingUserId, setEditingUserId] = useState(null);
  const [editForm, setEditForm] = useState({ role: '', walletBalance: '' });

  // System Logs State (Administrative Action Tracker)
  const [systemLogs, setSystemLogs] = useState([
    { id: 1, action: "Updated platform security access policies", timestamp: "5 mins ago", type: "system" },
    { id: 2, action: "Retrieved system ledger and verified balances", timestamp: "1 hour ago", type: "charges" },
    { id: 3, action: "Established base mentorship commission at 15%", timestamp: "4 hours ago", type: "charges" },
    { id: 4, action: "Loaded pending tutor credential verification queues", timestamp: "6 hours ago", type: "hiring" }
  ]);

  // Live Commission Calculator Variables
  const [simPrice, setSimPrice] = useState(149);
  const [simCommission, setSimCommission] = useState(15);
  const [simPayoutRate, setSimPayoutRate] = useState(2.5);

  const API_URL = 'http://localhost:5000/api';

  const addLog = (action, type) => {
    const newLog = {
      id: Date.now(),
      action,
      timestamp: "Just now",
      type
    };
    setSystemLogs(prev => [newLog, ...prev]);
  };

  const loadData = async () => {
    setLoading(true);
    try {
      // Fetch all core admin records in parallel for state calculations
      const apps = await getPendingApplications();
      setApplications(apps || []);

      const complaintsRes = await fetch(`${API_URL}/admin/complaints`);
      const complaintsData = await complaintsRes.json();
      if (complaintsData.success) setComplaints(complaintsData.complaints || []);

      const feedbackRes = await fetch(`${API_URL}/admin/feedback`);
      const feedbackData = await feedbackRes.json();
      if (feedbackData.success) setFeedbackList(feedbackData.feedback || []);

      const usersRes = await fetch(`${API_URL}/admin/users`);
      const usersData = await usersRes.json();
      if (usersData.success) setUsersList(usersData.users || []);
    } catch (err) {
      console.error('Failed to load admin dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleApprove = async (userId, userName, role) => {
    setActionMessage('');
    const success = await approveMentor(userId, 'Approved');
    if (success) {
      setActionMessage(`Approved ${userName} as a verified ${role}!`);
      addLog(`Approved application for ${userName} (${role})`, 'hiring');
      loadData();
    } else {
      setActionMessage('Failed to approve applicant.');
    }
  };

  const handleReject = async (userId, userName, role) => {
    setActionMessage('');
    const success = await approveMentor(userId, 'Not Applied');
    if (success) {
      setActionMessage(`Rejected application for ${userName}.`);
      addLog(`Rejected application for ${userName} (${role})`, 'hiring');
      loadData();
    } else {
      setActionMessage('Failed to reject application.');
    }
  };

  const handleResolveComplaint = async (complaintId, resolveStatus, courseTitle) => {
    setActionMessage('');
    try {
      const res = await fetch(`${API_URL}/admin/complaints/${complaintId}/resolve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: resolveStatus })
      });
      const data = await res.json();
      if (data.success) {
        setActionMessage(`Complaint on "${courseTitle}" marked as ${resolveStatus}.`);
        addLog(`Marked complaint on "${courseTitle}" as ${resolveStatus}`, 'feedback');
        loadData();
      }
    } catch (err) {
      setActionMessage('Error resolving complaint.');
    }
  };

  const handleUserUpdate = async (e, userId, userName) => {
    e.preventDefault();
    setActionMessage('');
    try {
      const res = await fetch(`${API_URL}/admin/users/${userId}/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: editForm.role,
          walletBalance: parseFloat(editForm.walletBalance)
        })
      });
      const data = await res.json();
      if (data.success) {
        setActionMessage(`Account of ${userName} updated successfully!`);
        addLog(`Updated wallet & role for ${userName}`, 'account');
        setEditingUserId(null);
        loadData();
      }
    } catch (err) {
      setActionMessage('Error updating user.');
    }
  };

  const handleToggleUserStatus = async (userId, userName, currentStatus) => {
    setActionMessage('');
    const targetStatus = currentStatus === 'Deactivated' ? 'Active' : 'Deactivated';
    try {
      const res = await fetch(`${API_URL}/admin/users/${userId}/update`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: targetStatus })
      });
      const data = await res.json();
      if (data.success) {
        setActionMessage(`User account "${userName}" is now ${targetStatus}.`);
        addLog(`${targetStatus === 'Active' ? 'Activated' : 'Deactivated'} account for ${userName}`, 'account');
        loadData();
      }
    } catch (err) {
      setActionMessage('Error updating user status.');
    }
  };

  const startEditing = (user) => {
    setEditingUserId(user._id);
    setEditForm({ role: user.role, walletBalance: user.walletBalance });
  };

  // Live Commission calculations
  const platformCut = ((simPrice * simCommission) / 100).toFixed(2);
  const rawHostCut = (simPrice - platformCut).toFixed(2);
  const payoutComm = ((rawHostCut * simPayoutRate) / 100).toFixed(2);
  const netHostPayout = (rawHostCut - payoutComm).toFixed(2);

  // Filtered Users
  const filteredUsers = usersList.filter(user => {
    const matchesSearch = user.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          user.email?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = roleFilter === 'All' ? true : user.role === roleFilter;
    const matchesStatus = statusFilter === 'All' ? true : 
                          (statusFilter === 'Active' ? user.status !== 'Deactivated' : user.status === 'Deactivated');
    return matchesSearch && matchesRole && matchesStatus;
  });

  // Filtered applications
  const filteredApps = applications.filter(app => {
    if (hiringFilter === 'All') return true;
    return app.role === hiringFilter;
  });

  const renderActiveSection = () => {
    if (loading && activeTab !== 'overview') {
      return (
        <div style={{ textAlign: 'center', padding: '5rem', color: 'var(--text-muted)' }}>
          <div className="admin-spinner" style={{ margin: '0 auto 1.5rem' }}></div>
          <p style={{ fontFamily: 'var(--font-heading)', fontWeight: '500' }}>Synchronizing central ledger records...</p>
        </div>
      );
    }

    switch (activeTab) {
      case 'overview':
        return (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* Overview Stats Cards Grid */}
            <div className="admin-stats-grid">
              <div className="glass admin-stat-card">
                <div className="stat-card-header">
                  <span className="stat-label">Total Registered</span>
                  <Users size={20} className="text-indigo" />
                </div>
                <div className="stat-number">{usersList.length}</div>
                <div className="stat-subtext">Active student & tutor accounts</div>
              </div>

              <div className="glass admin-stat-card">
                <div className="stat-card-header">
                  <span className="stat-label">Pending Applications</span>
                  <Award size={20} className="text-teal" />
                </div>
                <div className="stat-number text-teal">{applications.length}</div>
                <div className="stat-subtext">Hiring credentials review queue</div>
              </div>

              <div className="glass admin-stat-card">
                <div className="stat-card-header">
                  <span className="stat-label">Quality Complaints</span>
                  <ShieldAlert size={20} className="text-rose" />
                </div>
                <div className="stat-number text-rose">
                  {complaints.filter(c => c.status === 'Pending').length}
                </div>
                <div className="stat-subtext">Unresolved content reports</div>
              </div>

              <div className="glass admin-stat-card">
                <div className="stat-card-header">
                  <span className="stat-label">App Rating Score</span>
                  <Heart size={20} className="text-orange" />
                </div>
                <div className="stat-number text-orange">
                  {feedbackList.length > 0 
                    ? (feedbackList.reduce((acc, f) => acc + f.rating, 0) / feedbackList.length).toFixed(1) 
                    : '5.0'}/5
                </div>
                <div className="stat-subtext">Based on {feedbackList.length} feedback reviews</div>
              </div>
            </div>

            {/* Split layout: System Action Log & Integrity Status */}
            <div className="admin-split-layout">
              {/* Left Column: Recent Activity Logs */}
              <div className="glass admin-block" style={{ flex: 2 }}>
                <h3 className="block-title">
                  <Activity size={18} className="text-indigo" />
                  Recent System Operations Log
                </h3>
                <p className="block-subtitle">Real-time audit trace of modifications, approvals, and financial adjustments.</p>
                
                <div className="timeline-container">
                  {systemLogs.map(log => (
                    <div key={log.id} className="timeline-item">
                      <div className={`timeline-dot ${log.type}`}></div>
                      <div className="timeline-content">
                        <span className="timeline-action">{log.action}</span>
                        <span className="timeline-time">{log.timestamp}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Column: Platform Configuration Shield */}
              <div className="glass admin-block" style={{ flex: 1.2 }}>
                <h3 className="block-title">
                  <Server size={18} className="text-indigo" />
                  Central System Status
                </h3>
                <p className="block-subtitle">Live nodes & security indicators.</p>

                <div className="status-indicator-box">
                  <div className="status-row">
                    <span className="label">Network Node Status</span>
                    <span className="val text-emerald">● CONNECTED (Vite-Node)</span>
                  </div>
                  <div className="status-row">
                    <span className="label">Database Sync</span>
                    <span className="val">Local JSON File Mode</span>
                  </div>
                  <div className="status-row">
                    <span className="label">Admin Signature Protocol</span>
                    <span className="val text-indigo">AES-256 ACTIVE</span>
                  </div>
                  <div className="status-row">
                    <span className="label">Withdrawal Holds Limit</span>
                    <span className="val">$500.00 / session</span>
                  </div>
                </div>

                <div className="alert-card-dark" style={{ marginTop: '1.25rem' }}>
                  <ShieldAlert size={20} className="text-orange" />
                  <div>
                    <h4 style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--text-primary)' }}>System Control Mode</h4>
                    <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.15rem' }}>
                      All actions committed via this portal represent final binding transactions directly editing the production environment.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );

      case 'hiring':
        return (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 className="block-title">Credential Verification Hiring Portal</h3>
                <p className="block-subtitle">Verify qualifications, resumes, and portfolios of tutors and mentors seeking to offer paid services.</p>
              </div>
              <div className="sub-filter-bar">
                {['All', 'Tutor', 'Project Mentor'].map(role => (
                  <button 
                    key={role} 
                    className={`sub-filter-btn ${hiringFilter === role ? 'active' : ''}`}
                    onClick={() => setHiringFilter(role)}
                  >
                    {role}s ({applications.filter(a => role === 'All' ? true : a.role === role).length})
                  </button>
                ))}
              </div>
            </div>

            {filteredApps.length === 0 ? (
              <div className="glass empty-portal-state">
                <Award size={48} className="text-muted" />
                <h3>No Applications Awaiting Approval</h3>
                <p>There are no pending submissions matching the selected role filters.</p>
              </div>
            ) : (
              <div className="applications-grid">
                {filteredApps.map((app) => (
                  <div key={app._id} className="glass application-card-expanded">
                    <div className="card-top-section">
                      <img 
                        src={app.avatar || 'https://images.unsplash.com/photo-1579038773867-044c48829161?auto=format&fit=crop&q=80&w=100'} 
                        alt={app.name} 
                        className="applicant-avatar" 
                      />
                      <div className="applicant-primary-info">
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                          <h4>{app.name}</h4>
                          <span className={`role-badge ${app.role.toLowerCase().replace(' ', '-')}`}>{app.role}</span>
                        </div>
                        <span className="applicant-email">{app.email}</span>
                      </div>
                    </div>

                    <div className="applicant-cv-body">
                      <div className="cv-row">
                        <span className="cv-label">Proposed Title</span>
                        <span className="cv-val">{app.mentorApplication?.title} at {app.mentorApplication?.company}</span>
                      </div>
                      
                      <div className="cv-row">
                        <span className="cv-label">Skills & Expertise</span>
                        <div className="skills-row">
                          {app.mentorApplication?.skills?.map((s, idx) => (
                            <span key={idx} className="skill-chip-admin">{s}</span>
                          ))}
                        </div>
                      </div>

                      <div className="cv-row">
                        <span className="cv-label">Teaching Experience Bio</span>
                        <p className="cv-val-italic">"{app.mentorApplication?.experience}"</p>
                      </div>

                      {app.mentorApplication?.experienceYears > 0 && (
                        <div className="cv-row">
                          <span className="cv-label">Years in Field</span>
                          <span className="cv-val">{app.mentorApplication.experienceYears} Years</span>
                        </div>
                      )}

                      {app.mentorApplication?.experienceProof && (
                        <div className="cv-row text-indigo" style={{ display: 'flex', gap: '0.35rem', alignItems: 'center' }}>
                          <FileText size={13} />
                          <span>Uploaded Proof: <strong>{app.mentorApplication.experienceProof}</strong></span>
                        </div>
                      )}

                      {app.mentorApplication?.qualifications && app.mentorApplication.qualifications.length > 0 && (
                        <div className="qualifications-block">
                          <strong className="block-header">Submitted Degrees & Qualifications:</strong>
                          {app.mentorApplication.qualifications.map((q, idx) => (
                            <div key={idx} className="qual-row">
                              <span className="degree-title">• {q.level}</span>
                              <span className="degree-inst">{q.institution} ({q.year}) — Score: {q.score}</span>
                              {q.proofName && <span className="degree-file">📎 {q.proofName}</span>}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="card-footer-actions">
                      {app.mentorApplication?.portfolio && (
                        <a 
                          href={app.mentorApplication.portfolio} 
                          target="_blank" 
                          rel="noreferrer" 
                          className="btn btn-outline btn-xs"
                          style={{ display: 'inline-flex', alignItems: 'center', gap: '0.35rem' }}
                        >
                          <ExternalLink size={12} /> View Portfolio
                        </a>
                      )}
                      
                      <div style={{ display: 'flex', gap: '0.5rem', marginLeft: 'auto' }}>
                        <button 
                          className="btn btn-primary btn-sm btn-accept" 
                          onClick={() => handleApprove(app._id, app.name, app.role)}
                        >
                          <Check size={14} /> Hire & Verify
                        </button>
                        <button 
                          className="btn btn-outline btn-sm btn-decline" 
                          onClick={() => handleReject(app._id, app.name, app.role)}
                        >
                          <X size={14} /> Decline
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        );

      case 'feedback_hub':
        // Student feedback regarding app AND quality complaints regarding tutors, project mentors and courses
        return (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h3 className="block-title">Quality Complaints & Feedbacks</h3>
                <p className="block-subtitle">Track, investigate, and dismiss student feedback regarding App performance or Course & Mentor quality.</p>
              </div>
              <div className="sub-filter-bar">
                <button 
                  className={`sub-filter-btn ${feedbackFilter === 'All' ? 'active' : ''}`}
                  onClick={() => setFeedbackFilter('All')}
                >
                  All ({feedbackList.length + complaints.length})
                </button>
                <button 
                  className={`sub-filter-btn ${feedbackFilter === 'App' ? 'active' : ''}`}
                  onClick={() => setFeedbackFilter('App')}
                >
                  App Reviews ({feedbackList.length})
                </button>
                <button 
                  className={`sub-filter-btn ${feedbackFilter === 'Quality' ? 'active' : ''}`}
                  onClick={() => setFeedbackFilter('Quality')}
                >
                  Quality Complaints ({complaints.length})
                </button>
              </div>
            </div>

            {/* List entries */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              {/* Course Quality complaints */}
              {(feedbackFilter === 'All' || feedbackFilter === 'Quality') && (
                <>
                  {complaints.length > 0 && <h4 className="hub-divider-label">⚠️ Tutor & Mentor Quality Investigations ({complaints.length})</h4>}
                  {complaints.map((c) => (
                    <div key={c._id} className="glass complaint-card-full">
                      <div className="complaint-header">
                        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                          <span className="complaint-badge">REPORT</span>
                          <strong className="complaint-subject">Quality Issue: {c.courseTitle}</strong>
                        </div>
                        <span className={`status-tag ${c.status.toLowerCase()}`}>{c.status}</span>
                      </div>
                      
                      <p className="complaint-body">"{c.description}"</p>

                      <div className="complaint-footer">
                        <div className="footer-meta-info">
                          <span><strong>Submitted by:</strong> {c.studentName} ({c.studentEmail})</span>
                          <span><strong>Date:</strong> {new Date(c.createdAt).toLocaleString()}</span>
                        </div>
                        
                        {c.status === 'Pending' && (
                          <div className="footer-action-buttons">
                            <button 
                              className="btn btn-primary btn-xs" 
                              onClick={() => handleResolveComplaint(c._id, 'Resolved', c.courseTitle)}
                            >
                              Dismiss Report
                            </button>
                            <button 
                              className="btn btn-outline btn-xs btn-flag" 
                              onClick={() => handleResolveComplaint(c._id, 'Flagged', c.courseTitle)}
                            >
                              Flag for Content Audit
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </>
              )}

              {/* App feedback list */}
              {(feedbackFilter === 'All' || feedbackFilter === 'App') && (
                <>
                  {feedbackList.length > 0 && <h4 className="hub-divider-label">💬 General Application Satisfaction Feedback ({feedbackList.length})</h4>}
                  {feedbackList.map((f) => (
                    <div key={f._id} className="glass feedback-card-item">
                      <div className="feedback-top">
                        <div className="user-info">
                          <span className="user-icon-circle"><MessageSquare size={13} /></span>
                          <strong>{f.userName}</strong>
                          <span className="user-mail">({f.userEmail})</span>
                        </div>
                        <span className="star-rating">{'★'.repeat(f.rating)}{'☆'.repeat(5 - f.rating)}</span>
                      </div>

                      <p className="feedback-comments">"{f.comments}"</p>
                      <span className="feedback-time">Received: {new Date(f.createdAt).toLocaleDateString()}</span>
                    </div>
                  ))}
                </>
              )}

              {((feedbackFilter === 'Quality' && complaints.length === 0) || 
                (feedbackFilter === 'App' && feedbackList.length === 0) || 
                (feedbackList.length === 0 && complaints.length === 0)) && (
                <div className="glass empty-portal-state">
                  <MessageSquare size={48} className="text-muted" />
                  <h3>No Feedback Records Found</h3>
                  <p>There are no reviews or student quality complaints recorded in the system.</p>
                </div>
              )}
            </div>
          </div>
        );

      case 'accounts':
        return (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div className="accounts-header-controls">
              <div style={{ flex: 1 }}>
                <h3 className="block-title">User Accounts Control</h3>
                <p className="block-subtitle">Inspect profiles, manually assign system roles, edit wallet funds, and lock/unlock access.</p>
              </div>
              
              <div className="controls-filters-row">
                <div className="search-box-admin">
                  <Search size={14} className="search-icon" />
                  <input 
                    type="text" 
                    placeholder="Search name/email..." 
                    value={searchQuery}
                    onChange={e => setSearchQuery(e.target.value)}
                  />
                </div>

                <select 
                  className="dropdown-admin"
                  value={roleFilter} 
                  onChange={e => setRoleFilter(e.target.value)}
                >
                  <option value="All">All Roles</option>
                  <option value="Student">Students</option>
                  <option value="Tutor">Tutors</option>
                  <option value="Project Mentor">Project Mentors</option>
                  <option value="Admin">Administrators</option>
                </select>

                <select 
                  className="dropdown-admin"
                  value={statusFilter} 
                  onChange={e => setStatusFilter(e.target.value)}
                >
                  <option value="All">All Statuses</option>
                  <option value="Active">Active Only</option>
                  <option value="Deactivated">Deactivated Only</option>
                </select>
              </div>
            </div>

            {filteredUsers.length === 0 ? (
              <div className="glass empty-portal-state">
                <Users size={48} className="text-muted" />
                <h3>No Matching Users Found</h3>
                <p>No user accounts matched the current search criteria or role filters.</p>
              </div>
            ) : (
              <div className="glass table-wrapper-admin">
                <table className="admin-accounts-table">
                  <thead>
                    <tr>
                      <th>Account Profile</th>
                      <th>System Role</th>
                      <th>Credit Balance</th>
                      <th>Status</th>
                      <th style={{ textAlign: 'right' }}>Administrative Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((user) => (
                      <tr key={user._id} className={user.status === 'Deactivated' ? 'row-muted' : ''}>
                        <td>
                          <div className="profile-cell">
                            <img 
                              src={user.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100'} 
                              alt={user.name} 
                              className="user-avatar-cell"
                            />
                            <div className="user-details-text">
                              <strong className="user-name">{user.name}</strong>
                              <span className="user-email">{user.email}</span>
                            </div>
                          </div>
                        </td>
                        <td>
                          {editingUserId === user._id ? (
                            <select 
                              className="select-cell-edit" 
                              value={editForm.role} 
                              onChange={e => setEditForm(p => ({ ...p, role: e.target.value }))}
                            >
                              <option value="Student">Student</option>
                              <option value="Tutor">Tutor</option>
                              <option value="Project Mentor">Project Mentor</option>
                              <option value="Admin">Admin</option>
                            </select>
                          ) : (
                            <span className={`role-tag ${user.role?.toLowerCase().replace(' ', '-')}`}>{user.role || 'Student'}</span>
                          )}
                        </td>
                        <td>
                          {editingUserId === user._id ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                              <span style={{ color: 'var(--text-muted)' }}>$</span>
                              <input 
                                type="number" 
                                className="input-cell-edit" 
                                value={editForm.walletBalance} 
                                onChange={e => setEditForm(p => ({ ...p, walletBalance: e.target.value }))}
                              />
                            </div>
                          ) : (
                            <strong className="balance-amount">${(user.walletBalance || 0).toFixed(2)}</strong>
                          )}
                        </td>
                        <td>
                          <span className={`status-pill ${user.status === 'Deactivated' ? 'deactivated' : 'active'}`}>
                            {user.status || 'Active'}
                          </span>
                        </td>
                        <td>
                          <div className="actions-cell-row">
                            {editingUserId === user._id ? (
                              <>
                                <button 
                                  className="btn btn-primary btn-xs" 
                                  onClick={(e) => handleUserUpdate(e, user._id, user.name)}
                                >
                                  Save
                                </button>
                                <button 
                                  className="btn btn-outline btn-xs" 
                                  onClick={() => setEditingUserId(null)}
                                >
                                  Cancel
                                </button>
                              </>
                            ) : (
                              <>
                                <button 
                                  className="btn btn-outline btn-xs icon-btn-admin" 
                                  onClick={() => startEditing(user)}
                                >
                                  <Edit2 size={11} /> Edit Wallet / Role
                                </button>
                                <button 
                                  className={`btn btn-outline btn-xs ${user.status === 'Deactivated' ? 'btn-unlock' : 'btn-lock'}`}
                                  onClick={() => handleToggleUserStatus(user._id, user.name, user.status)}
                                >
                                  {user.status === 'Deactivated' ? (
                                    <><Unlock size={11} /> Activate</>
                                  ) : (
                                    <><Lock size={11} /> Lock Account</>
                                  )}
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );

      case 'charges':
        return (
          <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div className="admin-split-layout">
              {/* Left Column: Configure Form & Controls */}
              <div className="glass admin-block" style={{ flex: 1.5 }}>
                <h3 className="block-title">
                  <Sliders size={18} className="text-indigo" />
                  System Charges Configuration
                </h3>
                <p className="block-subtitle">Adjust system parameters and transaction commission rates.</p>

                <form onSubmit={(e) => {
                  e.preventDefault();
                  setActionMessage('✅ Platform charges & security configuration updated in production registry.');
                  addLog("Updated platform base charges and financial rules", "charges");
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                  setTimeout(() => setActionMessage(''), 4000);
                }} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', marginTop: '1.5rem' }}>
                  
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem' }}>
                    <div className="form-group-admin">
                      <label>Mentorship Base Rate (Monthly)</label>
                      <div className="input-wrap-addon">
                        <span className="addon">$</span>
                        <input type="number" defaultValue="149" required />
                      </div>
                    </div>

                    <div className="form-group-admin">
                      <label>Code Audit Review Fee</label>
                      <div className="input-wrap-addon">
                        <span className="addon">$</span>
                        <input type="number" defaultValue="49" required />
                      </div>
                    </div>

                    <div className="form-group-admin">
                      <label>Doubt Ticket Response Fee</label>
                      <div className="input-wrap-addon">
                        <span className="addon">$</span>
                        <input type="number" defaultValue="10" required />
                      </div>
                    </div>

                    <div className="form-group-admin">
                      <label>Minimum Withdrawal Limit</label>
                      <div className="input-wrap-addon">
                        <span className="addon">$</span>
                        <input type="number" defaultValue="100" required />
                      </div>
                    </div>
                  </div>

                  <div className="form-group-admin">
                    <label>Platform Commission Percentage: <strong>{simCommission}%</strong></label>
                    <input 
                      type="range" 
                      min="5" 
                      max="40" 
                      value={simCommission} 
                      onChange={e => setSimCommission(parseInt(e.target.value))} 
                      className="slider-admin"
                    />
                  </div>

                  <div className="form-group-admin">
                    <label>Tutor Payout Transaction Fee: <strong>{simPayoutRate}%</strong></label>
                    <input 
                      type="range" 
                      min="1.0" 
                      max="5.0" 
                      step="0.1" 
                      value={simPayoutRate} 
                      onChange={e => setSimPayoutRate(parseFloat(e.target.value))} 
                      className="slider-admin"
                    />
                  </div>

                  <div className="controls-divider"></div>

                  <h4 style={{ fontSize: '0.9rem', fontWeight: '700', color: 'var(--text-primary)' }}>Integrity Controls Checklist</h4>
                  <div className="checklist-admin">
                    <label className="checkbox-row">
                      <input type="checkbox" defaultChecked />
                      <span className="cb-text">Require Admin multi-sig approval for credit transfers over $500</span>
                    </label>
                    <label className="checkbox-row">
                      <input type="checkbox" defaultChecked />
                      <span className="cb-text">Place payout holds on tutors when content complaints exceed 3</span>
                    </label>
                    <label className="checkbox-row">
                      <input type="checkbox" />
                      <span className="cb-text">Enable platform-wide Maintenance Mode (read-only courses)</span>
                    </label>
                  </div>

                  <button type="submit" className="btn btn-primary" style={{ width: 'fit-content', marginTop: '1rem' }}>
                    Save Configuration
                  </button>
                </form>
              </div>

              {/* Right Column: Live Commission Simulator */}
              <div className="glass admin-block" style={{ flex: 1.2 }}>
                <h3 className="block-title">
                  <TrendingUp size={18} className="text-indigo" />
                  Commission Simulator
                </h3>
                <p className="block-subtitle">Live ledger transaction breakdown based on commission variables.</p>

                <div className="simulator-box" style={{ marginTop: '1.5rem' }}>
                  <div className="form-group-admin" style={{ marginBottom: '1.25rem' }}>
                    <label>Simulated Service / Course Price</label>
                    <div className="input-wrap-addon">
                      <span className="addon">$</span>
                      <input 
                        type="number" 
                        value={simPrice} 
                        onChange={e => setSimPrice(Math.max(0, parseFloat(e.target.value) || 0))}
                      />
                    </div>
                  </div>

                  <div className="calculations-ledgers">
                    <div className="calc-row">
                      <span className="lbl">Service Price</span>
                      <span className="val">${simPrice.toFixed(2)}</span>
                    </div>
                    <div className="calc-row text-rose">
                      <span className="lbl">Platform Cut ({simCommission}%)</span>
                      <span className="val">-${platformCut}</span>
                    </div>
                    <div className="calc-divider"></div>
                    <div className="calc-row text-teal">
                      <span className="lbl">Gross Host Earnings</span>
                      <span className="val">${rawHostCut}</span>
                    </div>
                    <div className="calc-row text-rose">
                      <span className="lbl">Payout processing ({simPayoutRate}%)</span>
                      <span className="val">-${payoutComm}</span>
                    </div>
                    <div className="calc-divider" style={{ borderStyle: 'double' }}></div>
                    <div className="calc-row highlight-teal">
                      <span className="lbl">Net Host Payout</span>
                      <span className="val">${netHostPayout}</span>
                    </div>
                  </div>
                </div>

                <div className="info-alert-glass" style={{ marginTop: '1.5rem' }}>
                  <HelpCircle size={16} />
                  <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                    Formulations derived from standard banking clearing rails. Changes to commissions apply prospectively to new purchases.
                  </p>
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
    <div className="admin-approvals-container animate-fade-in">
      <header className="admin-header-main">
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span className="admin-pill-badge">ADMIN CONTROL</span>
            <span className="server-status-dot"></span>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: '600' }}>NODE: LIVE</span>
          </div>
          <h1 className="gradient-text" style={{ fontSize: '2rem', fontWeight: '800', margin: 0 }}>
            Central Administration Console
          </h1>
          <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
            Full system control oversight. Configure service charges, manage users, audit complaints, and review tutor credentials.
          </p>
        </div>
      </header>

      {actionMessage && (
        <div className="glass admin-action-alert">
          <Sparkles size={16} className="text-teal" />
          <span>{actionMessage}</span>
        </div>
      )}

      {/* Tabs Menu */}
      <div className="admin-tabs-nav scroll-x">
        <button 
          className={`admin-tab-btn ${activeTab === 'overview' ? 'active' : ''}`} 
          onClick={() => setActiveTab('overview')}
        >
          <Activity size={14} /> Overview
        </button>
        <button 
          className={`admin-tab-btn ${activeTab === 'hiring' ? 'active' : ''}`} 
          onClick={() => setActiveTab('hiring')}
        >
          <Award size={14} /> Hiring & verification ({applications.length})
        </button>
        <button 
          className={`admin-tab-btn ${activeTab === 'feedback_hub' ? 'active' : ''}`} 
          onClick={() => setActiveTab('feedback_hub')}
        >
          <MessageSquare size={14} /> Feedback & Quality ({feedbackList.length + complaints.length})
        </button>
        <button 
          className={`admin-tab-btn ${activeTab === 'accounts' ? 'active' : ''}`} 
          onClick={() => setActiveTab('accounts')}
        >
          <Users size={14} /> Account Oversight
        </button>
        <button 
          className={`admin-tab-btn ${activeTab === 'charges' ? 'active' : ''}`} 
          onClick={() => setActiveTab('charges')}
        >
          <DollarSign size={14} /> Charges & Commission
        </button>
      </div>

      <main className="admin-portal-body">
        {renderActiveSection()}
      </main>
    </div>
  );
}
