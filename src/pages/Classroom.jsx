import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { 
  Play, 
  CheckCircle, 
  Circle, 
  HelpCircle, 
  Send, 
  Tv, 
  BookOpen, 
  Clock,
  Sparkles,
  Users,
  Video
} from 'lucide-react';
import './Classroom.css';

export default function Classroom() {
  const { courses, submitCourseComplaint, currentUser, mentorships } = useApp();
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const courseId = params.get('courseId');
  
  // State variables for course quality complaints
  const [showReportModal, setShowReportModal] = useState(false);
  const [complaintText, setComplaintText] = useState('');
  const [complaintSuccess, setComplaintSuccess] = useState('');
  
  // Choose course based on parameter or fallback to first preposted course
  const activeCourse = courses.find(c => String(c._id || c.id) === courseId) || courses.find(c => c.type === 'preposted') || courses[0];
  const liveCourses = courses.filter(c => c.type === 'live');
  
  const [activeModuleIdx, setActiveModuleIdx] = useState(2); // React State Management is 3rd index
  const [doubtText, setDoubtText] = useState('');
  
  // Doubt receiver states: 'tutor' or 'mentor'
  const activeMship = mentorships?.find(m => m.studentId === currentUser?._id && m.status === 'Active') || null;
  const [doubtReceiver, setDoubtReceiver] = useState('tutor');

  // Real database doubt chat states
  const [doubtMessages, setDoubtMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);

  const chatBottomRef = React.useRef(null);

  React.useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [doubtMessages]);

  const API_URL = 'http://localhost:5000/api';

  const targetTutorName = doubtReceiver === 'mentor' && activeMship 
    ? activeMship.mentor.name 
    : (activeCourse?.instructor || 'David Miller');

  const fetchDoubtThread = async () => {
    if (!currentUser || !activeCourse) return;
    try {
      const res = await fetch(`${API_URL}/student/${currentUser._id}/course/${activeCourse._id || activeCourse.id}/doubts?tutorName=${encodeURIComponent(targetTutorName)}`);
      const data = await res.json();
      if (data.success && data.data && data.data.length > 0) {
        setDoubtMessages(data.data[0].chat || []);
      } else {
        setDoubtMessages([]);
      }
    } catch (err) {
      console.error('Error fetching doubts:', err);
    }
  };

  React.useEffect(() => {
    fetchDoubtThread();
    const interval = setInterval(fetchDoubtThread, 5000);
    return () => clearInterval(interval);
  }, [currentUser, activeCourse, targetTutorName]);

  const handleSendDoubt = async (e) => {
    e.preventDefault();
    if (!doubtText.trim() || !currentUser || !activeCourse) return;

    const textToSend = doubtText;
    setDoubtText('');

    // Optimistic update
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setDoubtMessages(prev => [...prev, { sender: 'user', text: textToSend, time: nowStr }]);

    try {
      const res = await fetch(`${API_URL}/student/doubts/create-or-message`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: currentUser._id,
          studentName: currentUser.name,
          courseId: activeCourse._id || activeCourse.id,
          courseTitle: activeCourse.title,
          tutorName: targetTutorName,
          text: textToSend
        })
      });
      const data = await res.json();
      if (data.success) {
        fetchDoubtThread();
      }
    } catch (err) {
      console.error('Error sending doubt:', err);
    }
  };

  // Live Webinar room simulation
  const [webinarStatus, setWebinarStatus] = useState('');

  const handleModuleClick = (idx) => {
    setActiveModuleIdx(idx);
  };

  const joinLiveWebinar = (courseTitle) => {
    setWebinarStatus(`Connecting to Live Stream for "${courseTitle}"...`);
    setTimeout(() => {
      setWebinarStatus(`Connected! Welcome to the live session. Ask your questions in the Chat.`);
    }, 1500);
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    if (!complaintText.trim()) return;

    const res = await submitCourseComplaint(activeCourse._id || activeCourse.id, activeCourse.title, complaintText);
    if (res.success) {
      setComplaintSuccess('✅ Complaint submitted to administrators. We will review this module.');
      setTimeout(() => {
        setShowReportModal(false);
        setComplaintText('');
        setComplaintSuccess('');
      }, 2500);
    }
  };

  return (
    <div className="classroom-container animate-fade-in">
      
      {/* Live Webinar Banner Alert */}
      {webinarStatus && (
        <div className="webinar-connection-banner glass">
          <div className="banner-alert-contents">
            <span className="live-pulse"></span>
            <p>{webinarStatus}</p>
          </div>
          <button className="close-alert-btn" onClick={() => setWebinarStatus('')}>×</button>
        </div>
      )}

      {/* Main Classroom Layout */}
      <div className="classroom-layout">
        
        {/* Left Column: Player, Lecture Details, Syllabus */}
        <div className="classroom-main">
          
          {/* Custom Video Player Mock */}
          <div className="player-wrapper glass">
            <div className="mock-video-screen">
              <div className="video-overlay flex-center">
                <Play className="play-button-icon animate-pulse-slow" size={60} />
              </div>
              <div className="video-watermark">SkillSwap Classroom</div>
              <div className="video-bottom-controls">
                <span className="play-pause-control">▶</span>
                <div className="video-timeline">
                  <div className="timeline-progress" style={{ width: '42%' }}></div>
                </div>
                <span className="video-time">18:42 / 45:10</span>
              </div>
            </div>
            
            <div className="player-info" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div className="lecture-header-title">
                  <h2>Module {activeModuleIdx + 1}: {activeCourse.modules[activeModuleIdx].title}</h2>
                  <span className="badge badge-primary">{activeCourse.modules[activeModuleIdx].duration}</span>
                </div>
                <p className="instructor-badge">Course: <strong>{activeCourse.title}</strong> by {activeCourse.instructor} ({activeCourse.role})</p>
              </div>
              <button 
                className="btn btn-outline btn-sm" 
                style={{ borderColor: 'rgba(239, 68, 68, 0.3)', color: '#f87171', display: 'flex', alignItems: 'center', gap: '0.4rem', borderRadius: '4px' }}
                onClick={() => setShowReportModal(true)}
              >
                ⚠️ Report Course Quality
              </button>
            </div>
          </div>

          {/* Syllabus Section */}
          <section className="syllabus-section glass">
            <div className="syllabus-header">
              <BookOpen size={20} className="text-indigo" />
              <h3>Course Syllabus</h3>
            </div>
            <div className="modules-list">
              {activeCourse.modules.map((mod, idx) => (
                <div 
                  key={idx} 
                  className={`module-item glass-hover ${idx === activeModuleIdx ? 'active-module' : ''}`}
                  onClick={() => handleModuleClick(idx)}
                >
                  <div className="module-title-side">
                    {mod.completed ? (
                      <CheckCircle size={18} className="text-accent" />
                    ) : (
                      <Circle size={18} className="text-muted" />
                    )}
                    <span>{mod.title}</span>
                  </div>
                  <span className="module-duration">{mod.duration}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Live Seminars Schedule */}
          <section className="live-schedule-section glass">
            <div className="live-header">
              <Video size={20} className="text-orange" />
              <h3>Upcoming Live Webinars</h3>
            </div>
            <div className="live-list">
              {liveCourses.map(live => (
                <div key={live._id || live.id} className="live-item glass">
                  <div className="live-info">
                    <h4>{live.title}</h4>
                    <p className="live-instructor">Taught by: <strong>{live.instructor}</strong></p>
                    <span className="live-time-stamp"><Clock size={12} /> {live.scheduledAt}</span>
                  </div>
                  <button className="btn btn-sm btn-accent" onClick={() => joinLiveWebinar(live.title)}>
                    Join Live Room
                  </button>
                </div>
              ))}
            </div>
          </section>

        </div>

        {/* Right Column: One-on-One Doubt Portal */}
        <aside className="doubt-solving-sidebar glass">
          <div className="doubt-header">
            <HelpCircle size={20} className="text-accent" />
            <div>
              <h3>1-on-1 Doubt Solver</h3>
              <span>Ask your course doubts here</span>
            </div>
          </div>

          {activeMship && (
            <div style={{ padding: '0.6rem 1rem', borderBottom: '1px solid var(--border-light)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem', background: 'rgba(0,0,0,0.1)' }}>
              <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: '600' }}>Route Doubt:</span>
              <select 
                value={doubtReceiver} 
                onChange={(e) => setDoubtReceiver(e.target.value)}
                style={{
                  background: 'var(--bg-secondary)',
                  color: 'var(--text-primary)',
                  border: '1px solid var(--border-light)',
                  borderRadius: '4px',
                  fontSize: '0.72rem',
                  padding: '0.2rem 0.5rem',
                  outline: 'none',
                  cursor: 'pointer'
                }}
              >
                <option value="tutor">Tutor: {activeCourse.instructor}</option>
                <option value="mentor">Mentor: {activeMship.mentor.name}</option>
              </select>
            </div>
          )}

          <div className="doubt-chat scroll-y">
            {doubtMessages.map((msg, idx) => (
              <div key={idx} className={`chat-bubble-wrapper ${msg.sender === 'user' ? 'bubble-user' : 'bubble-tutor'}`}>
                <div className="chat-bubble">
                  <p>{msg.text}</p>
                  <span className="chat-time">{msg.time}</span>
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="chat-bubble-wrapper bubble-tutor">
                <div className="chat-bubble typing-bubble">
                  <span className="dot"></span>
                  <span className="dot"></span>
                  <span className="dot"></span>
                </div>
              </div>
            )}
            <div ref={chatBottomRef} />
          </div>

          <form onSubmit={handleSendDoubt} className="doubt-input-bar">
            <input 
              type="text" 
              placeholder="Type your coding doubt here..." 
              value={doubtText}
              onChange={(e) => setDoubtText(e.target.value)}
              className="form-input"
            />
            <button type="submit" className="btn btn-accent doubt-send-btn">
              <Send size={16} />
            </button>
          </form>
        </aside>

      </div>

      {/* Report Course Quality Modal */}
      {showReportModal && (
        <div className="booking-modal-overlay" onClick={() => setShowReportModal(false)} style={{ zIndex: 1000 }}>
          <div className="booking-modal glass" onClick={e => e.stopPropagation()} style={{ maxWidth: '480px' }}>
            <button className="modal-close" onClick={() => setShowReportModal(false)} style={{ border: 'none', background: 'transparent', cursor: 'pointer', color: 'var(--text-muted)', fontSize: '1.25rem', float: 'right' }}>×</button>
            <h2 className="gradient-text" style={{ fontSize: '1.35rem', fontWeight: '800', marginBottom: '0.5rem' }}>Report Course Quality</h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.82rem', marginBottom: '1.25rem' }}>
              Submit a quality complaint to Matrik administrators regarding <strong>{activeCourse.title}</strong>.
            </p>

            {complaintSuccess ? (
              <div className="app-success-banner" style={{ padding: '1rem', justifyContent: 'center' }}>
                {complaintSuccess}
              </div>
            ) : (
              <form onSubmit={handleReportSubmit}>
                <div className="form-group">
                  <label className="form-label" style={{ marginBottom: '0.5rem', display: 'block' }}>Describe Quality Issue (Video, Audio, Content inaccuracy...)</label>
                  <textarea 
                    className="form-input" 
                    rows={4} 
                    placeholder="Provide details about the course quality concern..." 
                    value={complaintText} 
                    onChange={e => setComplaintText(e.target.value)} 
                    required 
                  />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1rem', background: '#ef4444', borderColor: '#ef4444', color: '#ffffff' }}>
                  Submit Complaint
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
