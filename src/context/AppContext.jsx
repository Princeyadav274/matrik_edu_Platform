import React, { createContext, useContext, useState, useEffect } from 'react';

const AppContext = createContext();

export const useApp = () => useContext(AppContext);

export const AppProvider = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [courses, setCourses] = useState([]);
  const [mentors, setMentors] = useState([]);
  const [mentorships, setMentorships] = useState([]);
  const [reviewRequests, setReviewRequests] = useState([]);
  const [activeMentorshipId, setActiveMentorshipId] = useState(null);
  const [theme, setTheme] = useState('dark'); // Default to previous dark theme
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authModalTab, setAuthModalTab] = useState('signin');

  const API_URL = 'http://localhost:5000/api';

  // Load profile from localStorage on boot
  useEffect(() => {
    const savedUser = localStorage.getItem('matrik_user');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        setCurrentUser(parsed);
        setIsAuthenticated(true);
        setTheme(parsed.theme || 'dark');
        document.body.className = `theme-${parsed.theme || 'dark'}`;
      } catch (err) {
        console.error('Failed to parse saved user', err);
      }
    }
  }, []);

  // Fetch data when authenticated
  useEffect(() => {
    fetchData();
  }, [isAuthenticated, currentUser?._id, currentUser?.role]);

  const fetchData = async () => {
    try {
      // Fetch public courses
      const coursesRes = await fetch(`${API_URL}/courses`);
      const coursesData = await coursesRes.json();
      setCourses(coursesData.courses || []);

      // Fetch public mentors
      let fetchedMentors = [];
      try {
        const mentorsRes = await fetch(`${API_URL}/mentors`);
        const mentorsData = await mentorsRes.json();
        if (mentorsData.success && mentorsData.mentors && mentorsData.mentors.length > 0) {
          fetchedMentors = mentorsData.mentors.map(m => {
            const app = m.mentorApplication || {};
            return {
              id: m._id,
              name: m.name,
              avatar: m.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
              title: app.title || 'Expert Mentor',
              role: `${app.title || 'Mentor'} ${app.company ? `at ${app.company}` : ''}`,
              company: app.company || '',
              rating: 4.8,
              skills: app.skills || [],
              monthlyRate: '$149/mo',
              experience: app.experience || 'Industry professional with extensive coaching experience.'
            };
          });
        }
      } catch (err) {
        console.error('Failed to fetch mentors from API', err);
      }

      if (fetchedMentors.length > 0) {
        setMentors(fetchedMentors);
      } else {
        // Fallback mock mentors
        setMentors([
          {
            id: 'mentor-1',
            name: 'Sarah Jenkins',
            title: 'Senior Full Stack Mentor',
            role: 'Staff Engineer at Microsoft',
            company: 'Microsoft',
            avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200',
            rating: 4.95,
            skills: ['React', 'Node.js', 'System Design', 'Figma'],
            monthlyRate: '$149/mo',
            experience: '8+ years of Web Dev. Passionate about structuring clean architectures.'
          },
          {
            id: 'mentor-2',
            name: 'Alex Rivera',
            title: 'Senior Cloud Engineer & Architect',
            role: 'Senior Cloud Architect at Google',
            company: 'Google',
            avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200',
            rating: 4.88,
            skills: ['AWS', 'Docker', 'Go', 'Kubernetes'],
            monthlyRate: '$169/mo',
            experience: 'Cloud expert specializing in containerization and autoscaling infrastructures.'
          },
          {
            id: 'mentor-3',
            name: 'Elena Rostova',
            title: 'UI/UX Design Lead',
            role: 'UI/UX Design Lead at Spotify',
            company: 'Spotify',
            avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200',
            rating: 5,
            skills: ['Figma', 'Interactive Design', 'CSS Variables', 'Animation'],
            monthlyRate: '$189/mo',
            experience: 'Figma wizard. Design system architecture consultant for Spotify Apps.'
          }
        ]);
      }
    } catch (err) {
      console.error('Failed to load public data', err);
    }

    if (!currentUser?._id) {
      setMentorships([]);
      setReviewRequests([]);
      return;
    }

    try {
      // Sync private profile
      const profileRes = await fetch(`${API_URL}/auth/profile/${currentUser._id}`);
      const profileData = await profileRes.json();
      if (profileData.user) {
        setCurrentUser(profileData.user);
        setTheme(profileData.user.theme || 'dark');
        document.body.className = `theme-${profileData.user.theme || 'dark'}`;
      }

      // Fetch mentorships
      const mentorshipsRes = await fetch(`${API_URL}/mentorship/${currentUser._id}`);
      const mentorshipsData = await mentorshipsRes.json();
      const mList = mentorshipsData.mentorships || [];
      setMentorships(mList);
      if (mList.length > 0 && !activeMentorshipId) {
        setActiveMentorshipId(mList[0]._id);
      }

      // Fetch review requests
      const reviewsRes = await fetch(`${API_URL}/reviews/${currentUser._id}`);
      const reviewsData = await reviewsRes.json();
      setReviewRequests(reviewsData.reviews || []);
    } catch (err) {
      console.error('API Fetch private user error:', err);
    }
  };

  const login = async (email, password, role) => {
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role })
      });
      const data = await res.json();
      if (data.success && data.user) {
        setCurrentUser(data.user);
        setIsAuthenticated(true);
        localStorage.setItem('matrik_user', JSON.stringify(data.user));
        setTheme(data.user.theme || 'dark');
        document.body.className = `theme-${data.user.theme || 'dark'}`;
        return { success: true };
      } else {
        return { success: false, error: data.error || 'Login failed' };
      }
    } catch (err) {
      console.error('Login error:', err);
      return { success: false, error: 'Network error. Please try again.' };
    }
  };

  const signup = async (name, email, password, role) => {
    try {
      const res = await fetch(`${API_URL}/auth/signup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role })
      });
      const data = await res.json();
      if (data.success && data.user) {
        setCurrentUser(data.user);
        setIsAuthenticated(true);
        localStorage.setItem('matrik_user', JSON.stringify(data.user));
        setTheme(data.user.theme || 'dark');
        document.body.className = `theme-${data.user.theme || 'dark'}`;
        return { success: true };
      } else {
        return { success: false, error: data.error || 'Signup failed' };
      }
    } catch (err) {
      console.error('Signup error:', err);
      return { success: false, error: 'Network error. Please try again.' };
    }
  };

  const logout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
    localStorage.removeItem('matrik_user');
  };

  const changeTheme = async (newTheme) => {
    setTheme(newTheme);
    document.body.className = `theme-${newTheme}`;
    if (currentUser?._id) {
      try {
        await fetch(`${API_URL}/auth/theme`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: currentUser._id, theme: newTheme })
        });
        const updated = { ...currentUser, theme: newTheme };
        setCurrentUser(updated);
        localStorage.setItem('matrik_user', JSON.stringify(updated));
      } catch (err) {
        console.error('Theme sync error:', err);
      }
    }
  };

  const startCourseTrial = async (courseId) => {
    if (currentUser?._id) {
      try {
        const res = await fetch(`${API_URL}/courses/trial`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: currentUser._id, courseId })
        });
        const data = await res.json();
        if (data.success) {
          const updated = { ...currentUser, trials: data.trials };
          setCurrentUser(updated);
          localStorage.setItem('matrik_user', JSON.stringify(updated));
          await fetchData();
        }
      } catch (err) {
        console.error('Start trial error:', err);
      }
    }
  };

  const subscribeToMentor = async (mentorId, projectTitle, projectDescription) => {
    if (currentUser?._id) {
      try {
        const res = await fetch(`${API_URL}/mentorship/subscribe`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: currentUser._id, mentor: mentorId, projectTitle, projectDescription })
        });
        const data = await res.json();
        if (data.success && data.mentorship) {
          setMentorships(prev => [...prev, data.mentorship]);
          setActiveMentorshipId(data.mentorship._id);
          const updated = { ...currentUser, walletBalance: data.walletBalance };
          setCurrentUser(updated);
          localStorage.setItem('matrik_user', JSON.stringify(updated));
          return { success: true };
        } else {
          return { success: false, error: data.error };
        }
      } catch (err) {
        console.error('Subscribe to mentor error:', err);
        return { success: false, error: 'Network error.' };
      }
    }
  };

  const updateMilestoneStatus = async (mentorshipId, taskId, status) => {
    try {
      const res = await fetch(`${API_URL}/mentorship/kanban`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mentorshipId, taskId, status })
      });
      const data = await res.json();
      if (data.success) {
        setMentorships(prev => prev.map(m => m._id === mentorshipId ? data.mentorship : m));
      }
    } catch (err) {
      console.error('Update milestone error:', err);
    }
  };

  const addMilestoneTask = async (mentorshipId, text) => {
    try {
      const res = await fetch(`${API_URL}/mentorship/task/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mentorshipId, text })
      });
      const data = await res.json();
      if (data.success) {
        setMentorships(prev => prev.map(m => m._id === mentorshipId ? data.mentorship : m));
      }
    } catch (err) {
      console.error('Add milestone task error:', err);
    }
  };

  const sendMentorMessage = async (mentorshipId, text, sender = 'user') => {
    if (text.trim()) {
      try {
        const res = await fetch(`${API_URL}/mentorship/chat`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mentorshipId, sender, text })
        });
        const data = await res.json();
        if (data.success) {
          setMentorships(prev => prev.map(m => m._id === mentorshipId ? { ...m, chat: data.chat } : m));
        }
      } catch (err) {
        console.error('Send message error:', err);
      }
    }
  };

  const fetchMentorshipsOnly = async () => {
    if (!currentUser?._id) return;
    try {
      const res = await fetch(`${API_URL}/mentorship/${currentUser._id}`);
      const data = await res.json();
      if (data.mentorships) {
        setMentorships(data.mentorships);
      }
    } catch (err) {
      console.error('Fetch mentorships error:', err);
    }
  };

  const bookMentorshipMeeting = async (mentorshipId, date, time, topic) => {
    try {
      const res = await fetch(`${API_URL}/mentorship/${mentorshipId}/book-meeting`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date, time, topic })
      });
      const data = await res.json();
      if (data.success) {
        setMentorships(prev => prev.map(m => m._id === mentorshipId ? { ...m, meetings: data.meetings } : m));
        return { success: true };
      } else {
        return { success: false, error: data.error || 'Failed to book meeting' };
      }
    } catch (err) {
      console.error('Book meeting error:', err);
      return { success: false, error: 'Network error. Please try again.' };
    }
  };

  const submitReviewRequest = async (requestedMentor, company, avatar, reviewMessage) => {
    if (currentUser?._id) {
      try {
        const res = await fetch(`${API_URL}/reviews/request`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            userId: currentUser._id,
            projectTitle: currentUser.currentProject?.title || 'My Project Workspace',
            requestedMentor,
            company,
            avatar,
            reviewMessage
          })
        });
        const data = await res.json();
        if (data.success && data.review) {
          setReviewRequests(prev => [data.review, ...prev]);
          const updated = { ...currentUser, walletBalance: data.walletBalance };
          setCurrentUser(updated);
          localStorage.setItem('matrik_user', JSON.stringify(updated));
          return { success: true };
        } else {
          return { success: false, error: data.error };
        }
      } catch (err) {
        console.error('Request review error:', err);
        return { success: false, error: 'Network error.' };
      }
    }
  };

  const applyForMentor = async (userIdOrData, optionalData) => {
    try {
      const id = optionalData ? userIdOrData : currentUser?._id;
      const data = optionalData ? optionalData : userIdOrData;
      const res = await fetch(`${API_URL}/mentor/${id}/apply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      const dataJson = await res.json();
      if (dataJson.success) {
        const updated = {
          ...currentUser,
          mentorStatus: dataJson.mentorStatus,
          mentorApplication: dataJson.mentorApplication
        };
        setCurrentUser(updated);
        localStorage.setItem('matrik_user', JSON.stringify(updated));
        return { success: true };
      }
      return { success: false, error: dataJson.error };
    } catch (err) {
      console.error('Apply for mentor error:', err);
      return { success: false, error: 'Network error.' };
    }
  };

  const getPendingApplications = async () => {
    try {
      const res = await fetch(`${API_URL}/admin/applications`);
      const data = await res.json();
      return (data.success && data.applications) || [];
    } catch (err) {
      console.error('Get applications error:', err);
      return [];
    }
  };

  const approveMentor = async (userId, status = 'Approved') => {
    try {
      const res = await fetch(`${API_URL}/admin/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, status })
      });
      const data = await res.json();
      return data.success;
    } catch (err) {
      console.error('Approve mentor error:', err);
      return false;
    }
  };

  const registerForLiveCourse = async (courseId) => {
    try {
      setCourses(prev =>
        prev.map(c => (c.id === courseId ? { ...c, registered: !c.registered } : c))
      );
    } catch (err) {
      console.error('Register for live course error:', err);
    }
  };

  const submitCourseComplaint = async (courseId, courseTitle, description) => {
    try {
      const res = await fetch(`${API_URL}/courses/complaint`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentName: currentUser?.name,
          studentEmail: currentUser?.email,
          courseId,
          courseTitle,
          description
        })
      });
      const data = await res.json();
      return data;
    } catch (err) {
      console.error(err);
      return { success: false, error: 'Could not connect to server' };
    }
  };

  const submitAppFeedback = async (rating, comments) => {
    try {
      const res = await fetch(`${API_URL}/app-feedback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userName: currentUser?.name,
          userEmail: currentUser?.email,
          rating,
          comments
        })
      });
      const data = await res.json();
      return data;
    } catch (err) {
      console.error(err);
      return { success: false, error: 'Could not connect to server' };
    }
  };

  const requestMentorship = async (mentor, projectTitle, projectDescription) => {
    if (currentUser?._id) {
      try {
        const res = await fetch(`${API_URL}/mentorship/request`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId: currentUser._id, mentor, projectTitle, projectDescription })
        });
        const data = await res.json();
        if (data.success && data.mentorship) {
          setMentorships(prev => [...prev, data.mentorship]);
          setActiveMentorshipId(data.mentorship._id);
          return { success: true, mentorship: data.mentorship };
        } else {
          return { success: false, error: data.error };
        }
      } catch (err) {
        console.error('Request mentorship error:', err);
        return { success: false, error: 'Network error.' };
      }
    }
  };

  const acceptMentorshipRequest = async (mentorshipId) => {
    try {
      const res = await fetch(`${API_URL}/mentorship/${mentorshipId}/accept`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json();
      if (data.success && data.mentorship) {
        setMentorships(prev => prev.map(m => m._id === mentorshipId ? data.mentorship : m));
        return { success: true };
      }
      return { success: false, error: data.error };
    } catch (err) {
      console.error(err);
      return { success: false, error: 'Network error' };
    }
  };

  const payForMentorship = async (mentorshipId) => {
    try {
      const res = await fetch(`${API_URL}/mentorship/${mentorshipId}/pay`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      const data = await res.json();
      if (data.success && data.mentorship) {
        setMentorships(prev => prev.map(m => m._id === mentorshipId ? data.mentorship : m));
        const updated = { ...currentUser, walletBalance: data.walletBalance };
        setCurrentUser(updated);
        localStorage.setItem('matrik_user', JSON.stringify(updated));
        return { success: true };
      }
      return { success: false, error: data.error };
    } catch (err) {
      console.error(err);
      return { success: false, error: 'Network error' };
    }
  };

  const openSignIn = () => {
    setAuthModalTab('signin');
    setShowAuthModal(true);
  };

  const openSignUp = () => {
    setAuthModalTab('signup');
    setShowAuthModal(true);
  };

  const closeAuthModal = () => {
    setShowAuthModal(false);
  };

  const activeMentorship = mentorships.find(m => m._id === activeMentorshipId) || null;

  return (
    <AppContext.Provider
      value={{
        isAuthenticated,
        login,
        signup,
        logout,
        currentUser,
        courses,
        mentors,
        mentorships,
        activeMentorshipId,
        setActiveMentorshipId,
        activeMentorship,
        reviewRequests,
        registerForLiveCourse,
        addMilestoneTask,
        updateMilestoneStatus,
        sendMentorMessage,
        submitReviewRequest,
        theme,
        changeTheme,
        startCourseTrial,
        subscribeToMentor,
        fetchData,
        applyForMentor,
        getPendingApplications,
        approveMentor,
        showAuthModal,
        setShowAuthModal,
        authModalTab,
        setAuthModalTab,
        openSignIn,
        openSignUp,
        closeAuthModal,
        submitCourseComplaint,
        submitAppFeedback,
        requestMentorship,
        acceptMentorshipRequest,
        payForMentorship,
        fetchMentorshipsOnly,
        bookMentorshipMeeting
      }}
    >
      {children}
    </AppContext.Provider>
  );
};