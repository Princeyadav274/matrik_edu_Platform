import React from 'react';
import { Users, DollarSign, ClipboardCheck, Star } from 'lucide-react';

export default function MentorStats({ stats, loading }) {
  const cards = [
    {
      id: 'active-students',
      label: 'Active Students',
      value: stats?.activeStudents ?? 0,
      icon: Users,
      glowColor: 'var(--secondary-glow)'
    },
    {
      id: 'total-earnings',
      label: 'Total Earnings',
      value: stats?.totalEarnings !== undefined ? `$${stats.totalEarnings}` : '$0',
      icon: DollarSign,
      glowColor: 'var(--primary-glow)'
    },
    {
      id: 'pending-reviews',
      label: 'Pending Reviews',
      value: stats?.pendingReviews ?? 0,
      icon: ClipboardCheck,
      glowColor: 'var(--primary-glow)'
    },
    {
      id: 'avg-rating',
      label: 'Avg Student Rating',
      value: stats?.avgRating ?? '4.8',
      icon: Star,
      glowColor: 'var(--secondary-glow)'
    }
  ];

  if (loading) {
    return (
      <div className="mentor-stats-grid">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div 
            key={idx} 
            className="mentor-stat-card mentor-loading-shimmer" 
            style={{ height: '94px', border: '1px solid var(--border)' }}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="mentor-stats-grid">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div key={card.id} className="mentor-stat-card glass">
            <div className="mentor-stat-icon-wrapper">
              <Icon size={22} />
            </div>
            <div className="mentor-stat-info">
              <span className="mentor-stat-number">{card.value}</span>
              <span className="mentor-stat-label">{card.label}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
