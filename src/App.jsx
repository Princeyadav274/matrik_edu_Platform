import React, { useEffect, useRef, useState } from 'react';
import { HashRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useApp } from './context/AppContext';
import Navigation from './components/Navigation';
import SignIn from './pages/SignIn';
import LandingPage from './pages/LandingPage';
import ExploreDashboard from './pages/ExploreDashboard';
import MentorHub from './pages/MentorHub';
import ShowcasePortal from './pages/ShowcasePortal';
import Classroom from './pages/Classroom';
import WelcomeSplash from './components/WelcomeSplash';
import AdminApprovals from './pages/AdminApprovals';
import MentorProfile from './pages/MentorProfile';
import AuthModal from './components/AuthModal';
import RoleGuide from './pages/RoleGuide';
import TutorPortal from './pages/TutorPortal';
import MentorPortal from './pages/MentorPortal';

// Helper component to redirect guest users to landing page and pop up the sign-in modal
function NavigateToLogin({ role }) {
  const { openSignIn } = useApp();
  useEffect(() => {
    openSignIn();
  }, [openSignIn]);
  return <Navigate to="/" replace />;
}

// Student-only route guard
function StudentRoute({ children }) {
  const { isAuthenticated, currentUser } = useApp();
  if (!isAuthenticated) return <NavigateToLogin role="Student" />;
  if (currentUser && currentUser.role !== 'Student') {
    if (currentUser.role === 'Tutor') return <Navigate to="/tutor-portal" replace />;
    if (currentUser.role === 'Project Mentor') return <Navigate to="/mentor-portal" replace />;
    if (currentUser.role === 'Admin') return <Navigate to="/admin-approvals" replace />;
  }
  return children;
}

// Tutor-only route guard
function TutorRoute({ children }) {
  const { isAuthenticated, currentUser } = useApp();
  if (!isAuthenticated) return <NavigateToLogin role="Tutor" />;
  if (currentUser && currentUser.role !== 'Tutor') {
    if (currentUser.role === 'Student') return <Navigate to="/" replace />;
    if (currentUser.role === 'Project Mentor') return <Navigate to="/mentor-portal" replace />;
    if (currentUser.role === 'Admin') return <Navigate to="/admin-approvals" replace />;
  }
  return children;
}

// Project Mentor-only route guard
function MentorRoute({ children }) {
  const { isAuthenticated, currentUser } = useApp();
  if (!isAuthenticated) return <NavigateToLogin role="Project Mentor" />;
  if (currentUser && currentUser.role !== 'Project Mentor') {
    if (currentUser.role === 'Student') return <Navigate to="/" replace />;
    if (currentUser.role === 'Tutor') return <Navigate to="/tutor-portal" replace />;
    if (currentUser.role === 'Admin') return <Navigate to="/admin-approvals" replace />;
  }
  return children;
}

// Admin-only route guard
function AdminRoute({ children }) {
  const { isAuthenticated, currentUser } = useApp();
  if (!isAuthenticated) return <NavigateToLogin role="Admin" />;
  if (currentUser && currentUser.role !== 'Admin') {
    if (currentUser.role === 'Student') return <Navigate to="/" replace />;
    if (currentUser.role === 'Tutor') return <Navigate to="/tutor-portal" replace />;
    if (currentUser.role === 'Project Mentor') return <Navigate to="/mentor-portal" replace />;
  }
  return children;
}

function App() {
  const { isAuthenticated } = useApp();
  // Track if splash has been shown this session to prevent remounting on re-renders
  const splashShownRef = useRef(false);
  const [showSplash, setShowSplash] = useState(false);

  useEffect(() => {
    if (isAuthenticated && !splashShownRef.current) {
      splashShownRef.current = true;
      setShowSplash(true);
      // Auto-hide after the splash animation completes (3.6s + buffer)
      const t = setTimeout(() => setShowSplash(false), 4000);
      return () => clearTimeout(t);
    }
  }, [isAuthenticated]);

  return (
    <Router>
      <Routes>
        {/* Role-Gated Dashboards Redirects */}
        <Route 
          path="/mentor" 
          element={<Navigate to="/mentor-portal" replace />} 
        />
        <Route 
          path="/expert" 
          element={<Navigate to="/mentor-portal" replace />} 
        />
        
        {/* Main Application Layout (accessible by both guests and authenticated students) */}
        <Route path="*" element={
          <div className="app-layout">
            {/* 3D Entry Splash Screen - shown once per login session */}
            {showSplash && <WelcomeSplash onDone={() => setShowSplash(false)} />}

            {/* Navigation Header (fixed at top) */}
            <Navigation />

            {/* Reusable Authentication Modal Overlay */}
            <AuthModal />
            
            {/* Active Page View Wrapper */}
            <main className="main-content">
              <Routes>
                {/* Public Pages */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/explore" element={<ExploreDashboard />} />
                <Route path="/mentor-profile/:mentorId" element={<MentorProfile />} />
                <Route path="/guide/:activeRole" element={<RoleGuide />} />
                <Route path="/signin" element={<NavigateToLogin role="Student" />} />

                {/* Private Student Gated Pages */}
                <Route 
                  path="/mentorship" 
                  element={<StudentRoute><MentorHub /></StudentRoute>} 
                />
                <Route 
                  path="/showcase" 
                  element={<StudentRoute><ShowcasePortal /></StudentRoute>} 
                />
                <Route 
                  path="/classroom" 
                  element={<StudentRoute><Classroom /></StudentRoute>} 
                />
                <Route 
                  path="/admin-approvals" 
                  element={<AdminRoute><AdminApprovals /></AdminRoute>} 
                />
                <Route 
                  path="/tutor-portal" 
                  element={<TutorRoute><TutorPortal /></TutorRoute>} 
                />
                <Route 
                  path="/mentor-portal" 
                  element={<MentorRoute><MentorPortal /></MentorRoute>} 
                />

                {/* Catch-all Fallback */}
                <Route path="*" element={<LandingPage />} />
              </Routes>
            </main>
          </div>
        } />
      </Routes>
    </Router>
  );
}

export default App;
