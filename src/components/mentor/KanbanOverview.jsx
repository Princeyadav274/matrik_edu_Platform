import React, { useState, useEffect } from 'react';
import { ArrowLeftRight, CheckCircle2, Play, PlusCircle } from 'lucide-react';

export default function KanbanOverview({ students, initialSelectedStudent, API_URL }) {
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [milestones, setMilestones] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [mentorshipId, setMentorshipId] = useState('');

  useEffect(() => {
    if (initialSelectedStudent) {
      setSelectedStudentId(initialSelectedStudent.id);
    } else if (students.length > 0) {
      setSelectedStudentId(students[0].id);
    }
  }, [initialSelectedStudent, students]);

  useEffect(() => {
    if (!selectedStudentId) return;
    
    // Fetch mentorship project data for this student
    const fetchStudentProject = async () => {
      setLoadingTasks(true);
      try {
        const res = await fetch(`${API_URL}/mentorship/${selectedStudentId}`);
        const data = await res.json();
        if (data.success && data.mentorships?.length > 0) {
          // Find the active mentorship project
          const project = data.mentorships[0];
          setMilestones(project.milestones || []);
          setMentorshipId(project._id);
        } else {
          setMilestones([]);
          setMentorshipId('');
        }
      } catch (err) {
        console.error('Failed to load project milestones:', err);
      } finally {
        setLoadingTasks(false);
      }
    };

    fetchStudentProject();
  }, [selectedStudentId, API_URL]);

  const handleStatusChange = async (taskId, newStatus) => {
    if (!mentorshipId) return;
    
    // Optimistic UI update
    setMilestones(prev => prev.map(m => m._id === taskId ? { ...m, status: newStatus } : m));

    try {
      const res = await fetch(`${API_URL}/mentorship/kanban`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mentorshipId, taskId, status: newStatus })
      });
      const data = await res.json();
      if (data.success) {
        setMilestones(data.mentorship.milestones || []);
      }
    } catch (err) {
      console.error('Failed to update task status:', err);
    }
  };

  const getColumnTasks = (status) => {
    return milestones.filter(m => m.status === status);
  };

  const activeStudent = students.find(s => s.id === selectedStudentId);

  // Drag and drop support
  const onDragStart = (e, taskId) => {
    e.dataTransfer.setData('text/plain', taskId);
  };

  const onDragOver = (e) => {
    e.preventDefault();
  };

  const onDrop = (e, targetStatus) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData('text/plain');
    if (taskId) {
      handleStatusChange(taskId, targetStatus);
    }
  };

  return (
    <div className="kanban-overview-card glass">
      <div className="kanban-header-bar">
        <div>
          <h3 className="gradient-text" style={{ fontSize: '1.25rem' }}>Project Kanban Boards</h3>
          <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Drag tasks or use action triggers to change milestone steps.</p>
        </div>
        <select 
          className="project-select-dropdown"
          value={selectedStudentId}
          onChange={(e) => setSelectedStudentId(e.target.value)}
        >
          {students.map(s => (
            <option key={s.id} value={s.id}>
              {s.name} — {s.projectName}
            </option>
          ))}
        </select>
      </div>

      {loadingTasks ? (
        <div className="mentor-loading-shimmer" style={{ height: '350px' }} />
      ) : milestones.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-muted)' }}>
          No project workspace initialized for this student.
        </div>
      ) : (
        <div className="kanban-columns-mentor">
          {/* Todo Column */}
          <div 
            className="kanban-column-mentor"
            onDragOver={onDragOver}
            onDrop={(e) => onDrop(e, 'todo')}
          >
            <h4 className="kanban-column-title" style={{ color: 'var(--text-muted)' }}>
              To Do <span>({getColumnTasks('todo').length})</span>
            </h4>
            <div className="kanban-cards-wrapper">
              {getColumnTasks('todo').map(task => (
                <div 
                  key={task._id} 
                  className="kanban-card-mentor" 
                  draggable
                  onDragStart={(e) => onDragStart(e, task._id)}
                  style={{ borderLeftColor: 'var(--text-muted)' }}
                >
                  <p className="kanban-card-title">{task.text}</p>
                  <div className="kanban-card-meta">
                    <span>Priority: Medium</span>
                    <span>Due: 1wk</span>
                  </div>
                  <div className="kanban-card-actions">
                    <button 
                      className="btn btn-outline btn-sm" 
                      onClick={() => handleStatusChange(task._id, 'progress')}
                      style={{ padding: '0.2rem 0.4rem', fontSize: '0.75rem' }}
                      title="Move to In Progress"
                    >
                      Start <Play size={10} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* In Progress Column */}
          <div 
            className="kanban-column-mentor"
            onDragOver={onDragOver}
            onDrop={(e) => onDrop(e, 'progress')}
          >
            <h4 className="kanban-column-title" style={{ color: 'var(--primary)' }}>
              In Progress <span>({getColumnTasks('progress').length})</span>
            </h4>
            <div className="kanban-cards-wrapper">
              {getColumnTasks('progress').map(task => (
                <div 
                  key={task._id} 
                  className="kanban-card-mentor" 
                  draggable
                  onDragStart={(e) => onDragStart(e, task._id)}
                  style={{ borderLeftColor: 'var(--primary)' }}
                >
                  <p className="kanban-card-title">{task.text}</p>
                  <div className="kanban-card-meta">
                    <span>Priority: High</span>
                    <span>Due: 3d</span>
                  </div>
                  <div className="kanban-card-actions">
                    <button 
                      className="btn btn-outline btn-sm" 
                      onClick={() => handleStatusChange(task._id, 'todo')}
                      style={{ padding: '0.2rem 0.4rem', fontSize: '0.75rem' }}
                      title="Move back to Todo"
                    >
                      Back
                    </button>
                    <button 
                      className="btn btn-accent btn-sm" 
                      onClick={() => handleStatusChange(task._id, 'done')}
                      style={{ padding: '0.2rem 0.4rem', fontSize: '0.75rem' }}
                      title="Mark as Completed"
                    >
                      Finish <CheckCircle2 size={10} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Done Column */}
          <div 
            className="kanban-column-mentor"
            onDragOver={onDragOver}
            onDrop={(e) => onDrop(e, 'done')}
          >
            <h4 className="kanban-column-title" style={{ color: 'var(--accent)' }}>
              Done <span>({getColumnTasks('done').length})</span>
            </h4>
            <div className="kanban-cards-wrapper">
              {getColumnTasks('done').map(task => (
                <div 
                  key={task._id} 
                  className="kanban-card-mentor" 
                  draggable
                  onDragStart={(e) => onDragStart(e, task._id)}
                  style={{ borderLeftColor: 'var(--accent)', opacity: '0.8' }}
                >
                  <p className="kanban-card-title" style={{ textDecoration: 'line-through', color: 'var(--text-muted)' }}>
                    {task.text}
                  </p>
                  <div className="kanban-card-meta">
                    <span>Finished</span>
                  </div>
                  <div className="kanban-card-actions">
                    <button 
                      className="btn btn-outline btn-sm" 
                      onClick={() => handleStatusChange(task._id, 'progress')}
                      style={{ padding: '0.2rem 0.4rem', fontSize: '0.75rem' }}
                      title="Move back to In Progress"
                    >
                      Reopen
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
