import React from 'react';
import { BookOpen, Users, Star, Clock, Video } from 'lucide-react';

export default function CourseList({ courses, loading }) {
  if (loading) {
    return (
      <div className="tutor-courses-list" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {Array.from({ length: 2 }).map((_, idx) => (
          <div 
            key={idx} 
            className="tutor-course-card tutor-loading-shimmer" 
            style={{ height: '180px', border: '1px solid var(--border)', borderRadius: '12px' }}
          />
        ))}
      </div>
    );
  }

  if (!courses || courses.length === 0) {
    return (
      <div className="empty-state-view glass">
        <BookOpen size={48} style={{ color: 'var(--text-muted)', marginBottom: '1rem' }} />
        <h3>No courses found</h3>
        <p>You aren't registered as an instructor for any active courses.</p>
      </div>
    );
  }

  return (
    <div className="tutor-courses-list">
      {courses.map((course) => (
        <div key={course._id} className="tutor-course-card glass">
          <div className="tutor-course-image-wrapper">
            <img 
              src={course.image || 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&q=80&w=400'} 
              alt={course.title} 
              className="tutor-course-image"
            />
            <span className={`course-type-badge ${course.type}`}>
              {course.type === 'live' ? <Video size={12} /> : null}
              {course.type === 'live' ? 'Live Webinar' : 'Pre-recorded'}
            </span>
          </div>

          <div className="tutor-course-details">
            <div className="tutor-course-header">
              <h3 className="tutor-course-title">{course.title}</h3>
              <div className="tutor-course-meta-tags">
                <span className="badge badge-outline">
                  <Clock size={12} /> {course.duration || '18 hours'}
                </span>
                {course.scheduledAt && (
                  <span className="badge badge-accent">
                    {course.scheduledAt}
                  </span>
                )}
              </div>
            </div>

            <p className="tutor-course-description">{course.description}</p>

            <div className="tutor-course-stats">
              <div className="tutor-course-stat">
                <Users size={16} className="text-teal" />
                <span><strong>{course.studentsCount || 0}</strong> Students Enrolled</span>
              </div>
              <div className="tutor-course-stat">
                <Star size={16} className="text-orange" />
                <span><strong>{course.rating || 4.8}</strong> Rating</span>
              </div>
              <div className="tutor-course-stat">
                <BookOpen size={16} className="text-indigo" />
                <span><strong>{course.modules?.length || 0}</strong> Modules</span>
              </div>
            </div>

            {course.modules && course.modules.length > 0 && (
              <div className="course-modules-preview">
                <h4 className="preview-heading">Syllabus Outline</h4>
                <div className="modules-chips-container">
                  {course.modules.map((mod, index) => (
                    <span key={index} className="module-chip glass">
                      {mod.title} ({mod.duration})
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
