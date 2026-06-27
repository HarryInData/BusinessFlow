'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuotations } from '@/hooks/useQuotations';
import { useToast } from '@/contexts/ToastContext';
import { ArrowLeft, Edit, Share2, ArrowRight, FileText } from 'lucide-react';
import { QuotationStatus } from '@/types';
import type { Quotation } from '@/types';
import Link from 'next/link';
import { shareOnWhatsApp, generateQuotationMessage } from '@/lib/whatsapp';

const STATUS_CONFIG: Record<QuotationStatus, { label: string; badge: string }> = {
  [QuotationStatus.DRAFT]: { label: 'Draft', badge: 'badge-neutral' },
  [QuotationStatus.SENT]: { label: 'Sent', badge: 'badge-info' },
  [QuotationStatus.ACCEPTED]: { label: 'Accepted', badge: 'badge-success' },
  [QuotationStatus.REJECTED]: { label: 'Rejected', badge: 'badge-danger' },
  [QuotationStatus.EXPIRED]: { label: 'Expired', badge: 'badge-warning' },
};

export default function QuotationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { getQuotation, editQuotation } = useQuotations();
  const { showToast } = useToast();
  const [quotation, setQuotation] = useState<Quotation | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const data = await getQuotation(params.id as string);
      setQuotation(data);
      setLoading(false);
    }
    load();
  }, [params.id, getQuotation]);

  const handleStatusUpdate = async (status: QuotationStatus) => {
    if (!quotation) return;
    try {
      await editQuotation(quotation.id, { status });
      setQuotation({ ...quotation, status });
      showToast('success', `Status updated to ${STATUS_CONFIG[status].label}`);
    } catch {
      showToast('error', 'Failed to update status');
    }
  };

  if (loading) {
    return <div className="page-container"><div className="skeleton" style={{ height: 400 }} /></div>;
  }

  if (!quotation) {
    return (
      <div className="page-container">
        <div className="empty-state">
          <h3 className="empty-state-title">Quotation not found</h3>
          <Link href="/quotations" className="btn btn-primary">Back to Quotations</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <button className="btn btn-ghost" onClick={() => router.back()} style={{ marginBottom: 'var(--space-4)' }}>
        <ArrowLeft size={16} /> Back
      </button>

      <div className="detail-header">
        <div>
          <div className="detail-title">{quotation.quotationNumber}</div>
          <div className="detail-meta">
            <div className="detail-meta-item">
              <span className={`badge ${STATUS_CONFIG[quotation.status].badge}`}>
                {STATUS_CONFIG[quotation.status].label}
              </span>
            </div>
            <div className="detail-meta-item">Customer: {quotation.customerName}</div>
            <div className="detail-meta-item">
              {new Date(quotation.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
            </div>
          </div>
        </div>
        <div className="flex gap-2">
          {quotation.status === QuotationStatus.DRAFT && (
            <button className="btn btn-secondary" onClick={() => handleStatusUpdate(QuotationStatus.SENT)}>
              Mark as Sent
            </button>
          )}
          {quotation.status === QuotationStatus.SENT && (
            <>
              <button className="btn btn-success" onClick={() => handleStatusUpdate(QuotationStatus.ACCEPTED)}>Accept</button>
              <button className="btn btn-danger" onClick={() => handleStatusUpdate(QuotationStatus.REJECTED)}>Reject</button>
            </>
          )}
          {quotation.status === QuotationStatus.ACCEPTED && (
            <Link href={`/invoices/new?fromQuotation=${quotation.id}`} className="btn btn-primary">
              <ArrowRight size={16} /> Convert to Invoice
            </Link>
          )}
          <button className="btn btn-secondary" onClick={() => {
            const msg = generateQuotationMessage(quotation.customerName, quotation.quotationNumber, quotation.grandTotal);
            shareOnWhatsApp('', msg);
          }}>
            <Share2 size={16} /> WhatsApp
          </button>
        </div>
      </div>

      {/* Line Items */}
      <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
        <h3 className="detail-section-title"><FileText size={18} /> Line Items</h3>
        <div className="data-table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Description</th>
                <th>Qty</th>
                <th>Unit Price</th>
                <th>Tax</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {quotation.items.map((item, i) => (
                <tr key={item.id}>
                  <td>{i + 1}</td>
                  <td>{item.description}</td>
                  <td>{item.quantity}</td>
                  <td>₹{item.unitPrice.toLocaleString('en-IN')}</td>
                  <td>{item.taxRate}%</td>
                  <td style={{ fontWeight: 600 }}>₹{item.total.toLocaleString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="totals-summary">
          <div className="totals-row"><span>Subtotal</span><span>₹{quotation.subtotal.toLocaleString('en-IN')}</span></div>
          <div className="totals-row"><span>Tax</span><span>₹{quotation.taxTotal.toLocaleString('en-IN')}</span></div>
          <div className="totals-row grand-total"><span>Grand Total</span><span>₹{quotation.grandTotal.toLocaleString('en-IN')}</span></div>
        </div>
      </div>

      {quotation.termsAndConditions && (
        <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
          <h3 className="detail-section-title">Terms & Conditions</h3>
          <p className="text-sm text-secondary" style={{ whiteSpace: 'pre-wrap' }}>{quotation.termsAndConditions}</p>
        </div>
      )}

      {quotation.notes && (
        <div className="card">
          <h3 className="detail-section-title">Notes</h3>
          <p className="text-sm text-secondary" style={{ whiteSpace: 'pre-wrap' }}>{quotation.notes}</p>
        </div>
      )}
    </div>
  );
}
