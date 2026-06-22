import React, { useState, useEffect, useRef } from 'react';
import { Send, ArrowLeft, MessageSquare, CheckCircle, HelpCircle } from 'lucide-react';

export default function DoubtSolver({ tutorId, API_URL, portalRole = 'tutor' }) {
  const [doubts, setDoubts] = useState([]);
  const [activeDoubtId, setActiveDoubtId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);
  const [showThreadListMobile, setShowThreadListMobile] = useState(true);
  
  const chatBottomRef = useRef(null);

  const fetchDoubts = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/${portalRole}/${tutorId}/doubts`);
      const result = await res.json();
      if (result.success) {
        setDoubts(result.data || []);
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError('Could not connect to server to fetch doubts.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDoubts();
    const interval = setInterval(fetchDoubts, 5000);
    return () => clearInterval(interval);
  }, [tutorId, API_URL, portalRole]);

  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeDoubtId, doubts]);

  const activeDoubt = doubts.find(d => d._id === activeDoubtId);

  const handleSendReply = async (e) => {
    e.preventDefault();
    if (!replyText.trim() || !activeDoubtId) return;

    setSendingMsg(true);
    const textToSend = replyText;
    setReplyText('');

    // Optimistic UI update
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setDoubts(prev => prev.map(d => {
      if (d._id === activeDoubtId) {
        return {
          ...d,
          chat: [...(d.chat || []), { sender: 'tutor', text: textToSend, time: nowStr }]
        };
      }
      return d;
    }));

    try {
      const res = await fetch(`${API_URL}/${portalRole}/${tutorId}/doubts/reply`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ doubtId: activeDoubtId, text: textToSend })
      });
      const result = await res.json();
      if (result.success) {
        // Refresh doubt chat
        setDoubts(prev => prev.map(d => 
          d._id === activeDoubtId ? { ...d, chat: result.data } : d
        ));
      }
    } catch (err) {
      console.error('Reply failed:', err);
    } finally {
      setSendingMsg(false);
    }
  };

  if (loading && doubts.length === 0) {
    return (
      <div className="chat-container-mentor glass tutor-loading-shimmer" style={{ height: '500px' }} />
    );
  }

  if (error) {
    return (
      <div className="mentor-error-card">
        <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Failed to load doubt threads</h3>
        <p style={{ color: 'var(--text-secondary)' }}>{error}</p>
      </div>
    );
  }

  return (
    <div className="chat-container-mentor glass animate-fade-in">
      {/* Doubt Threads Sidebar */}
      <div className={`chat-threads-sidebar ${showThreadListMobile ? 'show-sidebar-mobile' : ''}`}>
        <div className="chat-header" style={{ padding: '1.25rem 1rem' }}>
          <h3 style={{ fontSize: '1.5rem', fontWeight: '700' }} className="gradient-text">Student Doubts</h3>
        </div>
        <div className="chat-threads-list">
          {doubts.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.82rem' }}>
              No doubts assigned to you. All clear!
            </div>
          ) : (
            doubts.map((doubt) => {
              const lastMsg = doubt.chat && doubt.chat.length > 0 ? doubt.chat[doubt.chat.length - 1] : null;
              return (
                <div 
                  key={doubt._id}
                  className={`chat-thread-item ${activeDoubtId === doubt._id ? 'active' : ''}`}
                  onClick={() => {
                    setActiveDoubtId(doubt._id);
                    setShowThreadListMobile(false);
                  }}
                >
                  <div className="doubt-avatar-placeholder">
                    <MessageSquare size={18} className="text-orange" />
                  </div>
                  <div className="chat-thread-info">
                    <div className="chat-thread-name-row">
                      <span className="chat-thread-name">{doubt.studentName}</span>
                      <span className="chat-thread-time">{lastMsg?.time || ''}</span>
                    </div>
                    <span className="doubt-course-subtitle">{doubt.courseTitle}</span>
                    <p className="chat-thread-preview">{lastMsg?.text || 'No message yet'}</p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Active Doubt Workspace */}
      <div className={`chat-window-mentor ${showThreadListMobile ? 'hide-window-mobile' : ''}`}>
        {activeDoubt ? (
          <>
            {/* Header */}
            <div className="chat-header" style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '1rem' }}>
              <button 
                className="btn-icon-only" 
                style={{ border: 'none', display: 'none' }} /* shown on mobile */
                onClick={() => setShowThreadListMobile(true)}
              >
                <ArrowLeft size={16} />
              </button>
              <div className="active-doubt-status-icon">
                <HelpCircle size={20} className="text-orange" />
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ fontSize: '0.92rem', fontWeight: '700', color: 'var(--text-primary)' }}>
                  {activeDoubt.studentName}
                </h4>
                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  Course: {activeDoubt.courseTitle}
                </span>
              </div>
              <span className={`badge ${activeDoubt.status === 'Resolved' ? 'badge-accent' : 'badge-outline'}`}>
                {activeDoubt.status}
              </span>
            </div>

            {/* Bubble history */}
            <div className="chat-messages" style={{ background: 'rgba(0, 0, 0, 0.05)', flex: 1, padding: '1.5rem', overflowY: 'auto' }}>
              {activeDoubt.chat && activeDoubt.chat.map((msg, idx) => (
                <div 
                  key={idx} 
                  className={`chat-bubble-wrapper ${msg.sender === 'tutor' ? 'bubble-user' : 'bubble-mentor'}`}
                >
                  <div 
                    className="chat-bubble"
                    style={{
                      background: msg.sender === 'tutor' ? 'var(--primary)' : 'var(--bg-surface)',
                      color: msg.sender === 'tutor' ? '#fff' : 'var(--text-primary)',
                      border: msg.sender === 'tutor' ? 'none' : '1px solid var(--border-light)'
                    }}
                  >
                    <p>{msg.text}</p>
                    <span 
                      className="chat-time"
                      style={{ color: msg.sender === 'tutor' ? 'rgba(255, 255, 255, 0.7)' : 'var(--text-muted)' }}
                    >
                      {msg.time}
                    </span>
                  </div>
                </div>
              ))}
              <div ref={chatBottomRef} />
            </div>

            {/* Input Bar */}
            <form className="chat-input-bar" onSubmit={handleSendReply}>
              <input 
                type="text" 
                placeholder="Type your response to student doubt..."
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                disabled={sendingMsg}
              />
              <button type="submit" className="btn btn-primary chat-send-btn" disabled={!replyText.trim() || sendingMsg}>
                <Send size={14} /> Send
              </button>
            </form>
          </>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
            Select a student doubt ticket to reply.
          </div>
        )}
      </div>
    </div>
  );
}
