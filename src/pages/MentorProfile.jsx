import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import {
  ArrowLeft, Star, Users, BookOpen, Video, Clock,
  GraduationCap, Briefcase, Globe, Award, MapPin,
  Calendar, MessageSquare, User, CheckCircle, Send,
  X, Code
} from 'lucide-react';
import './MentorProfile.css';

export default function MentorProfile() {
  const { mentorId } = useParams();
  const { currentUser } = useApp();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeSection, setActiveSection] = useState('courses');
  
  // Tuition booking modal
  const [showBooking, setShowBooking] = useState(false);
  const [bookingForm, setBookingForm] = useState({
    topic: '', preferredDate: '', preferredTime: '', duration: '60'
  });
  const [bookingStatus, setBookingStatus] = useState(null);

  const API_URL = 'http://localhost:5000/api';

  useEffect(() => {
    fetchProfile();
  }, [mentorId]);

  const fetchProfile = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/mentor/${mentorId}/public-profile`);
      const data = await res.json();
      if (data.success) {
        setProfile(data.profile);
      } else {
        setError(data.error || 'Mentor not found');
      }
    } catch (err) {
      setError('Could not connect to server');
    } finally {
      setLoading(false);
    }
  };

  const handleBookTuition = async (e) => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_URL}/mentor/${mentorId}/book-tuition`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId: currentUser?._id, ...bookingForm })
      });
      const data = await res.json();
      if (data.success) {
        setBookingStatus('success');
        setTimeout(() => { setShowBooking(false); setBookingStatus(null); }, 2000);
      }
    } catch (err) {
      setBookingStatus('error');
    }
  };

  if (loading) {
    return (
      <div className="mentor-profile-page">
        <div className="profile-loading">
          <div className="loading-pulse"></div>
          <p>Loading mentor profile...</p>
        </div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className="mentor-profile-page">
        <div className="profile-error glass">
          <h2>Profile Not Found</h2>
          <p>{error}</p>
          <Link to="/" className="btn btn-primary">← Back to Home</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mentor-profile-page">
      {/* Back button */}
      <Link to="/explore" className="profile-back-btn">
        <ArrowLeft size={16} /> Back to Explore
      </Link>

      {/* Hero Section */}
      <div className="profile-hero glass">
        <div className="profile-hero-left">
          <img
            src={profile.avatar || 'https://images.unsplash.com/photo-1579038773867-044c48829161?auto=format&fit=crop&q=80&w=200'}
            alt={profile.name}
            className="profile-hero-avatar"
          />
          <div className="profile-hero-info">
            <h1 className="gradient-text" style={{ fontSize: '1.75rem', fontWeight: '800' }}>{profile.name}</h1>
            <p className="profile-hero-title">{profile.title || 'Mentor'} {profile.company ? `at ${profile.company}` : ''}</p>
            <div className="profile-hero-meta">
              <span className="badge badge-primary"><Star size={12} /> {profile.rating || 4.8}</span>
              {profile.experienceYears > 0 && (
                <span className="badge badge-outline"><Briefcase size={12} /> {profile.experienceYears}+ years exp</span>
              )}
              <span className="badge badge-accent"><CheckCircle size={12} /> Verified Mentor</span>
            </div>
            {profile.skills && profile.skills.length > 0 && (
              <div className="profile-skills-row">
                {(Array.isArray(profile.skills) ? profile.skills : [profile.skills]).map((skill, i) => (
                  <span key={i} className="skill-chip glass">{skill}</span>
                ))}
              </div>
            )}
          </div>
        </div>
        <div className="profile-hero-actions">
          <button className="btn btn-primary" onClick={() => setShowBooking(true)} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <User size={16} /> Book Personal Tuition
          </button>
          <button className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <MessageSquare size={16} /> Message
          </button>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="profile-section-tabs">
        {['courses', 'qualifications', 'services'].map(tab => (
          <button
            key={tab}
            className={`profile-tab ${activeSection === tab ? 'active' : ''}`}
            onClick={() => setActiveSection(tab)}
          >
            {tab === 'courses' && <BookOpen size={15} />}
            {tab === 'qualifications' && <GraduationCap size={15} />}
            {tab === 'services' && <Award size={15} />}
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </div>

      {/* Courses Section */}
      {activeSection === 'courses' && (
        <div className="profile-section animate-fade-in">
          <h2 style={{ color: 'var(--text-primary)', fontSize: '1.25rem', fontWeight: '700', marginBottom: '1.25rem' }}>
            📚 Courses by {profile.name}
          </h2>
          {(!profile.courses || profile.courses.length === 0) ? (
            <div className="empty-profile-section glass">
              <BookOpen size={40} style={{ color: 'var(--text-muted)' }} />
              <p>No courses available yet.</p>
            </div>
          ) : (
            <div className="profile-courses-grid">
              {profile.courses.map(course => (
                <div key={course._id} className="profile-course-card glass">
                  <div className="profile-course-img-wrap">
                    <img src={course.image || 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=400'} alt={course.title} />
                    <span className={`course-type-badge ${course.type}`}>
                      {course.type === 'live' ? <><Video size={10} /> Live</> : 'Recorded'}
                    </span>
                  </div>
                  <div className="profile-course-info">
                    <h3>{course.title}</h3>
                    <p>{course.description}</p>
                    <div className="profile-course-meta">
                      <span><Clock size={12} /> {course.duration || 'Self-paced'}</span>
                      <span><Users size={12} /> {course.studentsCount || 0} students</span>
                      <span className="course-price">{course.price || 'Free'}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Qualifications Section */}
      {activeSection === 'qualifications' && (
        <div className="profile-section animate-fade-in">
          <h2 style={{ color: 'var(--text-primary)', fontSize: '1.25rem', fontWeight: '700', marginBottom: '1.25rem' }}>
            🎓 Qualifications & Experience
          </h2>
          {profile.qualifications && profile.qualifications.length > 0 ? (
            <div className="qualifications-timeline">
              {profile.qualifications.map((q, i) => (
                <div key={i} className="qual-timeline-item glass">
                  <div className="qual-timeline-dot">
                    <GraduationCap size={16} />
                  </div>
                  <div className="qual-timeline-content">
                    <h4>{q.level}</h4>
                    <p className="qual-institution">{q.institution}</p>
                    <div className="qual-details">
                      {q.year && <span className="badge badge-outline"><Calendar size={10} /> {q.year}</span>}
                      {q.score && <span className="badge badge-primary"><Star size={10} /> {q.score}</span>}
                      {q.proofName && <span className="badge badge-accent">📎 {q.proofName}</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-profile-section glass">
              <GraduationCap size={40} style={{ color: 'var(--text-muted)' }} />
              <p>Qualification details not provided.</p>
            </div>
          )}
          {profile.experienceYears > 0 && (
            <div className="experience-card glass" style={{ marginTop: '1.5rem' }}>
              <Briefcase size={24} style={{ color: 'var(--primary)' }} />
              <div>
                <h4 style={{ color: 'var(--text-primary)' }}>{profile.experienceYears}+ Years of Professional Experience</h4>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{profile.experience || 'Industry professional with extensive teaching experience.'}</p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Services Section */}
      {activeSection === 'services' && (
        <div className="profile-section animate-fade-in">
          <h2 style={{ color: 'var(--text-primary)', fontSize: '1.25rem', fontWeight: '700', marginBottom: '1.25rem' }}>
            🛎️ Services Offered
          </h2>
          <div className="services-grid">
            <div className="service-card glass" onClick={() => setActiveSection('courses')}>
              <div className="service-icon-wrap"><BookOpen size={28} /></div>
              <h3>Course Enrollment</h3>
              <p>Access pre-recorded and live courses taught by this mentor.</p>
              <span className="service-cta">View Courses →</span>
            </div>
            <div className="service-card glass highlight" onClick={() => setShowBooking(true)}>
              <div className="service-icon-wrap personal"><User size={28} /></div>
              <h3>Personal Tuition</h3>
              <p>Book 1-on-1 personalized tutoring sessions for focused learning.</p>
              <span className="service-cta">Book Now →</span>
              <span className="service-badge">⭐ Popular</span>
            </div>
            <div className="service-card glass">
              <div className="service-icon-wrap"><MessageSquare size={28} /></div>
              <h3>Doubt Solving</h3>
              <p>Get your doubts resolved directly by the mentor.</p>
              <span className="service-cta">Ask a Doubt →</span>
            </div>
            <div className="service-card glass">
              <div className="service-icon-wrap"><Video size={28} /></div>
              <h3>Live Webinars</h3>
              <p>Join exclusive live sessions and interactive workshops.</p>
              <span className="service-cta">View Schedule →</span>
            </div>
          </div>
        </div>
      )}

      {/* Booking Modal */}
      {showBooking && (
        <div className="booking-modal-overlay" onClick={() => setShowBooking(false)}>
          <div className="booking-modal glass" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowBooking(false)}><X size={18} /></button>
            <h2 className="gradient-text" style={{ fontSize: '1.35rem', fontWeight: '800', marginBottom: '0.5rem' }}>
              Book Personal Tuition
            </h2>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', marginBottom: '1.5rem' }}>
              Schedule a 1-on-1 session with {profile.name}
            </p>

            {bookingStatus === 'success' ? (
              <div className="app-success-banner" style={{ justifyContent: 'center', padding: '1.5rem' }}>
                <CheckCircle size={20} /> Session request sent! The mentor will confirm soon.
              </div>
            ) : (
              <form onSubmit={handleBookTuition}>
                <div className="booking-form-grid">
                  <div className="form-group">
                    <label className="form-label"><MessageSquare size={13} /> Topic</label>
                    <input
                      type="text" className="form-input"
                      placeholder="What do you want to learn?"
                      value={bookingForm.topic}
                      onChange={e => setBookingForm(p => ({...p, topic: e.target.value}))}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label"><Clock size={13} /> Duration</label>
                    <select className="form-input" value={bookingForm.duration} onChange={e => setBookingForm(p => ({...p, duration: e.target.value}))}>
                      <option value="30">30 minutes</option>
                      <option value="60">1 hour</option>
                      <option value="90">1.5 hours</option>
                      <option value="120">2 hours</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label"><Calendar size={13} /> Preferred Date</label>
                    <input type="date" className="form-input" value={bookingForm.preferredDate} onChange={e => setBookingForm(p => ({...p, preferredDate: e.target.value}))} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label"><Clock size={13} /> Preferred Time</label>
                    <input type="time" className="form-input" value={bookingForm.preferredTime} onChange={e => setBookingForm(p => ({...p, preferredTime: e.target.value}))} required />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '1.25rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                  <Send size={16} /> Send Booking Request
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
