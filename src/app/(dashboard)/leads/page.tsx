'use client';

import React, { useState } from 'react';
import { useLeads } from '@/hooks/useLeads';
import { useToast } from '@/contexts/ToastContext';
import { Plus, Search, LayoutGrid, List, Phone, Mail, Building2, X, Calendar, DollarSign } from 'lucide-react';
import { LeadStatus, LeadSource } from '@/types';
import type { Lead, LeadFormData } from '@/types';

const STATUS_CONFIG: Record<LeadStatus, { label: string; badge: string }> = {
  [LeadStatus.NEW]: { label: 'New', badge: 'badge-primary' },
  [LeadStatus.CONTACTED]: { label: 'Contacted', badge: 'badge-info' },
  [LeadStatus.INTERESTED]: { label: 'Interested', badge: 'badge-success' },
  [LeadStatus.FOLLOW_UP]: { label: 'Follow Up', badge: 'badge-warning' },
  [LeadStatus.QUOTATION_REQUIRED]: { label: 'Quote Required', badge: 'badge-primary' },
  [LeadStatus.CONVERTED]: { label: 'Converted', badge: 'badge-success' },
  [LeadStatus.LOST]: { label: 'Lost', badge: 'badge-danger' },
};

const SOURCE_OPTIONS = Object.values(LeadSource).map((s) => ({
  value: s,
  label: s.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
}));

const KANBAN_COLUMNS = [
  LeadStatus.NEW,
  LeadStatus.CONTACTED,
  LeadStatus.INTERESTED,
  LeadStatus.FOLLOW_UP,
  LeadStatus.QUOTATION_REQUIRED,
];

const emptyLead: LeadFormData = {
  name: '',
  phone: '',
  email: '',
  businessName: '',
  serviceRequired: '',
  source: LeadSource.WEBSITE,
  expectedValue: 0,
  notes: '',
  status: LeadStatus.NEW,
  followUpDate: '',
};

