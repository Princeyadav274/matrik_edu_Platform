import React, { useState } from 'react';
import { Search, MessageSquare, Columns, Sparkles } from 'lucide-react';

export default function StudentRoster({ students, loading, onAction, error, onRetry }) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredStudents = students.filter(student => 
    student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    student.projectName.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getTrialBadgeClass = (status) => {
    switch (status?.toLowerCase()) {
      case 'active':
        return 'badge-accent';
      case 'expired':
        return 'badge-orange';
      default:
        return 'badge-primary';
    }
  };

  if (loading) {
    return (
      <div className="roster-card glass mentor-loading-shimmer" style={{ height: '350px' }} />
    );
  }

  if (error) {
    return (
      <div className="mentor-error-card">
        <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Failed to load students</h3>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>{error}</p>
        <button className="btn btn-outline" onClick={onRetry}>Retry Loading</button>
      </div>
    );
  }

  return (
    <div className="roster-card glass">
      <div className="roster-header-row">
        <h3 className="gradient-text" style={{ fontSize: '1.25rem' }}>Assigned Students</h3>
        <div className="roster-search">
          <Search size={16} className="search-icon" />
          <input 
            type="text" 
            placeholder="Search by student or project..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="roster-table-wrapper">
        {filteredStudents.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
            No students found matching your criteria.
          </div>
        ) : (
          <table className="roster-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Project Name</th>
                <th>Progress</th>
                <th>Trial Status</th>
                <th>Last Active</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredStudents.map((student) => (
                <tr key={student.id}>
                  <td>
                    <div className="student-meta">
                      <img src={student.avatar} alt={student.name} className="student-roster-avatar" />
                      <div>
                        <h4 style={{ fontWeight: '600', color: 'var(--text-primary)' }}>{student.name}</h4>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>ID: {student.id}</span>
                      </div>
                    </div>
                  </td>
                  <td>
                    <div style={{ maxWidth: '220px' }}>
                      <h4 style={{ fontWeight: '500', color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {student.projectName}
                      </h4>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {student.projectDescription}
                      </span>
                    </div>
                  </td>
                  <td>
                    <div className="progress-container">
                      <div className="progress-bar-mentor">
                        <div 
                          className="progress-fill-mentor" 
                          style={{ width: `${student.progress}%` }}
                        />
                      </div>
                      <span style={{ fontWeight: '600', fontSize: '0.8rem', minWidth: '30px' }}>{student.progress}%</span>
                    </div>
                  </td>
                  <td>
                    <span className={`badge ${getTrialBadgeClass(student.trialStatus)}`}>
                      {student.trialStatus}
                    </span>
                  </td>
                  <td>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{student.lastActive}</span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                      <button 
                        className="btn btn-outline btn-sm"
                        onClick={() => onAction('kanban', student)}
                        title="View Kanban Board"
                      >
                        <Columns size={12} /> Kanban
                      </button>
                      <button 
                        className="btn btn-outline btn-sm"
                        onClick={() => onAction('messages', student)}
                        title="Open Chat"
                      >
                        <MessageSquare size={12} /> Chat
                      </button>
                      <button 
                        className="btn btn-primary btn-sm"
                        onClick={() => onAction('feedback', student)}
                        title="Start Review Critique"
                      >
                        <Sparkles size={12} /> Critique
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
