import React from 'react';
import { BookOpen, Users, HelpCircle, Star, DollarSign } from 'lucide-react';

export default function TutorStats({ stats, loading }) {
  const cards = [
    {
      id: 'courses-led',
      label: 'Courses Led',
      value: stats?.coursesCount ?? 0,
      icon: BookOpen,
    },
    {
      id: 'total-students',
      label: 'Enrolled Students',
      value: stats?.totalStudents ?? 0,
      icon: Users,
    },
    {
      id: 'pending-doubts',
      label: 'Pending Doubts',
      value: stats?.pendingDoubts ?? 0,
      icon: HelpCircle,
    },
    {
      id: 'total-earnings',
      label: 'Course Earnings',
      value: stats?.totalEarnings !== undefined ? `$${stats.totalEarnings}` : '$0',
      icon: DollarSign,
    }
  ];

  if (loading) {
    return (
      <div className="tutor-stats-grid">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div 
            key={idx} 
            className="tutor-stat-card tutor-loading-shimmer" 
            style={{ height: '94px', border: '1px solid var(--border)', borderRadius: '12px' }}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="tutor-stats-grid">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div key={card.id} className="tutor-stat-card glass">
            <div className="tutor-stat-icon-wrapper">
              <Icon size={22} />
            </div>
            <div className="tutor-stat-info">
              <span className="tutor-stat-number">{card.value}</span>
              <span className="tutor-stat-label">{card.label}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
