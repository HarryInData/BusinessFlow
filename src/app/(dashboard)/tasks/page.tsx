'use client';

import React, { useState, useMemo } from 'react';
import { useTasks } from '@/hooks/useTasks';
import { useToast } from '@/contexts/ToastContext';
import { Plus, X, CheckCircle, Circle, Calendar, AlertTriangle, Filter, Clock } from 'lucide-react';
import { TaskCategory, TaskPriority } from '@/types';
import type { Task, TaskFormData } from '@/types';

const PRIORITY_CONFIG: Record<TaskPriority, { label: string; badge: string }> = {
  [TaskPriority.LOW]: { label: 'Low', badge: 'badge-neutral' },
  [TaskPriority.MEDIUM]: { label: 'Medium', badge: 'badge-info' },
  [TaskPriority.HIGH]: { label: 'High', badge: 'badge-warning' },
  [TaskPriority.URGENT]: { label: 'Urgent', badge: 'badge-danger' },
};

const CATEGORY_OPTIONS = Object.values(TaskCategory).map((c) => ({
  value: c,
  label: c.replace(/_/g, ' ').replace(/\b\w/g, (ch) => ch.toUpperCase()),
}));

const emptyTask: TaskFormData = {
  title: '',
  description: '',
  category: TaskCategory.OTHER,
  priority: TaskPriority.MEDIUM,
  dueDate: new Date().toISOString().split('T')[0],
  completed: false,
};

type FilterType = 'all' | 'today' | 'overdue' | 'week' | 'completed';

