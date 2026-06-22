import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Home, 
  BookOpen, 
  HelpCircle, 
  Video, 
  Wallet, 
  Settings, 
  ArrowLeft,
  Moon,
  Sun,
  Eye
} from 'lucide-react';
import { useApp } from '../context/AppContext';

// Import components
import TutorStats from '../components/tutor/TutorStats';
import CourseList from '../components/tutor/CourseList';
import DoubtSolver from '../components/tutor/DoubtSolver';
import WebinarScheduler from '../components/tutor/WebinarScheduler';
import TutorEarnings from '../components/tutor/TutorEarnings';

import './TutorDashboard.css';

export default function TutorDashboard() {
  const { theme, changeTheme } = useApp();
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedTutorId, setSelectedTutorId] = useState('tutor_1'); // Defaults to David Miller
  const [tutorData, setTutorData] = useState(null);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const API_URL = 'http://localhost:5000/api';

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

      // Fetch tutor's courses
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
    fetchTutorProfile();
  }, [selectedTutorId]);

  const menuItems = [
    { id: 'overview', label: 'Overview', icon: Home },
    { id: 'courses', label: 'My Courses', icon: BookOpen },
    { id: 'doubts', label: 'Doubt Solver', icon: HelpCircle },
    { id: 'webinar', label: 'Schedule Webinar', icon: Video },
    { id: 'earnings', label: 'Earnings', icon: Wallet },
    { id: 'settings', label: 'Settings', icon: Settings }
  ];

  const renderActiveSection = () => {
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
            <CourseList courses={courses} loading={loading} />
          </div>
        );
      case 'doubts':
        return (
          <div className="tutor-section-view">
            <DoubtSolver tutorId={selectedTutorId} API_URL={API_URL} />
          </div>
        );
      case 'webinar':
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
        return (
          <div className="tutor-section-view">
            <TutorEarnings tutorId={selectedTutorId} API_URL={API_URL} />
          </div>
        );
      case 'settings':
        return (
          <div className="tutor-section-view glass" style={{ padding: '2rem', borderRadius: '12px' }}>
            <h3 className="gradient-text" style={{ fontSize: '1.25rem', marginBottom: '1.5rem', fontWeight: '700' }}>Tutor Profile Setup</h3>
            
            <div className="form-group" style={{ maxWidth: '350px' }}>
              <label className="form-label">Active Testing Profile</label>
              <select 
                className="project-select-dropdown" 
                value={selectedTutorId} 
                onChange={(e) => {
                  setSelectedTutorId(e.target.value);
                  setActiveTab('overview');
                }}
                style={{ width: '100%' }}
              >
                <option value="tutor_1">David Miller (Vercel Staff Engineer)</option>
                <option value="tutor_2">Sophia Chen (Netflix Principal Architect)</option>
              </select>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', marginTop: '0.25rem' }}>
                Toggle profiles to test different course listings, doubts tickets, and webinar scheduling.
              </span>
            </div>

            <div style={{ marginTop: '2rem', borderTop: '1px solid var(--border)', paddingTop: '1.5rem' }}>
              <h4 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem', fontSize: '0.95rem', fontWeight: '600' }}>Tutor Preferences</h4>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>Set your default webinar timezone, adjust pricing points, and modify payout banking information.</p>
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="tutor-dashboard-container">
      {/* Sidebar navigation */}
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
          <h4 className="tutor-dashboard-name">{tutorData?.name || 'David Miller'}</h4>
          <span className="tutor-dashboard-tagline">{tutorData?.role || 'Staff Engineer at Vercel'}</span>
        </div>

        {/* Dashboard Switcher */}
        <div className="dashboard-switcher glass" style={{ display: 'flex', gap: '0.25rem', padding: '0.25rem', borderRadius: '8px', background: 'rgba(0,0,0,0.15)', margin: '0 0 1.25rem 0', border: '1px solid var(--border)', width: '100%' }}>
          <Link to="/" className="switcher-btn" style={{ flex: 1, textAlign: 'center', fontSize: '0.72rem', padding: '0.4rem 0', borderRadius: '6px', color: 'var(--text-secondary)', textDecoration: 'none', transition: 'all 0.2s', fontWeight: '600' }}>Student</Link>
          <Link to="/mentor" className="switcher-btn" style={{ flex: 1, textAlign: 'center', fontSize: '0.72rem', padding: '0.4rem 0', borderRadius: '6px', color: 'var(--text-secondary)', textDecoration: 'none', transition: 'all 0.2s', fontWeight: '600' }}>Mentor</Link>
          <Link to="/tutor" className="switcher-btn active" style={{ flex: 1, textAlign: 'center', fontSize: '0.72rem', padding: '0.4rem 0', borderRadius: '6px', color: 'var(--primary)', background: 'var(--badge-primary-bg)', border: '1px solid var(--badge-primary-border)', textDecoration: 'none', transition: 'all 0.2s', fontWeight: '700' }}>Tutor</Link>
        </div>

        <nav className="tutor-nav-links">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <button 
                key={item.id} 
                onClick={() => setActiveTab(item.id)}
                className={`tutor-nav-item ${activeTab === item.id ? 'active' : ''}`}
              >
                <Icon size={18} className="tutor-nav-icon" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="tutor-sidebar-footer">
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

          <Link to="/" className="btn btn-outline btn-sm" style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '0.5rem', justifyContent: 'center' }}>
            <ArrowLeft size={12} /> Student Platform
          </Link>
        </div>
      </aside>

      {/* Main Content Viewport */}
      <main className="tutor-main-content">
        <header style={{ marginBottom: '2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h1 className="gradient-text" style={{ fontSize: '1.75rem', fontWeight: '800' }}>
              {menuItems.find(m => m.id === activeTab)?.label}
            </h1>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
              Welcome back, {tutorData?.name || 'Instructor'}! Manage your students, webinars, and course syllabus.
            </p>
          </div>
        </header>

        {error ? (
          <div className="mentor-error-card">
            <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Connection Error</h3>
            <p style={{ color: 'var(--text-secondary)' }}>{error}</p>
          </div>
        ) : renderActiveSection()}
      </main>

      {/* Mobile nav bar */}
      <nav className="tutor-mobile-nav glass">
        {menuItems.slice(0, 5).map((item) => {
          const Icon = item.icon;
          return (
            <button 
              key={item.id} 
              onClick={() => setActiveTab(item.id)}
              className={`tutor-mobile-nav-item ${activeTab === item.id ? 'active' : ''}`}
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
