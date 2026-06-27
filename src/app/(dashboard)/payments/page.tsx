'use client';

import React, { useState } from 'react';
import { usePayments } from '@/hooks/usePayments';
import { useToast } from '@/contexts/ToastContext';
import { Search, CreditCard, TrendingUp, Clock } from 'lucide-react';
import Link from 'next/link';

export default function PaymentsPage() {
  const { payments, loading } = usePayments();
  const { showToast } = useToast();
  const [search, setSearch] = useState('');

  const filteredPayments = payments.filter(
    (p) =>
      p.invoiceNumber.toLowerCase().includes(search.toLowerCase()) ||
      p.customerName.toLowerCase().includes(search.toLowerCase()) ||
      p.reference?.toLowerCase().includes(search.toLowerCase())
  );

  const totalCollected = payments.reduce((s, p) => s + p.amount, 0);
  const thisMonth = payments.filter((p) => {
    const d = new Date(p.paymentDate);
    const now = new Date();
    return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
  }).reduce((s, p) => s + p.amount, 0);

  if (loading) {
    return <div className="page-container"><div className="skeleton" style={{ height: 400 }} /></div>;
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h2 className="page-title">Payments</h2>
          <p className="page-description">{payments.length} total payments recorded</p>
        </div>
        <div className="page-actions">
          <div className="search-input-wrapper">
            <Search size={16} className="search-icon" />
            <input className="search-input" placeholder="Search payments..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="metrics-grid" style={{ marginBottom: 'var(--space-6)' }}>
        <div className="stat-card" style={{ '--stat-gradient': 'var(--gradient-secondary)' } as React.CSSProperties}>
          <div className="stat-card-header">
            <span className="stat-card-label">Total Collected</span>
            <div className="stat-card-icon" style={{ background: 'var(--accent-secondary-subtle)', color: 'var(--accent-secondary)' }}>
              <TrendingUp size={20} />
            </div>
          </div>
          <div className="stat-card-value" style={{ color: 'var(--accent-secondary)' }}>₹{totalCollected.toLocaleString('en-IN')}</div>
        </div>
        <div className="stat-card" style={{ '--stat-gradient': 'var(--gradient-primary)' } as React.CSSProperties}>
          <div className="stat-card-header">
            <span className="stat-card-label">This Month</span>
            <div className="stat-card-icon">
              <Clock size={20} />
            </div>
          </div>
          <div className="stat-card-value">₹{thisMonth.toLocaleString('en-IN')}</div>
        </div>
        <div className="stat-card" style={{ '--stat-gradient': 'var(--gradient-warning)' } as React.CSSProperties}>
          <div className="stat-card-header">
            <span className="stat-card-label">Transactions</span>
            <div className="stat-card-icon" style={{ background: 'var(--accent-warning-subtle)', color: 'var(--accent-warning)' }}>
              <CreditCard size={20} />
            </div>
          </div>
          <div className="stat-card-value">{payments.length}</div>
        </div>
      </div>

      {/* Payments Table */}
      <div className="data-table-container">
        <table className="data-table">
          <thead>
            <tr>
              <th>Date</th>
              <th>Invoice</th>
              <th>Customer</th>
              <th>Amount</th>
              <th>Method</th>
              <th>Reference</th>
            </tr>
          </thead>
          <tbody>
            {filteredPayments.map((p) => (
              <tr key={p.id}>
                <td>{new Date(p.paymentDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</td>
                <td>
                  <Link href={`/invoices/${p.invoiceId}`} style={{ color: 'var(--accent-primary)', fontWeight: 500 }}>
                    {p.invoiceNumber}
                  </Link>
                </td>
                <td>{p.customerName}</td>
                <td style={{ fontWeight: 600, color: 'var(--accent-secondary)' }}>₹{p.amount.toLocaleString('en-IN')}</td>
                <td><span className="badge badge-neutral">{p.paymentType.replace(/_/g, ' ')}</span></td>
                <td className="text-sm text-secondary">{p.reference || '—'}</td>
              </tr>
            ))}
            {filteredPayments.length === 0 && (
              <tr><td colSpan={6}>
                <div className="empty-state">
                  <div className="empty-state-icon"><CreditCard size={28} /></div>
                  <h3 className="empty-state-title">No payments recorded</h3>
                  <p className="empty-state-description">Record payments from invoice detail pages.</p>
                  <Link href="/invoices" className="btn btn-primary">Go to Invoices</Link>
                </div>
              </td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