export default function TasksPage() {
  const { tasks, loading, addTask, editTask, toggleComplete, removeTask } = useTasks();
  const { showToast } = useToast();
  const [filter, setFilter] = useState<FilterType>('all');
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [formData, setFormData] = useState<TaskFormData>(emptyTask);

  const now = new Date();
  const todayStr = now.toISOString().split('T')[0];
  const weekEnd = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      switch (filter) {
        case 'today': return t.dueDate === todayStr && !t.completed;
        case 'overdue': return t.dueDate < todayStr && !t.completed;
        case 'week': return t.dueDate >= todayStr && t.dueDate <= weekEnd && !t.completed;
        case 'completed': return t.completed;
        default: return !t.completed;
      }
    });
  }, [tasks, filter, todayStr, weekEnd]);

  const overdueCount = tasks.filter((t) => t.dueDate < todayStr && !t.completed).length;

  const openAddForm = () => {
    setEditingTask(null);
    setFormData(emptyTask);
    setShowForm(true);
  };

  const openEditForm = (task: Task) => {
    setEditingTask(task);
    setFormData({
      title: task.title, description: task.description, category: task.category,
      priority: task.priority, dueDate: task.dueDate, completed: task.completed,
    });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title) { showToast('error', 'Title is required'); return; }
    try {
      if (editingTask) {
        await editTask(editingTask.id, formData);
        showToast('success', 'Task updated');
      } else {
        await addTask(formData);
        showToast('success', 'Task added');
      }
      setShowForm(false);
    } catch { showToast('error', 'Failed to save task'); }
  };

  const handleToggle = async (task: Task) => {
    try {
      await toggleComplete(task.id, !task.completed);
      showToast('success', task.completed ? 'Task reopened' : 'Task completed! 🎉');
    } catch { showToast('error', 'Failed to update task'); }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this task?')) {
      try { await removeTask(id); showToast('success', 'Task deleted'); }
      catch { showToast('error', 'Failed to delete'); }
    }
  };

  if (loading) {
    return <div className="page-container">{Array.from({ length: 5 }).map((_, i) => (
      <div key={i} className="skeleton" style={{ height: 60, marginBottom: 'var(--space-3)' }} />
    ))}</div>;
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h2 className="page-title">Tasks & Reminders</h2>
          <p className="page-description">
            {tasks.filter((t) => !t.completed).length} pending
            {overdueCount > 0 && <span style={{ color: 'var(--accent-danger)' }}> · {overdueCount} overdue</span>}
          </p>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary" onClick={openAddForm}><Plus size={16} /> Add Task</button>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="filter-bar">
        {([
          ['all', 'All Active'],
          ['today', 'Today'],
          ['overdue', 'Overdue'],
          ['week', 'This Week'],
          ['completed', 'Completed'],
        ] as [FilterType, string][]).map(([val, label]) => (
          <button key={val} className={`filter-chip ${filter === val ? 'active' : ''}`} onClick={() => setFilter(val)}>
            {val === 'overdue' && overdueCount > 0 && <AlertTriangle size={12} />}
            {label}
            {val === 'overdue' && overdueCount > 0 && <span style={{ fontWeight: 700 }}>({overdueCount})</span>}
          </button>
        ))}
      </div>

      {/* Task List */}
      <div className="flex flex-col gap-2 stagger-children">
        {filteredTasks.map((task) => {
          const isOverdue = task.dueDate < todayStr && !task.completed;
          return (
            <div
              key={task.id}
              className="card"
              style={{
                display: 'flex', alignItems: 'flex-start', gap: 'var(--space-3)',
                padding: 'var(--space-4)',
                borderLeft: `3px solid ${isOverdue ? 'var(--accent-danger)' : task.completed ? 'var(--accent-secondary)' : 'var(--accent-primary)'}`,
                opacity: task.completed ? 0.6 : 1,
              }}
            >
              <button
                onClick={() => handleToggle(task)}
                style={{ background: 'none', border: 'none', cursor: 'pointer', marginTop: 2, flexShrink: 0 }}
              >
                {task.completed
                  ? <CheckCircle size={20} style={{ color: 'var(--accent-secondary)' }} />
                  : <Circle size={20} style={{ color: 'var(--text-tertiary)' }} />}
              </button>

              <div style={{ flex: 1, cursor: 'pointer' }} onClick={() => openEditForm(task)}>
                <div style={{ fontWeight: 500, textDecoration: task.completed ? 'line-through' : 'none', marginBottom: 'var(--space-1)' }}>
                  {task.title}
                </div>
                {task.description && <p className="text-xs text-secondary" style={{ marginBottom: 'var(--space-2)' }}>{task.description}</p>}
                <div className="flex items-center gap-3">
                  <span className={`badge ${PRIORITY_CONFIG[task.priority].badge}`}>{PRIORITY_CONFIG[task.priority].label}</span>
                  <span className="badge badge-neutral">{task.category.replace(/_/g, ' ')}</span>
                  <span className="flex items-center gap-1 text-xs" style={{ color: isOverdue ? 'var(--accent-danger)' : 'var(--text-tertiary)' }}>
                    <Calendar size={12} />
                    {new Date(task.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    {isOverdue && ' (Overdue)'}
                  </span>
                </div>
              </div>

              <button className="btn btn-ghost btn-sm" style={{ color: 'var(--accent-danger)', flexShrink: 0 }} onClick={() => handleDelete(task.id)}>
                <X size={14} />
              </button>
            </div>
          );
        })}

        {filteredTasks.length === 0 && (
          <div className="empty-state">
            <div className="empty-state-icon">{filter === 'completed' ? <CheckCircle size={28} /> : <Clock size={28} />}</div>
            <h3 className="empty-state-title">{filter === 'completed' ? 'No completed tasks' : 'No tasks'}</h3>
            <p className="empty-state-description">{filter === 'completed' ? 'Complete tasks to see them here.' : 'Create a task to stay organized.'}</p>
            {filter !== 'completed' && <button className="btn btn-primary" onClick={openAddForm}><Plus size={16} /> Add Task</button>}
          </div>
        )}
      </div>

      {/* Add/Edit Task Modal */}
      {showForm && (
        <div className="modal-backdrop" onClick={() => setShowForm(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{editingTask ? 'Edit Task' : 'Add Task'}</h2>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowForm(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="input-group form-full">
                    <label className="input-label">Title <span className="required">*</span></label>
                    <input className="input" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder="Task title" />
                  </div>
                  <div className="input-group form-full">
                    <label className="input-label">Description</label>
                    <textarea className="input textarea" value={formData.description || ''} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Details..." rows={2} />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Category</label>
                    <select className="input select" value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value as TaskCategory })}>
                      {CATEGORY_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </div>
                  <div className="input-group">
                    <label className="input-label">Priority</label>
                    <select className="input select" value={formData.priority} onChange={(e) => setFormData({ ...formData, priority: e.target.value as TaskPriority })}>
                      {Object.entries(PRIORITY_CONFIG).map(([val, cfg]) => <option key={val} value={val}>{cfg.label}</option>)}
                    </select>
                  </div>
                  <div className="input-group">
                    <label className="input-label">Due Date</label>
                    <input className="input" type="date" value={formData.dueDate} onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })} />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editingTask ? 'Update' : 'Add Task'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