export default function LeadsPage() {
  const { leads, loading, addLead, editLead, removeLead } = useLeads();
  const { showToast } = useToast();
  const [view, setView] = useState<'kanban' | 'list'>('kanban');
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [formData, setFormData] = useState<LeadFormData>(emptyLead);

  const filteredLeads = leads.filter(
    (l) =>
      l.name.toLowerCase().includes(search.toLowerCase()) ||
      l.phone.includes(search) ||
      l.businessName?.toLowerCase().includes(search.toLowerCase())
  );

  const openAddForm = () => {
    setEditingLead(null);
    setFormData(emptyLead);
    setShowForm(true);
  };

  const openEditForm = (lead: Lead) => {
    setEditingLead(lead);
    setFormData({
      name: lead.name,
      phone: lead.phone,
      email: lead.email,
      businessName: lead.businessName,
      serviceRequired: lead.serviceRequired,
      source: lead.source,
      expectedValue: lead.expectedValue,
      notes: lead.notes,
      status: lead.status,
      followUpDate: lead.followUpDate,
    });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone) {
      showToast('error', 'Name and phone are required');
      return;
    }
    try {
      if (editingLead) {
        await editLead(editingLead.id, formData);
        showToast('success', 'Lead updated successfully');
      } else {
        await addLead(formData);
        showToast('success', 'Lead added successfully');
      }
      setShowForm(false);
    } catch {
      showToast('error', 'Failed to save lead');
    }
  };

  const handleStatusChange = async (leadId: string, newStatus: LeadStatus) => {
    try {
      await editLead(leadId, { status: newStatus });
      showToast('success', `Status updated to ${STATUS_CONFIG[newStatus].label}`);
    } catch {
      showToast('error', 'Failed to update status');
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this lead?')) {
      try {
        await removeLead(id);
        showToast('success', 'Lead deleted');
      } catch {
        showToast('error', 'Failed to delete lead');
      }
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="skeleton" style={{ height: 48, marginBottom: 'var(--space-4)' }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 'var(--space-4)' }}>
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 400 }} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h2 className="page-title">Leads</h2>
          <p className="page-description">{leads.length} total leads</p>
        </div>
        <div className="page-actions">
          <div className="search-input-wrapper">
            <Search size={16} className="search-icon" />
            <input
              className="search-input"
              placeholder="Search leads..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="view-toggle">
            <button className={`view-toggle-btn ${view === 'kanban' ? 'active' : ''}`} onClick={() => setView('kanban')}>
              <LayoutGrid size={16} /> Board
            </button>
            <button className={`view-toggle-btn ${view === 'list' ? 'active' : ''}`} onClick={() => setView('list')}>
              <List size={16} /> List
            </button>
          </div>
          <button className="btn btn-primary" onClick={openAddForm}>
            <Plus size={16} /> Add Lead
          </button>
        </div>
      </div>

      {/* Kanban View */}
      {view === 'kanban' ? (
        <div className="kanban-board">
          {KANBAN_COLUMNS.map((status) => {
            const columnLeads = filteredLeads.filter((l) => l.status === status);
            const config = STATUS_CONFIG[status];
            return (
              <div key={status} className="kanban-column">
                <div className="kanban-column-header">
                  <div className="kanban-column-title">
                    <span className={`badge ${config.badge}`}>
                      <span className="badge-dot" /> {config.label}
                    </span>
                  </div>
                  <span className="kanban-column-count">{columnLeads.length}</span>
                </div>
                <div className="kanban-column-body">
                  {columnLeads.map((lead) => (
                    <div key={lead.id} className="kanban-card" onClick={() => openEditForm(lead)}>
                      <div style={{ fontWeight: 600, marginBottom: 'var(--space-2)' }}>{lead.name}</div>
                      {lead.businessName && (
                        <div className="flex items-center gap-1 text-xs text-secondary" style={{ marginBottom: 'var(--space-1)' }}>
                          <Building2 size={12} /> {lead.businessName}
                        </div>
                      )}
                      <div className="flex items-center gap-1 text-xs text-secondary" style={{ marginBottom: 'var(--space-1)' }}>
                        <Phone size={12} /> {lead.phone}
                      </div>
                      <div style={{ fontSize: 'var(--text-xs)', color: 'var(--accent-secondary)', marginTop: 'var(--space-2)' }}>
                        ₹{lead.expectedValue.toLocaleString('en-IN')}
                      </div>
                      <div className="flex items-center gap-2" style={{ marginTop: 'var(--space-2)' }}>
                        {KANBAN_COLUMNS.filter((s) => s !== status).slice(0, 2).map((targetStatus) => (
                          <button
                            key={targetStatus}
                            className="btn btn-ghost btn-sm"
                            onClick={(e) => { e.stopPropagation(); handleStatusChange(lead.id, targetStatus); }}
                            title={`Move to ${STATUS_CONFIG[targetStatus].label}`}
                          >
                            → {STATUS_CONFIG[targetStatus].label}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                  {columnLeads.length === 0 && (
                    <div className="text-center text-xs text-tertiary" style={{ padding: 'var(--space-8) var(--space-4)' }}>
                      No leads
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List View */
        <div className="data-table-container">
          <table className="data-table data-table-clickable">
            <thead>
              <tr>
                <th>Name</th>
                <th>Phone</th>
                <th>Business</th>
                <th>Service</th>
                <th>Source</th>
                <th>Value</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredLeads.map((lead) => (
                <tr key={lead.id} onClick={() => openEditForm(lead)}>
                  <td style={{ fontWeight: 500 }}>{lead.name}</td>
                  <td>{lead.phone}</td>
                  <td>{lead.businessName || '—'}</td>
                  <td className="truncate" style={{ maxWidth: 150 }}>{lead.serviceRequired}</td>
                  <td className="text-xs">{lead.source.replace(/_/g, ' ')}</td>
                  <td style={{ color: 'var(--accent-secondary)' }}>₹{lead.expectedValue.toLocaleString('en-IN')}</td>
                  <td>
                    <span className={`badge ${STATUS_CONFIG[lead.status].badge}`}>
                      {STATUS_CONFIG[lead.status].label}
                    </span>
                  </td>
                  <td>
                    <button className="btn btn-ghost btn-sm" onClick={(e) => { e.stopPropagation(); handleDelete(lead.id); }}
                      style={{ color: 'var(--accent-danger)' }}>
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
              {filteredLeads.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-center text-secondary" style={{ padding: 'var(--space-12)' }}>
                    No leads found. Click &quot;Add Lead&quot; to get started.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Lead Modal */}
      {showForm && (
        <div className="modal-backdrop" onClick={() => setShowForm(false)}>
          <div className="modal modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{editingLead ? 'Edit Lead' : 'Add New Lead'}</h2>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowForm(false)}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="input-group">
                    <label className="input-label">Name <span className="required">*</span></label>
                    <input className="input" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Lead name" />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Phone <span className="required">*</span></label>
                    <input className="input" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} placeholder="+91 9876543210" />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Email</label>
                    <input className="input" type="email" value={formData.email || ''} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="email@example.com" />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Business Name</label>
                    <input className="input" value={formData.businessName || ''} onChange={(e) => setFormData({ ...formData, businessName: e.target.value })} placeholder="Company name" />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Service Required</label>
                    <input className="input" value={formData.serviceRequired} onChange={(e) => setFormData({ ...formData, serviceRequired: e.target.value })} placeholder="What service they need" />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Source</label>
                    <select className="input select" value={formData.source} onChange={(e) => setFormData({ ...formData, source: e.target.value as LeadSource })}>
                      {SOURCE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                    </select>
                  </div>
                  <div className="input-group">
                    <label className="input-label">Expected Value (₹)</label>
                    <input className="input" type="number" value={formData.expectedValue} onChange={(e) => setFormData({ ...formData, expectedValue: Number(e.target.value) })} placeholder="0" />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Status</label>
                    <select className="input select" value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value as LeadStatus })}>
                      {Object.entries(STATUS_CONFIG).map(([val, cfg]) => <option key={val} value={val}>{cfg.label}</option>)}
                    </select>
                  </div>
                  <div className="input-group">
                    <label className="input-label">Follow-up Date</label>
                    <input className="input" type="date" value={formData.followUpDate || ''} onChange={(e) => setFormData({ ...formData, followUpDate: e.target.value })} />
                  </div>
                  <div className="input-group form-full">
                    <label className="input-label">Notes</label>
                    <textarea className="input textarea" value={formData.notes} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} placeholder="Additional notes..." />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editingLead ? 'Update Lead' : 'Add Lead'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FAB for mobile */}
      <button className="fab" onClick={openAddForm} aria-label="Add Lead" style={{ display: 'none' }}>
        <Plus size={24} />
      </button>
    </div>
  );
}
