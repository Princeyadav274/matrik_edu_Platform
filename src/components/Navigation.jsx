import React, { useState, useEffect, useRef } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import MatrikLogo from './MatrikLogo';
import {
  Heart, ShoppingCart, Bell, Wallet, Moon, Sun, Eye, BookOpen, Milestone, SlidersHorizontal, Shield, LogOut, Menu, X, Globe, Search, User
} from 'lucide-react';
import './Navigation.css';

export default function Navigation() {
  const { currentUser, logout, theme, changeTheme, isAuthenticated, openSignIn, openSignUp, submitAppFeedback } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchVal, setSearchVal] = useState('');
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [showExploreMenu, setShowExploreMenu] = useState(false);
  const [showTeachDropdown, setShowTeachDropdown] = useState(false);
  const [showMobile, setShowMobile] = useState(false);
  
  // App Feedback Modal States
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [feedbackRating, setFeedbackRating] = useState(5);
  const [feedbackComments, setFeedbackComments] = useState('');
  const [feedbackSuccess, setFeedbackSuccess] = useState('');
  
  const profileMenuRef = useRef(null);
  const exploreMenuRef = useRef(null);

  useEffect(() => {
    const searchParam = new URLSearchParams(location.search).get('search');
    if (searchParam) {
      setSearchVal(searchParam);
    } else if (!location.pathname.startsWith('/explore')) {
      setSearchVal('');
    }
  }, [location]);

  useEffect(() => {
    function handleOutsideClick(e) {
      if (profileMenuRef.current && !profileMenuRef.current.contains(e.target)) {
        setShowProfileMenu(false);
      }
    }
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    if (!feedbackComments.trim()) return;

    const res = await submitAppFeedback(feedbackRating, feedbackComments);
    if (res.success) {
      setFeedbackSuccess('✅ Thank you for your feedback! It makes Matrik better.');
      setTimeout(() => {
        setShowFeedbackModal(false);
        setFeedbackComments('');
        setFeedbackRating(5);
        setFeedbackSuccess('');
      }, 2500);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchVal.trim()) {
      navigate(`/explore?search=${encodeURIComponent(searchVal.trim())}`);
    } else {
      navigate('/explore');
    }
    setShowMobile(false);
  };

  const handleMenuLinkClick = (path) => {
    navigate(path);
    setShowExploreMenu(false);
    setShowMobile(false);
  };

  const handleThemeCycle = () => {
    changeTheme(theme === 'dark' ? 'light' : theme === 'light' ? 'comfort' : 'dark');
  };

  return (
    <header className="navbar-header glass">
      <div className="navbar-container">
        <div className="navbar-left">
          <Link to="/" className="navbar-logo" onClick={() => setShowMobile(false)}>
            <MatrikLogo size={30} />
          </Link>
          
          {(!currentUser || currentUser.role === 'Student') && (
            <div 
              className="explore-dropdown-wrapper" 
              onMouseEnter={() => setShowExploreMenu(true)} 
              onMouseLeave={() => setShowExploreMenu(false)}
            >
              <button 
                className="explore-trigger-btn" 
                onClick={() => navigate('/explore')}
                style={{ background: 'transparent', border: 'none', cursor: 'pointer' }}
              >
                Categories
              </button>
              {showExploreMenu && (
                <div className="explore-mega-menu glass animate-fade-in" style={{ width: '220px', padding: '1rem' }}>
                  <div className="mega-menu-section" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                    <h4 style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '700' }}>
                      Study Categories
                    </h4>
                    <button onClick={() => handleMenuLinkClick('/explore')} style={{ background: 'transparent', border: 'none', textAlign: 'left', padding: '0.35rem 0.5rem', cursor: 'pointer', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      All Modular Courses
                    </button>
                    <button onClick={() => handleMenuLinkClick('/explore?type=recorded')} style={{ background: 'transparent', border: 'none', textAlign: 'left', padding: '0.35rem 0.5rem', cursor: 'pointer', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      Recorded Lectures
                    </button>
                    <button onClick={() => handleMenuLinkClick('/explore?type=live')} style={{ background: 'transparent', border: 'none', textAlign: 'left', padding: '0.35rem 0.5rem', cursor: 'pointer', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      Live Webinars
                    </button>
                  </div>
                  <div className="mega-menu-section" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.75rem', borderTop: '1px solid var(--border)', paddingTop: '0.75rem' }}>
                    <h4 style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: '700' }}>
                      Mentorships
                    </h4>
                    <button onClick={() => handleMenuLinkClick('/mentorship')} style={{ background: 'transparent', border: 'none', textAlign: 'left', padding: '0.35rem 0.5rem', cursor: 'pointer', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      1-on-1 Mentorship
                    </button>
                    <button onClick={() => handleMenuLinkClick('/showcase')} style={{ background: 'transparent', border: 'none', textAlign: 'left', padding: '0.35rem 0.5rem', cursor: 'pointer', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                      Submit Project Review
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {(!currentUser || currentUser.role === 'Student') ? (
          <form onSubmit={handleSearchSubmit} className="navbar-search-form">
            <div className="search-bar-wrapper">
              <Search className="search-icon" size={16} />
              <input 
                type="text" 
                placeholder="Search for anything (React, System Design...)" 
                value={searchVal} 
                onChange={e => setSearchVal(e.target.value)} 
              />
            </div>
          </form>
        ) : (
          <>
            {currentUser?.role === 'Admin' && (
              <span className="badge badge-accent" style={{ marginLeft: '1.5rem', background: 'rgba(239, 68, 68, 0.1)', color: '#f87171', border: '1px solid rgba(239, 68, 68, 0.2)', fontSize: '0.72rem', letterSpacing: '0.08em', fontWeight: '800' }}>
                SYSTEM ADMINISTRATOR
              </span>
            )}
            {currentUser?.role === 'Tutor' && (
              <span className="badge badge-primary" style={{ marginLeft: '1.5rem', background: 'rgba(99, 102, 241, 0.1)', color: '#a5b4fc', border: '1px solid rgba(99, 102, 241, 0.2)', fontSize: '0.72rem', letterSpacing: '0.08em', fontWeight: '800' }}>
                COURSE TUTOR PORTAL
              </span>
            )}
            {currentUser?.role === 'Project Mentor' && (
              <span className="badge badge-accent" style={{ marginLeft: '1.5rem', background: 'rgba(16, 185, 129, 0.1)', color: '#a7f3d0', border: '1px solid rgba(16, 185, 129, 0.2)', fontSize: '0.72rem', letterSpacing: '0.08em', fontWeight: '800' }}>
                PROJECT MENTOR PORTAL
              </span>
            )}
          </>
        )}

        <div className="navbar-right" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <nav className="header-nav-links" style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            {currentUser?.role === 'Admin' && (
              <NavLink to="/admin-approvals" className="header-nav-item">
                Admin Management Portal
              </NavLink>
            )}
            {currentUser?.role === 'Tutor' && (
              <>
                <NavLink to="/tutor-portal?tab=overview" className="header-nav-item">
                  Overview
                </NavLink>
                <NavLink to="/tutor-portal?tab=courses" className="header-nav-item">
                  My Courses
                </NavLink>
                <NavLink to="/tutor-portal?tab=students" className="header-nav-item">
                  Enrolled Students
                </NavLink>
                <NavLink to="/tutor-portal?tab=doubts" className="header-nav-item">
                  Doubt Solver
                </NavLink>
              </>
            )}
            {currentUser?.role === 'Project Mentor' && (
              <>
                <NavLink to="/mentor-portal?tab=projects" className="header-nav-item">
                  Guided Projects
                </NavLink>
                <NavLink to="/mentor-portal?tab=requests" className="header-nav-item">
                  Requests
                </NavLink>
                <NavLink to="/mentor-portal?tab=doubts" className="header-nav-item">
                  Doubt Solver
                </NavLink>
                <NavLink to="/mentor-portal?tab=audits" className="header-nav-item">
                  Codebase Audits
                </NavLink>
              </>
            )}
            
            {(!currentUser || currentUser.role === 'Student') && (
              <>
                <div 
                  className="explore-dropdown-wrapper" 
                  onMouseEnter={() => setShowTeachDropdown(true)} 
                  onMouseLeave={() => setShowTeachDropdown(false)}
                >
                  <button 
                    className="explore-trigger-btn header-nav-item" 
                    onClick={() => navigate('/guide/tutor')}
                    style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: '0.35rem 0.1rem', fontSize: '0.9rem', fontWeight: '500' }}
                  >
                    Teach with us
                  </button>
                  {showTeachDropdown && (
                    <div className="explore-mega-menu glass animate-fade-in" style={{ width: '180px', padding: '0.75rem' }}>
                      <div className="mega-menu-section" style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                        <button onClick={() => { navigate('/tutor-portal'); setShowTeachDropdown(false); }} style={{ background: 'transparent', border: 'none', textAlign: 'left', padding: '0.35rem 0.5rem', cursor: 'pointer', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                          As Course Tutor
                        </button>
                        <button onClick={() => { navigate('/mentor-portal'); setShowTeachDropdown(false); }} style={{ background: 'transparent', border: 'none', textAlign: 'left', padding: '0.35rem 0.5rem', cursor: 'pointer', fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                          As Project Mentor
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {isAuthenticated && (
                  <>
                    <NavLink to="/explore" className="header-nav-item">
                      Learn Stuff
                    </NavLink>
                    <NavLink to="/mentorship" className="header-nav-item">
                      1-on-1 Mentorship
                    </NavLink>
                    <NavLink to="/showcase" className="header-nav-item">
                      Project Reviews
                    </NavLink>
                  </>
                )}
              </>
            )}
          </nav>

          <div className="header-divider"></div>

          {isAuthenticated ? (
            <>
              {(!currentUser || currentUser.role === 'Student') && (
                <>
                  <button className="navbar-icon-btn" title="Wishlist">
                    <Heart size={20} />
                  </button>
                  <Link to="/explore" className="navbar-icon-btn cart-btn-wrap" title="Shopping Cart" style={{ position: 'relative' }}>
                    <ShoppingCart size={20} />
                    <span className="cart-badge-dot" style={{ position: 'absolute', top: '-6px', right: '-8px', background: 'var(--primary)', color: '#fff', fontSize: '0.65rem', fontWeight: '700', borderRadius: '50%', width: '15px', height: '15px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      3
                    </span>
                  </Link>
                </>
              )}
              <button className="navbar-icon-btn" title="Notifications" style={{ position: 'relative' }}>
                <Bell size={20} />
                <span className="notif-badge-dot" style={{ position: 'absolute', top: '1px', right: '1px', background: 'var(--accent-rose)', borderRadius: '50%', width: '6px', height: '6px' }} />
              </button>
              {location.pathname !== '/' && (
                <div className="wallet-badge" title="Matrik Credit Balance">
                  <Wallet size={14} className="wallet-icon" />
                  <span className="wallet-balance">${currentUser?.walletBalance?.toFixed(2) || '0.00'}</span>
                </div>
              )}
              <button className="theme-cycle-btn" onClick={handleThemeCycle} title={`Current Theme: ${theme}`}>
                {theme === 'dark' && <Moon size={16} />}
                {theme === 'light' && <Sun size={16} />}
                {theme === 'comfort' && <Eye size={16} />}
              </button>
              <div className="user-profile-dropdown" ref={profileMenuRef}>
                <button className="avatar-btn" onClick={() => setShowProfileMenu(!showProfileMenu)}>
                  <img src={currentUser?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100'} alt={currentUser?.name} className="nav-avatar" />
                </button>
                {showProfileMenu && (
                  <div className="profile-menu glass animate-fade-in">
                    <div className="profile-menu-header">
                      <h4>{currentUser?.name}</h4>
                      <span className="profile-menu-role">{currentUser?.role}</span>
                    </div>
                    <div className="profile-menu-links">
                      {currentUser?.role === 'Admin' && (
                        <Link to="/admin-approvals" onClick={() => setShowProfileMenu(false)}>
                          <Shield size={14} /> Admin Portal
                        </Link>
                      )}
                      {currentUser?.role === 'Tutor' && (
                        <Link to="/tutor-portal" onClick={() => setShowProfileMenu(false)} className="tutor-portal-link">
                          <BookOpen size={14} /> Tutor Dashboard
                        </Link>
                      )}
                      {currentUser?.role === 'Project Mentor' && (
                        <Link to="/mentor-portal" onClick={() => setShowProfileMenu(false)} className="mentor-portal-link">
                          <User size={14} /> Mentor Dashboard
                        </Link>
                      )}
                      {currentUser?.role === 'Student' && (
                        <>
                          <Link to="/explore" onClick={() => setShowProfileMenu(false)}>
                            <BookOpen size={14} /> Learn Stuff
                          </Link>
                          <Link to="/mentorship" onClick={() => setShowProfileMenu(false)}>
                            <Milestone size={14} /> My Mentorships
                          </Link>
                          <Link to="/showcase" onClick={() => setShowProfileMenu(false)}>
                            <SlidersHorizontal size={14} /> Project Reviews
                          </Link>
                        </>
                      )}
                      <button 
                        onClick={() => { setShowProfileMenu(false); setShowFeedbackModal(true); }} 
                        style={{ background: 'transparent', border: 'none', width: '100%', textAlign: 'left', padding: '0.5rem 1rem', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.85rem' }}
                        className="mentor-portal-link"
                      >
                        <Heart size={14} style={{ color: 'var(--primary)' }} /> Submit App Feedback
                      </button>
                    </div>
                    <button className="profile-logout-btn" onClick={() => { setShowProfileMenu(false); logout(); }}>
                      <LogOut size={14} /> Log Out
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <button className="navbar-icon-btn" onClick={openSignIn}>
                <ShoppingCart size={20} />
              </button>
              <button className="theme-cycle-btn" onClick={handleThemeCycle} title={`Current Theme: ${theme}`}>
                {theme === 'dark' && <Moon size={16} />}
                {theme === 'light' && <Sun size={16} />}
                {theme === 'comfort' && <Eye size={16} />}
              </button>
              <button className="btn btn-outline" onClick={openSignIn}>
                Log in
              </button>
              <button className="btn btn-primary" onClick={openSignUp}>
                Sign up
              </button>
              <button className="navbar-icon-btn" onClick={openSignIn} style={{ border: '1px solid var(--border)', borderRadius: '6px', width: '34px', height: '34px', justifyContent: 'center' }}>
                <Globe size={16} />
              </button>
            </>
          )}
        </div>

        <div className="navbar-mobile-trigger">
          <button className="mobile-menu-btn" onClick={() => setShowMobile(!showMobile)}>
            {showMobile ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {showMobile && (
        <div className="mobile-drawer glass animate-fade-in">
          <form onSubmit={handleSearchSubmit} className="mobile-search-form">
            <div className="search-bar-wrapper">
              <Search className="search-icon" size={16} />
              <input 
                type="text" 
                placeholder="Search..." 
                value={searchVal} 
                onChange={e => setSearchVal(e.target.value)} 
              />
            </div>
          </form>
          <div className="mobile-drawer-links">
            {currentUser?.role === 'Admin' ? (
              <Link to="/admin-approvals" onClick={() => setShowMobile(false)}>Admin Portal</Link>
            ) : (
              <>
                <Link to="/" onClick={() => setShowMobile(false)}>Home</Link>
                <Link to="/explore" onClick={() => setShowMobile(false)}>Learn (Courses)</Link>
                <Link to="/mentorship" onClick={() => setShowMobile(false)}>Build (Mentors)</Link>
                <Link to="/showcase" onClick={() => setShowMobile(false)}>Review (Projects)</Link>
                <Link to="/tutor-portal" onClick={() => setShowMobile(false)} className="tutor-accent">Teach: Course Tutor</Link>
                <Link to="/mentor-portal" onClick={() => setShowMobile(false)} className="mentor-accent">Teach: Project Mentor</Link>
              </>
            )}
            <div className="mobile-drawer-footer">
              {isAuthenticated ? (
                <>
                  {location.pathname !== '/' && (
                    <div className="mobile-wallet">
                      <Wallet size={14} />
                      <span>Credit: ${currentUser?.walletBalance?.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="mobile-theme-row">
                    <span>Theme:</span>
                    <button onClick={handleThemeCycle} className="btn btn-outline btn-sm">
                      {theme.toUpperCase()}
                    </button>
                  </div>
                  <button onClick={() => { setShowMobile(false); logout(); }} className="btn btn-outline btn-sm logout-btn">
                    <LogOut size={12} /> Log Out
                  </button>
                </>
              ) : (
                <>
                  <div className="mobile-theme-row">
                    <span>Theme:</span>
                    <button onClick={handleThemeCycle} className="btn btn-outline btn-sm">
                      {theme.toUpperCase()}
                    </button>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', width: '100%', marginTop: '0.5rem' }}>
                    <button onClick={() => { setShowMobile(false); openSignIn(); }} className="btn btn-outline btn-sm" style={{ flex: 1 }}>
                      Log In
                    </button>
                    <button onClick={() => { setShowMobile(false); openSignUp(); }} className="btn btn-primary btn-sm" style={{ flex: 1 }}>
                      Sign Up
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* App Feedback Modal */}
      {showFeedbackModal && (
        <div className="booking-modal-overlay" onClick={() => setShowFeedbackModal(false)} style={{ zIndex: 1000 }}>
          <div className="booking-modal glass" onClick={e => e.stopPropagation()} style={{ maxWidth: '440px', padding: '1.75rem', textAlign: 'left' }}>
            <button className="modal-close" onClick={() => setShowFeedbackModal(false)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '1.25rem', float: 'right' }}>×</button>
            <h2 className="gradient-text" style={{ fontSize: '1.35rem', fontWeight: '800', marginBottom: '0.5rem' }}>Submit App Feedback</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginBottom: '1.25rem' }}>
              We value your thoughts. Let us know how we can improve the Matrik experience!
            </p>

            {feedbackSuccess ? (
              <div className="app-success-banner" style={{ padding: '1rem', justifyContent: 'center' }}>
                {feedbackSuccess}
              </div>
            ) : (
              <form onSubmit={handleFeedbackSubmit}>
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label className="form-label" style={{ marginBottom: '0.5rem', display: 'block' }}>Rating</label>
                  <select 
                    className="form-input" 
                    value={feedbackRating} 
                    onChange={e => setFeedbackRating(parseInt(e.target.value))} 
                    style={{ width: '100%' }}
                  >
                    <option value="5">⭐⭐⭐⭐⭐ Excellent (5/5)</option>
                    <option value="4">⭐⭐⭐⭐ Good (4/5)</option>
                    <option value="3">⭐⭐⭐ Average (3/5)</option>
                    <option value="2">⭐⭐ Fair (2/5)</option>
                    <option value="1">⭐ Poor (1/5)</option>
                  </select>
                </div>
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label className="form-label" style={{ marginBottom: '0.5rem', display: 'block' }}>Your Comments</label>
                  <textarea 
                    className="form-input" 
                    rows={3} 
                    placeholder="Tell us what you like or what we can fix..." 
                    value={feedbackComments} 
                    onChange={e => setFeedbackComments(e.target.value)} 
                    required 
                    style={{ width: '100%' }}
                  />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '0.5rem' }}>
                  Send Feedback
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </header>
  );
}