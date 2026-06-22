import React, { useState, useEffect } from 'react';
import { ClipboardCheck, Sparkles, Star, ExternalLink, X } from 'lucide-react';

export default function ReviewRequests({ mentorId, API_URL, onReviewComplete }) {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  
  // Modal states
  const [activeReview, setActiveReview] = useState(null);
  const [feedbackText, setFeedbackText] = useState('');
  const [rating, setRating] = useState(5);
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      // Fetch all reviews in local JSON/MongoDB. We filter them by mentor's name or query endpoint
      const res = await fetch(`${API_URL}/mentor/${mentorId}`);
      const result = await res.json();
      if (result.success && result.data) {
        // Query the global reviews list and filter by mentor's name or id
        const reviewsRes = await fetch(`${API_URL}/reviews/user-1`); // fetch any review requests
        const reviewsData = await reviewsRes.json();
        const allReviews = reviewsData.reviews || [];
        
        // Filter reviews where requestedMentor matches this mentor's name
        const filtered = allReviews.filter(r => r.requestedMentor === result.data.name);
        setReviews(filtered);
      }
    } catch (err) {
      setError('Failed to fetch project review requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [mentorId, API_URL]);

  const handleSubmitCritique = async (e) => {
    e.preventDefault();
    if (!activeReview || !feedbackText.trim()) return;

    setSubmittingReview(true);
    try {
      const res = await fetch(`${API_URL}/mentor/${mentorId}/review/${activeReview._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rating, comments: feedbackText })
      });
      const result = await res.json();
      if (result.success) {
        // Optimistic UI updates
        setReviews(prev => prev.map(r => r._id === activeReview._id ? result.data : r));
        setActiveReview(null);
        setFeedbackText('');
        setRating(5);
        if (onReviewComplete) onReviewComplete();
      }
    } catch (err) {
      console.error('Failed to submit critique review:', err);
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading && reviews.length === 0) {
    return (
      <div className="reviews-card-mentor glass mentor-loading-shimmer" style={{ height: '300px' }} />
    );
  }

  return (
    <div className="reviews-card-mentor glass animate-fade-in">
      <div style={{ marginBottom: '1.5rem' }}>
        <h3 className="gradient-text" style={{ fontSize: '1.25rem' }}>Code Review Critique Requests</h3>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Provide feedback, ratings, and design corrections to help students progress.</p>
      </div>

      <div className="roster-table-wrapper">
        {reviews.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
            No project review requests queued.
          </div>
        ) : (
          <table className="roster-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Project Showcase</th>
                <th>Submission Date</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {reviews.map((row) => (
                <tr key={row._id}>
                  <td style={{ fontWeight: '600', color: 'var(--text-primary)' }}>Prince Yadav</td>
                  <td>
                    <div>
                      <h4 style={{ fontWeight: '500', color: 'var(--text-primary)' }}>{row.projectTitle}</h4>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', display: 'block', margin: '0.2rem 0' }}>
                        {row.reviewMessage}
                      </span>
                      <a 
                        href="https://github.com" 
                        target="_blank" 
                        rel="noreferrer" 
                        style={{ fontSize: '0.75rem', color: 'var(--secondary)', display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                      >
                        Source Code <ExternalLink size={10} />
                      </a>
                    </div>
                  </td>
                  <td style={{ color: 'var(--text-muted)' }}>{row.requestDate}</td>
                  <td>
                    <span className={`badge ${row.status === 'Reviewed' ? 'badge-accent' : 'badge-orange'}`}>
                      {row.status}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    {row.status === 'Reviewed' ? (
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                        <Star size={12} className="star-filled" style={{ fill: 'var(--accent-orange)', color: 'var(--accent-orange)' }} /> {row.feedback?.rating} / 5 Given
                      </div>
                    ) : (
                      <button 
                        className="btn btn-primary btn-sm"
                        onClick={() => setActiveReview(row)}
                      >
                        <Sparkles size={12} /> Start Review
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Review Modal Dialogue */}
      {activeReview && (
        <div className="modal-backdrop flex-center">
          <div className="modal-content glass" style={{ maxWidth: '560px' }}>
            <div className="modal-header">
              <h3 style={{ fontSize: '1.15rem' }} className="gradient-text">Write Critique Feedback</h3>
              <button className="close-btn" onClick={() => setActiveReview(null)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmitCritique}>
              <div className="modal-body">
                <div style={{ marginBottom: '1.25rem' }}>
                  <span className="meta-label">Project Title</span>
                  <h4 style={{ color: 'var(--text-primary)', fontSize: '1rem', fontWeight: '600' }}>{activeReview.projectTitle}</h4>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                    {activeReview.reviewMessage}
                  </p>
                </div>

                <div className="form-group">
                  <label className="form-label">Feedback Score Rating</label>
                  <div className="star-selector">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        className={`star-btn ${star <= rating ? 'active' : ''}`}
                        onClick={() => setRating(star)}
                      >
                        <Star 
                          size={24} 
                          fill={star <= rating ? 'var(--accent-orange)' : 'none'} 
                          color={star <= rating ? 'var(--accent-orange)' : 'var(--text-muted)'} 
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Critique Comments</label>
                  <textarea
                    className="form-textarea"
                    rows="6"
                    placeholder="Provide detailed feedback, recommendations, design corrections..."
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value)}
                    required
                    style={{ background: 'var(--bg-input)', border: '1px solid var(--border)', color: 'var(--text-primary)', borderRadius: 'var(--radius-sm)', padding: '0.75rem', width: '100%', resize: 'none' }}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button 
                  type="button" 
                  className="btn btn-outline" 
                  onClick={() => setActiveReview(null)}
                  disabled={submittingReview}
                >
                  Cancel
                </button>
                <button 
                  type="submit" 
                  className="btn btn-primary"
                  disabled={!feedbackText.trim() || submittingReview}
                >
                  {submittingReview ? 'Submitting...' : 'Submit Critique'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
