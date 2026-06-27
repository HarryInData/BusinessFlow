'use client';

import React, { useState } from 'react';
import { useInvoices } from '@/hooks/useInvoices';
import { useToast } from '@/contexts/ToastContext';
import { Plus, Search, Receipt, AlertTriangle } from 'lucide-react';
import { InvoiceStatus } from '@/types';
import Link from 'next/link';

const STATUS_CONFIG: Record<InvoiceStatus, { label: string; badge: string }> = {
  [InvoiceStatus.DRAFT]: { label: 'Draft', badge: 'badge-neutral' },
  [InvoiceStatus.SENT]: { label: 'Sent', badge: 'badge-info' },
  [InvoiceStatus.PARTIALLY_PAID]: { label: 'Partial', badge: 'badge-warning' },
  [InvoiceStatus.PAID]: { label: 'Paid', badge: 'badge-success' },
  [InvoiceStatus.OVERDUE]: { label: 'Overdue', badge: 'badge-danger' },
  [InvoiceStatus.CANCELLED]: { label: 'Cancelled', badge: 'badge-neutral' },
};

export default function InvoicesPage() {
  const { invoices, loading, removeInvoice } = useInvoices();
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<InvoiceStatus | 'all'>('all');

  const filteredInvoices = invoices.filter((inv) => {
    const matchesSearch =
      inv.invoiceNumber.toLowerCase().includes(search.toLowerCase()) ||
      inv.customerName.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || inv.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalRevenue = invoices.reduce((s, i) => s + i.grandTotal, 0);
  const totalCollected = invoices.reduce((s, i) => s + i.amountPaid, 0);
  const totalPending = invoices.reduce((s, i) => s + i.amountDue, 0);

  const handleDelete = async (id: string) => {
    if (confirm('Delete this invoice?')) {
      try { await removeInvoice(id); showToast('success', 'Invoice deleted'); }
      catch { showToast('error', 'Failed to delete'); }
    }
  };

  if (loading) {
    return <div className="page-container"><div className="skeleton" style={{ height: 48, marginBottom: 'var(--space-4)' }} /><div className="skeleton" style={{ height: 400 }} /></div>;
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h2 className="page-title">Invoices</h2>
          <p className="page-description">{invoices.length} total invoices</p>
        </div>
        <div className="page-actions">
          <div className="search-input-wrapper">
            <Search size={16} className="search-icon" />
            <input className="search-input" placeholder="Search invoices..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Link href="/invoices/new" className="btn btn-primary"><Plus size={16} /> New Invoice</Link>
        </div>
      </div>

      {/* Revenue Summary */}
      <div className="metrics-grid" style={{ marginBottom: 'var(--space-6)' }}>
        <div className="stat-card" style={{ '--stat-gradient': 'var(--gradient-primary)' } as React.CSSProperties}>
          <span className="stat-card-label">Total Invoiced</span>
          <div className="stat-card-value">₹{totalRevenue.toLocaleString('en-IN')}</div>
        </div>
        <div className="stat-card" style={{ '--stat-gradient': 'var(--gradient-secondary)' } as React.CSSProperties}>
          <span className="stat-card-label">Collected</span>
          <div className="stat-card-value" style={{ color: 'var(--accent-secondary)' }}>₹{totalCollected.toLocaleString('en-IN')}</div>
        </div>
        <div className="stat-card" style={{ '--stat-gradient': 'var(--gradient-warning)' } as React.CSSProperties}>
          <span className="stat-card-label">Pending</span>
          <div className="stat-card-value" style={{ color: 'var(--accent-warning)' }}>₹{totalPending.toLocaleString('en-IN')}</div>
        </div>
      </div>

      <div className="filter-bar">
        <button className={`filter-chip ${statusFilter === 'all' ? 'active' : ''}`} onClick={() => setStatusFilter('all')}>All</button>
        {Object.entries(STATUS_CONFIG).map(([val, cfg]) => (
          <button key={val} className={`filter-chip ${statusFilter === val ? 'active' : ''}`} onClick={() => setStatusFilter(val as InvoiceStatus)}>{cfg.label}</button>
        ))}
      </div>

      <div className="data-table-container">
        <table className="data-table data-table-clickable">
          <thead>
            <tr>
              <th>Number</th>
              <th>Customer</th>
              <th>Total</th>
              <th>Paid</th>
              <th>Due</th>
              <th>Due Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredInvoices.map((inv) => {
              const isOverdue = new Date(inv.dueDate) < new Date() && inv.amountDue > 0 && inv.status !== InvoiceStatus.PAID;
              return (
                <tr key={inv.id} style={isOverdue ? { background: 'var(--accent-danger-subtle)' } : undefined}>
                  <td style={{ fontWeight: 600, color: 'var(--accent-primary)' }}>{inv.invoiceNumber}</td>
                  <td>{inv.customerName}</td>
                  <td style={{ fontWeight: 600 }}>₹{inv.grandTotal.toLocaleString('en-IN')}</td>
                  <td style={{ color: 'var(--accent-secondary)' }}>₹{inv.amountPaid.toLocaleString('en-IN')}</td>
                  <td style={{ color: inv.amountDue > 0 ? 'var(--accent-warning)' : 'var(--accent-secondary)', fontWeight: 600 }}>
                    ₹{inv.amountDue.toLocaleString('en-IN')}
                  </td>
                  <td className="text-sm">
                    <span className="flex items-center gap-1">
                      {isOverdue && <AlertTriangle size={14} style={{ color: 'var(--accent-danger)' }} />}
                      {new Date(inv.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                    </span>
                  </td>
                  <td><span className={`badge ${STATUS_CONFIG[inv.status].badge}`}>{STATUS_CONFIG[inv.status].label}</span></td>
                  <td>
                    <div className="flex gap-1">
                      <Link href={`/invoices/${inv.id}`} className="btn btn-ghost btn-sm">View</Link>
                      <button className="btn btn-ghost btn-sm" style={{ color: 'var(--accent-danger)' }} onClick={() => handleDelete(inv.id)}>Delete</button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {filteredInvoices.length === 0 && (
              <tr><td colSpan={8}>
                <div className="empty-state">
                  <div className="empty-state-icon"><Receipt size={28} /></div>
                  <h3 className="empty-state-title">No invoices yet</h3>
                  <p className="empty-state-description">Create your first invoice.</p>
                  <Link href="/invoices/new" className="btn btn-primary"><Plus size={16} /> New Invoice</Link>
                </div>
              </td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
