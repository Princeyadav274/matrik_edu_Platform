import React, { useState } from 'react';
import { Calendar, Video, DollarSign, CheckCircle2 } from 'lucide-react';

export default function WebinarScheduler({ tutorId, API_URL, onWebinarCreated }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [price, setPrice] = useState('$29');
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !description.trim() || !date || !time) {
      setError('Please fill in all fields.');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess(false);

    // Format schedule time string nicely
    const dateObj = new Date(date);
    const dateStr = dateObj.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
    // Format time: e.g. "6:30 PM (IST)"
    const scheduledAt = `${dateStr} at ${time}`;

    try {
      const res = await fetch(`${API_URL}/tutor/${tutorId}/webinar`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          description,
          scheduledAt,
          price
        })
      });
      const result = await res.json();
      if (result.success) {
        setSuccess(true);
        setTitle('');
        setDescription('');
        setDate('');
        setTime('');
        setPrice('$29');
        if (onWebinarCreated) {
          onWebinarCreated();
        }
      } else {
        setError(result.error || 'Failed to schedule webinar.');
      }
    } catch (err) {
      setError('Network error. Make sure backend server is online.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="webinar-scheduler-container glass animate-fade-in" style={{ padding: '2rem', maxWidth: '650px', margin: '0 auto' }}>
      <div className="scheduler-header" style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <Video className="text-orange" size={24} />
        <div>
          <h3 style={{ fontSize: '1.25rem', fontWeight: '800', color: 'var(--text-primary)' }}>Schedule Upcoming Live Webinar</h3>
          <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>Host interactive code labs and webinars for Matrik students.</p>
        </div>
      </div>

      {success && (
        <div className="success-banner-alert glass" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem', borderRadius: '8px', border: '1px solid var(--accent)', background: 'rgba(13,148,136,0.1)', marginBottom: '1.5rem' }}>
          <CheckCircle2 className="text-accent" size={20} />
          <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)', margin: 0 }}>
            <strong>Webinar scheduled successfully!</strong> Students can now view and register for this live session from their classrooms.
          </p>
        </div>
      )}

      {error && (
        <div className="error-banner-alert glass" style={{ padding: '1rem', borderRadius: '8px', border: '1px solid var(--primary)', background: 'rgba(249,115,22,0.1)', marginBottom: '1.5rem', fontSize: '0.85rem', color: 'var(--text-primary)' }}>
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="scheduler-form" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div className="form-group">
          <label className="form-label">Webinar Topic / Title</label>
          <input 
            type="text" 
            className="form-input" 
            placeholder="e.g. Masterclass: Advanced React Performance & Render Profiling"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={loading}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Detailed Agenda / Description</label>
          <textarea 
            className="form-input text-area-input" 
            rows="4"
            placeholder="Outline what students will learn, setup prerequisites, and live coding exercises..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={loading}
            required
            style={{ fontFamily: 'inherit', resize: 'vertical' }}
          />
        </div>

        <div className="grid-2-cols" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Schedule Date</label>
            <div className="input-icon-wrapper" style={{ position: 'relative' }}>
              <input 
                type="date" 
                className="form-input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                disabled={loading}
                required
                style={{ width: '100%' }}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Start Time</label>
            <input 
              type="text" 
              className="form-input" 
              placeholder="e.g. 6:30 PM (IST) or 10:00 AM (EST)"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              disabled={loading}
              required
            />
          </div>
        </div>

        <div className="form-group" style={{ maxWidth: '200px' }}>
          <label className="form-label">Access Ticket Price</label>
          <div className="input-icon-wrapper" style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }}>$</span>
            <input 
              type="text" 
              className="form-input" 
              placeholder="29"
              value={price.replace('$', '')}
              onChange={(e) => setPrice(`$${e.target.value}`)}
              disabled={loading}
              required
              style={{ paddingLeft: '24px' }}
            />
          </div>
        </div>

        <button 
          type="submit" 
          className="btn btn-primary w-full" 
          disabled={loading}
          style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
        >
          {loading ? 'Scheduling Webinar...' : 'Publish Live Webinar'}
        </button>
      </form>
    </div>
  );
}
