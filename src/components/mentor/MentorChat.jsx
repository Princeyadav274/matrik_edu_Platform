import React, { useState, useEffect, useRef } from 'react';
import { Send, ArrowLeft } from 'lucide-react';

export default function MentorChat({ mentorId, API_URL, initialSelectedStudent }) {
  const [threads, setThreads] = useState([]);
  const [activeThreadId, setActiveThreadId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [messageText, setMessageText] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);
  const [showThreadListMobile, setShowThreadListMobile] = useState(true);
  
  const chatBottomRef = useRef(null);

  const fetchThreads = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/mentor/${mentorId}/messages`);
      const result = await res.json();
      if (result.success) {
        setThreads(result.data || []);
        
        // Auto-select initial thread if student passed
        if (initialSelectedStudent) {
          const thread = result.data.find(t => t.student.id === initialSelectedStudent.id);
          if (thread) {
            setActiveThreadId(thread.mentorshipId);
            setShowThreadListMobile(false);
          }
        } else if (result.data.length > 0 && !activeThreadId) {
          setActiveThreadId(result.data[0].mentorshipId);
        }
      } else {
        setError(result.error);
      }
    } catch (err) {
      setError('Failed to fetch chat logs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchThreads();
  }, [mentorId, API_URL, initialSelectedStudent]);

  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeThreadId, threads]);

  const activeThread = threads.find(t => t.mentorshipId === activeThreadId);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!messageText.trim() || !activeThreadId) return;

    setSendingMsg(true);
    const textToSend = messageText;
    setMessageText('');

    // Optimistic UI update
    const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setThreads(prev => prev.map(t => {
      if (t.mentorshipId === activeThreadId) {
        return {
          ...t,
          lastMessage: textToSend,
          timestamp: nowStr,
          chat: [...t.chat, { sender: 'mentor', text: textToSend, time: nowStr }]
        };
      }
      return t;
    }));

    try {
      const res = await fetch(`${API_URL}/mentor/${mentorId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mentorshipId: activeThreadId, text: textToSend })
      });
      const result = await res.json();
      if (result.success) {
        // Refresh messages array
        setThreads(prev => prev.map(t => 
          t.mentorshipId === activeThreadId ? { ...t, chat: result.data } : t
        ));
      }
    } catch (err) {
      console.error('Send message failed:', err);
    } finally {
      setSendingMsg(false);
    }
  };

  if (loading && threads.length === 0) {
    return (
      <div className="chat-container-mentor glass mentor-loading-shimmer" style={{ height: '500px' }} />
    );
  }

  if (error) {
    return (
      <div className="mentor-error-card">
        <h3 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>Failed to load chat workspace</h3>
        <p style={{ color: 'var(--text-secondary)' }}>{error}</p>
      </div>
    );
  }

  return (
    <div className="chat-container-mentor glass animate-fade-in">
      {/* Threads Sidebar */}
      <div className={`chat-threads-sidebar ${showThreadListMobile ? 'show-sidebar-mobile' : ''}`}>
        <div className="chat-header" style={{ padding: '1.25rem 1rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: '700' }} className="gradient-text">Conversations</h3>
        </div>
        <div className="chat-threads-list">
          {threads.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '2rem', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
              No chat logs found.
            </div>
          ) : (
            threads.map((thread) => (
              <div 
                key={thread.mentorshipId}
                className={`chat-thread-item ${activeThreadId === thread.mentorshipId ? 'active' : ''}`}
                onClick={() => {
                  setActiveThreadId(thread.mentorshipId);
                  setShowThreadListMobile(false);
                }}
              >
                <img 
                  src={thread.student.avatar} 
                  alt={thread.student.name} 
                  style={{ width: '40px', height: '40px', borderRadius: '50%', objectFit: 'cover', border: '1.5px solid var(--border)' }}
                />
                <div className="chat-thread-info">
                  <div className="chat-thread-name-row">
                    <span className="chat-thread-name">{thread.student.name}</span>
                    <span className="chat-thread-time">{thread.timestamp}</span>
                  </div>
                  <p className="chat-thread-preview">{thread.lastMessage}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Active Conversation Window */}
      <div className={`chat-window-mentor ${showThreadListMobile ? 'hide-window-mobile' : ''}`}>
        {activeThread ? (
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
              <img 
                src={activeThread.student.avatar} 
                alt={activeThread.student.name} 
                style={{ width: '38px', height: '38px', borderRadius: '50%', objectFit: 'cover', border: '1.5px solid var(--primary)' }}
              />
              <div>
                <h4 style={{ fontSize: '0.92rem', fontWeight: '700', color: 'var(--text-primary)' }}>
                  {activeThread.student.name}
                </h4>
                <span style={{ fontSize: '0.72rem', color: 'var(--accent)' }}>Active Workspace</span>
              </div>
            </div>

            {/* Bubble history */}
            <div className="chat-messages" style={{ background: 'rgba(0, 0, 0, 0.05)', flex: 1, padding: '1.5rem', overflowY: 'auto' }}>
              {activeThread.chat.map((msg, idx) => (
                <div 
                  key={idx} 
                  className={`chat-bubble-wrapper ${msg.sender === 'mentor' ? 'bubble-user' : 'bubble-mentor'}`}
                >
                  <div 
                    className="chat-bubble"
                    style={{
                      background: msg.sender === 'mentor' ? 'var(--primary)' : 'var(--bg-surface)',
                      color: msg.sender === 'mentor' ? '#fff' : 'var(--text-primary)',
                      border: msg.sender === 'mentor' ? 'none' : '1px solid var(--border-light)'
                    }}
                  >
                    <p>{msg.text}</p>
                    <span 
                      className="chat-time"
                      style={{ color: msg.sender === 'mentor' ? 'rgba(255, 255, 255, 0.7)' : 'var(--text-muted)' }}
                    >
                      {msg.time}
                    </span>
                  </div>
                </div>
              ))}
              <div ref={chatBottomRef} />
            </div>

            {/* Input Bar */}
            <form className="chat-input-bar" onSubmit={handleSendMessage}>
              <input 
                type="text" 
                placeholder="Type your response to student..."
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                disabled={sendingMsg}
              />
              <button type="submit" className="btn btn-primary chat-send-btn" disabled={!messageText.trim() || sendingMsg}>
                <Send size={14} /> Send
              </button>
            </form>
          </>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
            Select a conversation thread to start messaging.
          </div>
        )}
      </div>
    </div>
  );
}
