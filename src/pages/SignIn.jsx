import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Lock, Mail, ArrowRight, Sparkles } from 'lucide-react';
import MatrikLogo from '../components/MatrikLogo';
import './SignIn.css';

export default function SignIn() {
  const { login, signup } = useApp();
  const navigate = useNavigate();
  
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [activeRole, setActiveRole] = useState('Student');
  const [error, setError] = useState('');

  const navigateToDashboard = (role) => {
    if (role === 'Tutor') {
      navigate('/tutor-portal');
    } else if (role === 'Project Mentor') {
      navigate('/mentor-portal');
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
      navigateToDashboard(activeRole);
    } else {
      setError(res.error);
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
      navigateToDashboard(activeRole);
    } else {
      setError(res.error);
    }
  };

  return (
    <div className="signin-page-wrapper">
      {/* Visual background glows */}
      <div className="signin-glow-1 animate-pulse-slow"></div>
      <div className="signin-glow-2 animate-pulse-slow"></div>

      <div className="signin-box glass animate-fade-in">
        <div className="signin-logo-engaging" style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem', width: '100%' }}>
          <MatrikLogo size={46} />
        </div>
        
        <p className="signin-tagline">
          Attend video lectures, get 1-on-1 doubt solving, and request codebase reviews from industry experts.
        </p>

        {error && (
          <div className="auth-error-banner glass">
            {error}
          </div>
        )}

        {/* Role Selector Tabs */}
        <div className="role-selector-header" style={{ maxWidth: '100%', marginBottom: '1rem', background: 'rgba(0,0,0,0.2)' }}>
          <div className="role-selector-options">
            {['Student', 'Admin', 'Tutor', 'Project Mentor'].map((role) => (
              <button
                key={role}
                type="button"
                className={`role-select-btn ${activeRole === role ? 'active' : ''}`}
                onClick={() => setActiveRole(role)}
              >
                {role}
              </button>
            ))}
          </div>
        </div>

        {/* Auth Mode Tabs */}
        <div className="auth-tabs">
          <button 
            type="button" 
            className={`auth-tab-btn ${!isSignUp ? 'active' : ''}`}
            onClick={() => setIsSignUp(false)}
          >
            Sign In
          </button>
          <button 
            type="button" 
            className={`auth-tab-btn ${isSignUp ? 'active' : ''}`}
            onClick={() => setIsSignUp(true)}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {/* Sign Up Name Field */}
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

          {/* Email */}
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div className="input-icon-wrapper">
              <Mail className="input-inner-icon" size={16} />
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

          {/* Password */}
          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="input-icon-wrapper">
              <Lock className="input-inner-icon" size={16} />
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

          <button type="submit" className="btn btn-primary auth-submit-btn w-full">
            {isSignUp ? 'Create Matrik Account' : 'Sign In to Dashboard'} <ArrowRight size={18} />
          </button>
        </form>

        <div className="divider-line">
          <span>or continue with</span>
        </div>

        {/* Demo Bypass Action */}
        <button 
          type="button" 
          className="btn btn-outline demo-auth-btn w-full" 
          onClick={handleDemoLogin}
        >
          <Sparkles className="text-orange animate-pulse-slow" size={16} />
          <span>Quick Login (Demo Account)</span>
        </button>

        <p className="auth-footer-note">
          By continuing, you agree to Matrik's terms of service and professional tutoring guidelines.
        </p>
      </div>
    </div>
  );
}
