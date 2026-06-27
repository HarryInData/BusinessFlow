'use client';

import React, { useState } from 'react';
import { useQuotations } from '@/hooks/useQuotations';
import { useToast } from '@/contexts/ToastContext';
import { Plus, Search, FileText, Copy, ArrowRight } from 'lucide-react';
import { QuotationStatus } from '@/types';
import Link from 'next/link';

const STATUS_CONFIG: Record<QuotationStatus, { label: string; badge: string }> = {
  [QuotationStatus.DRAFT]: { label: 'Draft', badge: 'badge-neutral' },
  [QuotationStatus.SENT]: { label: 'Sent', badge: 'badge-info' },
  [QuotationStatus.ACCEPTED]: { label: 'Accepted', badge: 'badge-success' },
  [QuotationStatus.REJECTED]: { label: 'Rejected', badge: 'badge-danger' },
  [QuotationStatus.EXPIRED]: { label: 'Expired', badge: 'badge-warning' },
};

export default function QuotationsPage() {
  const { quotations, loading, removeQuotation } = useQuotations();
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<QuotationStatus | 'all'>('all');

  const filteredQuotations = quotations.filter((q) => {
    const matchesSearch =
      q.quotationNumber.toLowerCase().includes(search.toLowerCase()) ||
      q.customerName.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = statusFilter === 'all' || q.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleDelete = async (id: string) => {
    if (confirm('Delete this quotation?')) {
      try {
        await removeQuotation(id);
        showToast('success', 'Quotation deleted');
      } catch {
        showToast('error', 'Failed to delete');
      }
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="skeleton" style={{ height: 48, marginBottom: 'var(--space-4)' }} />
        <div className="skeleton" style={{ height: 400 }} />
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h2 className="page-title">Quotations</h2>
          <p className="page-description">{quotations.length} total quotations</p>
        </div>
        <div className="page-actions">
          <div className="search-input-wrapper">
            <Search size={16} className="search-icon" />
            <input className="search-input" placeholder="Search quotations..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <Link href="/quotations/new" className="btn btn-primary">
            <Plus size={16} /> New Quotation
          </Link>
        </div>
      </div>

      {/* Status Filter */}
      <div className="filter-bar">
        <button className={`filter-chip ${statusFilter === 'all' ? 'active' : ''}`} onClick={() => setStatusFilter('all')}>All</button>
        {Object.entries(STATUS_CONFIG).map(([val, cfg]) => (
          <button key={val} className={`filter-chip ${statusFilter === val ? 'active' : ''}`} onClick={() => setStatusFilter(val as QuotationStatus)}>
            {cfg.label}
          </button>
        ))}
      </div>

      {/* Quotations Table */}
      <div className="data-table-container">
        <table className="data-table data-table-clickable">
          <thead>
            <tr>
              <th>Number</th>
              <th>Customer</th>
              <th>Items</th>
              <th>Total</th>
              <th>Status</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredQuotations.map((q) => (
              <tr key={q.id}>
                <td style={{ fontWeight: 600, color: 'var(--accent-primary)' }}>{q.quotationNumber}</td>
                <td>{q.customerName}</td>
                <td>{q.items.length} items</td>
                <td style={{ fontWeight: 600 }}>₹{q.grandTotal.toLocaleString('en-IN')}</td>
                <td><span className={`badge ${STATUS_CONFIG[q.status].badge}`}>{STATUS_CONFIG[q.status].label}</span></td>
                <td className="text-sm text-secondary">
                  {new Date(q.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                </td>
                <td>
                  <div className="flex gap-1">
                    <Link href={`/quotations/${q.id}`} className="btn btn-ghost btn-sm">View</Link>
                    {q.status === QuotationStatus.ACCEPTED && (
                      <Link
                        href={`/invoices/new?fromQuotation=${q.id}`}
                        className="btn btn-ghost btn-sm"
                        style={{ color: 'var(--accent-secondary)' }}
                      >
                        <ArrowRight size={14} /> Invoice
                      </Link>
                    )}
                    <button className="btn btn-ghost btn-sm" style={{ color: 'var(--accent-danger)' }}
                      onClick={() => handleDelete(q.id)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
            {filteredQuotations.length === 0 && (
              <tr>
                <td colSpan={7}>
                  <div className="empty-state">
                    <div className="empty-state-icon"><FileText size={28} /></div>
                    <h3 className="empty-state-title">No quotations yet</h3>
                    <p className="empty-state-description">Create your first quotation to send to a customer.</p>
                    <Link href="/quotations/new" className="btn btn-primary"><Plus size={16} /> New Quotation</Link>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
