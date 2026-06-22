import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, ArrowRight, Sparkles, X, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import MatrikLogo from './MatrikLogo';
import './AuthModal.css';

export default function AuthModal() {
  const { 
    showAuthModal, 
    closeAuthModal, 
    authModalTab, 
    setAuthModalTab, 
    login, 
    signup 
  } = useApp();
  
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [activeRole, setActiveRole] = useState('Student');
  const [error, setError] = useState('');

  // Sync isSignUp tab with context state
  const isSignUp = authModalTab === 'signup';

  useEffect(() => {
    if (showAuthModal) {
      setError('');
      setEmail('');
      setPassword('');
      setName('');
    }
  }, [showAuthModal]);

  if (!showAuthModal) return null;

  const navigateToDashboard = (role) => {
    if (role === 'Tutor') {
      navigate('/tutor-portal');
    } else if (role === 'Project Mentor') {
      navigate('/mentor-portal');
    } else if (role === 'Admin') {
      navigate('/admin-approvals');
    } else {
      navigate('/');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const targetEmail = email || 'prince@matrik.com';
    
    let res;
    if (isSignUp) {
      res = await signup(name, targetEmail, password, activeRole);
    } else {
      res = await login(targetEmail, password, activeRole);
    }

    if (res.success) {
      closeAuthModal();
      navigateToDashboard(activeRole);
    } else {
      setError(res.error || 'Authentication failed');
    }
  };

  const handleDemoLogin = async () => {
    setError('');
    const demoEmails = {
      'Student': 'prince@matrik.com',
      'Admin': 'admin@matrik.com',
      'Tutor': 'david@matrik.com',
      'Project Mentor': 'arjun@matrik.com'
    };
    const emailToUse = demoEmails[activeRole] || 'prince@matrik.com';
    const res = await login(emailToUse, 'password', activeRole);
    if (res.success) {
      closeAuthModal();
      navigateToDashboard(activeRole);
    } else {
      setError(res.error);
    }
  };

  return (
    <div className="auth-modal-overlay" onClick={closeAuthModal}>
      <div className="auth-modal-container glass animate-fade-in" onClick={(e) => e.stopPropagation()}>
        {/* Close Button */}
        <button className="auth-modal-close-btn" onClick={closeAuthModal} title="Close window">
          <X size={18} />
        </button>

        <div className="auth-modal-header">
          <div className="auth-modal-logo" style={{ display: 'flex', justifyContent: 'center', marginBottom: '0.5rem' }}>
            <MatrikLogo size={38} />
          </div>
          <p className="auth-modal-tagline">
            Join modular courses, schedule personal tuition, and review projects with industry experts.
          </p>
        </div>

        {error && (
          <div className="auth-modal-error-banner">
            {error}
          </div>
        )}

        {/* Role Selector Tabs */}
        <div className="auth-role-selector">
          {['Student', 'Admin', 'Tutor', 'Project Mentor'].map((role) => (
            <button
              key={role}
              type="button"
              className={`role-tab-btn ${activeRole === role ? 'active' : ''}`}
              onClick={() => setActiveRole(role)}
            >
              {role}
            </button>
          ))}
        </div>

        {/* Sign In vs Sign Up Tab */}
        <div className="auth-mode-tabs">
          <button 
            type="button" 
            className={`auth-mode-tab-btn ${!isSignUp ? 'active' : ''}`}
            onClick={() => setAuthModalTab('signin')}
          >
            Sign In
          </button>
          <button 
            type="button" 
            className={`auth-mode-tab-btn ${isSignUp ? 'active' : ''}`}
            onClick={() => setAuthModalTab('signup')}
          >
            Create Account
          </button>
        </div>

        {/* Input Form */}
        <form onSubmit={handleSubmit} className="auth-modal-form">
          {isSignUp && (
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <div className="input-icon-wrapper">
                <input 
                  type="text" 
                  className="form-input" 
                  placeholder="Prince Yadav"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div className="input-icon-wrapper">
              <Mail className="input-inner-icon" size={15} />
              <input 
                type="email" 
                className="form-input has-icon" 
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="input-icon-wrapper">
              <Lock className="input-inner-icon" size={15} />
              <input 
                type="password" 
                className="form-input has-icon" 
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary auth-modal-submit-btn w-full">
            {isSignUp ? 'Create Matrik Account' : 'Sign In'} <ArrowRight size={16} />
          </button>
        </form>

        <div className="auth-modal-divider">
          <span>or continue with</span>
        </div>

        {/* Demo Bypass Action */}
        <button 
          type="button" 
          className="btn btn-outline demo-auth-modal-btn w-full" 
          onClick={handleDemoLogin}
        >
          <Sparkles className="text-orange animate-pulse-slow" size={15} />
          <span>Quick Login (Demo {activeRole})</span>
        </button>

        <p className="auth-modal-footer">
          By signing up, you agree to Matrik's professional tutoring guidelines and terms of service.
        </p>
      </div>
    </div>
  );
}
