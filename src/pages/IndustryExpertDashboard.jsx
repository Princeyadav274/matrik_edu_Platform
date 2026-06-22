import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Home, 
  Users, 
  Columns, 
  MessageSquare, 
  Wallet, 
  ClipboardCheck, 
  Settings, 
  LogOut,
  Moon,
  Sun,
  Eye
} from 'lucide-react';
import { useApp } from '../context/AppContext';

// Import components
import MentorStats from '../components/mentor/MentorStats';
import StudentRoster from '../components/mentor/StudentRoster';
import KanbanOverview from '../components/mentor/KanbanOverview';
import EarningsCard from '../components/mentor/EarningsCard';
import MentorChat from '../components/mentor/MentorChat';
import ReviewRequests from '../components/mentor/ReviewRequests';

import './IndustryExpertDashboard.css';

export default function IndustryExpertDashboard() {
  const { theme, changeTheme, logout, currentUser } = useApp();
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedMentorId, setSelectedMentorId] = useState(currentUser?._id || 'mentor_1'); // defaults to Arjun Sharma
  const [mentorData, setMentorData] = useState(null);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Track student focus for sub-tab triggers (e.g. click view chat from roster)
  const [focusStudent, setFocusStudent] = useState(null);

  const API_URL = 'http://localhost:5000/api';

  const fetchMentorProfile = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`${API_URL}/mentor/${selectedMentorId}`);
      const result = await res.json();
      if (result.success) {
        setMentorData(result.data);
      } else {
        setError(result.error);
      }

      // Fetch students
      const studentsRes = await fetch(`${API_URL}/mentor/${selectedMentorId}/students`);
      const studentsResult = await studentsRes.json();
      if (studentsResult.success) {
        setStudents(studentsResult.data || []);
      }
    } catch (err) {
      setError('Could not connect to backend server. Make sure server is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (currentUser?._id) {
      setSelectedMentorId(currentUser._id);
    }
  }, [currentUser?._id]);

  useEffect(() => {
    fetchMentorProfile();
  }, [selectedMentorId]);

  const handleStudentAction = (action, student) => {
    setFocusStudent(student);
    if (action === 'kanban') {
      setActiveTab('kanban');
    } else if (action === 'messages') {
      setActiveTab('messages');
    } else if (action === 'feedback') {
      setActiveTab('reviews');
    }
  };

  const menuItems = [
    { id: 'overview', label: 'Overview', icon: Home },
    { id: 'students', label: 'My Students', icon: Users },
    { id: 'kanban', label: 'Kanban Board', icon: Columns },
    { id: 'messages', label: 'Messages', icon: MessageSquare },
    { id: 'earnings', label: 'Earnings', icon: Wallet },
    { id: 'reviews', label: 'Review Requests', icon: ClipboardCheck },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  // Helper to render active section panel
  const renderActiveSection = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="mentor-section-view">
            <MentorStats stats={mentorData?.stats} loading={loading} />
            <StudentRoster 
              students={students} 
              loading={loading} 
              onAction={handleStudentAction}
              error={error}
              onRetry={fetchMentorProfile}
            />
          </div>
        );
      case 'students':
        return (
          <div className="mentor-section-view">
            <StudentRoster 
              students={students} 
              loading={loading} 
              onAction={handleStudentAction}
              error={error}
              onRetry={fetchMentorProfile}
            />
          </div>
        );
      case 'kanban':
        return (
          <div className="mentor-section-view">
            <KanbanOverview 
              students={students} 
              initialSelectedStudent={focusStudent}
              API_URL={API_URL} 
            />
          </div>
        );
      case 'messages':
        return (
          <div className="mentor-section-view">
            <MentorChat 
              mentorId={selectedMentorId} 
              API_URL={API_URL} 
              initialSelectedStudent={focusStudent}
            />
          </div>
        );
      case 'earnings':
        return (
          <div className="mentor-section-view">
            <EarningsCard 
              mentorId={selectedMentorId} 
              API_URL={API_URL} 
            />
          </div>
        );
      case 'reviews':
        return (
          <div className="mentor-section-view">
            <ReviewRequests 
              mentorId={selectedMentorId} 
              API_URL={API_URL}
              onReviewComplete={fetchMentorProfile}
            />
          </div>
        );
      case 'settings':
        return (
          <div className="mentor-section-view glass" style={{ padding: '2rem' }}>
            <h3 className="gradient-text" style={{ fontSize: '1.25rem', marginBottom: '1.5rem' }}>Dashboard Settings</h3>
            
            <div className="form-group" style={{ maxWidth: '300px' }}>
              <label className="form-label">Active Expert Profile</label>
              <select 
                className="project-select-dropdown" 
                value={selectedMentorId} 
                onChange={(e) => {
                  setSelectedMentorId(e.target.value);
                  setFocusStudent(null);
                  setActiveTab('overview');
                }}
                style={{ width: '100%' }}
              >
                {currentUser && !['arjun@matrik.com', 'sarah@matrik.com', 'alex@matrik.com', 'elena@matrik.com'].includes(currentUser.email) && (
                  <option value={currentUser._id}>{currentUser.name} (You)</option>
                )}
                <option value="mentor_1">Arjun Sharma (Full Stack)</option>
                <option value="mentor-1">Sarah Jenkins (Staff Engineer)</option>
                <option value="mentor-2">Alex Rivera (Cloud Architect)</option>
                <option value="mentor-3">Elena Rostova (UI/UX Spotify Lead)</option>
              </select>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginTop: '0.25rem' }}>
                Toggle profile to test different students, chats, and review requests.
              </span>
            </div>

            <div style={{ marginTop: '2rem', borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
              <h4 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem', fontSize: '0.95rem' }}>Account Preferences</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Set your email notifications, calendar sync properties, and automated payouts parameters.</p>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="mentor-dashboard-container">
      {/* Sidebar navigation */}
      <aside className="mentor-sidebar glass">
        <div className="mentor-profile-header">
          <div className="mentor-avatar-container">
            <img 
              src={mentorData?.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200'} 
              alt={mentorData?.name} 
              className="mentor-dashboard-avatar" 
            />
            <div className="mentor-avatar-glow"></div>
          </div>
          <h4 className="mentor-dashboard-name">{mentorData?.name || 'Elena Rostova'}</h4>
          <span className="mentor-dashboard-tagline">{mentorData?.title || 'UI/UX Design Lead'}</span>
        </div>

        <nav className="mentor-nav-links">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button 
                key={item.id} 
                onClick={() => {
                  setActiveTab(item.id);
                  if (item.id !== 'kanban' && item.id !== 'messages') {
                    setFocusStudent(null);
                  }
                }}
                className={`mentor-nav-item ${activeTab === item.id ? 'active' : ''}`}
              >
                <Icon size={18} className="mentor-nav-icon" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="mentor-sidebar-footer">
          {/* Theme switcher */}
          <div className="theme-toggle-container glass">
            <button 
              type="button" 
              className={`theme-toggle-btn ${theme === 'dark' ? 'active' : ''}`}
              onClick={() => changeTheme('dark')}
            >
              <Moon size={13} />
              <span className="toggle-label" style={{ fontSize: '0.6rem' }}>Dark</span>
            </button>
            <button 
              type="button" 
              className={`theme-toggle-btn ${theme === 'light' ? 'active' : ''}`}
              onClick={() => changeTheme('light')}
            >
              <Sun size={13} />
              <span className="toggle-label" style={{ fontSize: '0.6rem' }}>Light</span>
            </button>
            <button 
              type="button" 
              className={`theme-toggle-btn ${theme === 'comfort' ? 'active' : ''}`}
              onClick={() => changeTheme('comfort')}
            >
              <Eye size={13} />
              <span className="toggle-label" style={{ fontSize: '0.6rem' }}>Comfort</span>
            </button>
          </div>

          <button onClick={logout} className="btn btn-outline btn-sm" style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center' }}>
            <LogOut size={12} /> Log Out
          </button>
        </div>
      </aside>

      {/* Main Content Viewport */}
      <main className="mentor-main-content">
        <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="gradient-text" style={{ fontSize: '1.75rem', fontWeight: '800' }}>
              {menuItems.find(m => m.id === activeTab)?.label}
            </h1>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
              Welcome back, {mentorData?.name || 'Expert'}! Manage your workspace critiques.
            </p>
          </div>
          {focusStudent && (activeTab === 'kanban' || activeTab === 'messages') && (
            <span className="badge badge-accent" style={{ textTransform: 'none', fontWeight: '600' }}>
              Focus: {focusStudent.name} ({focusStudent.projectName})
            </span>
          )}
        </header>

        {renderActiveSection()}
      </main>

      {/* Mobile nav bar */}
      <nav className="mentor-mobile-nav glass">
        {menuItems.slice(0, 6).map((item) => {
          const Icon = item.icon;
          return (
            <button 
              key={item.id} 
              onClick={() => setActiveTab(item.id)}
              className={`mentor-mobile-nav-item ${activeTab === item.id ? 'active' : ''}`}
              title={item.label}
            >
              <Icon size={20} />
            </button>
          );
        })}
      </nav>
    </div>
  );
}
