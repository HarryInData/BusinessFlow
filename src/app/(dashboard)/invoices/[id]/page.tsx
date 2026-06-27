'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useInvoices } from '@/hooks/useInvoices';
import { usePayments } from '@/hooks/usePayments';
import { useToast } from '@/contexts/ToastContext';
import { ArrowLeft, Share2, CreditCard, X, Receipt } from 'lucide-react';
import { InvoiceStatus, PaymentType } from '@/types';
import type { Invoice, PaymentFormData, BusinessProfile, Customer } from '@/types';
import Link from 'next/link';
import { shareOnWhatsApp, generateInvoiceMessage } from '@/lib/whatsapp';
import { useAuth } from '@/contexts/AuthContext';
import { getDocument } from '@/lib/firestore';
import dynamic from 'next/dynamic';

const InvoiceDownloadButton = dynamic(
  () => import('@/components/InvoiceDownloadButton'),
  { ssr: false }
);

const STATUS_CONFIG: Record<InvoiceStatus, { label: string; badge: string }> = {
  [InvoiceStatus.DRAFT]: { label: 'Draft', badge: 'badge-neutral' },
  [InvoiceStatus.SENT]: { label: 'Sent', badge: 'badge-info' },
  [InvoiceStatus.PARTIALLY_PAID]: { label: 'Partial', badge: 'badge-warning' },
  [InvoiceStatus.PAID]: { label: 'Paid', badge: 'badge-success' },
  [InvoiceStatus.OVERDUE]: { label: 'Overdue', badge: 'badge-danger' },
  [InvoiceStatus.CANCELLED]: { label: 'Cancelled', badge: 'badge-neutral' },
};

export default function InvoiceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { currentUser } = useAuth();
  const { getInvoice, editInvoice } = useInvoices();
  const { addPayment, payments } = usePayments();
  const { showToast } = useToast();
  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<BusinessProfile | null>(null);
  const [customer, setCustomer] = useState<Customer | null>(null);
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState(0);
  const [paymentType, setPaymentType] = useState<PaymentType>(PaymentType.BANK_TRANSFER);
  const [paymentRef, setPaymentRef] = useState('');
  const [paymentDate, setPaymentDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    async function load() {
      if (!currentUser) return;
      try {
        const data = await getInvoice(params.id as string);
        setInvoice(data);
        if (data) {
          setPaymentAmount(data.amountDue);
          
          // Load business profile settings
          const profData = await getDocument<BusinessProfile>('users', currentUser.uid);
          setProfile(profData);

          // Load customer GST/Address info
          const custData = await getDocument<Customer>(`users/${currentUser.uid}/customers`, data.customerId);
          setCustomer(custData);
        }
      } catch (error) {
        console.error('Failed to load invoice details:', error);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [params.id, getInvoice, currentUser]);

  const invoicePayments = payments.filter((p) => p.invoiceId === params.id);

  const handleStatusUpdate = async (status: InvoiceStatus) => {
    if (!invoice) return;
    try {
      await editInvoice(invoice.id, { status });
      setInvoice({ ...invoice, status });
      showToast('success', `Status updated to ${STATUS_CONFIG[status].label}`);
    } catch { showToast('error', 'Failed to update status'); }
  };

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!invoice || paymentAmount <= 0) {
      showToast('error', 'Enter a valid payment amount');
      return;
    }
    if (paymentAmount > invoice.amountDue) {
      showToast('error', 'Payment exceeds amount due');
      return;
    }
    try {
      await addPayment({
        invoiceId: invoice.id,
        invoiceNumber: invoice.invoiceNumber,
        customerId: invoice.customerId,
        customerName: invoice.customerName,
        amount: paymentAmount,
        paymentType,
        reference: paymentRef,
        paymentDate,
      });

      const newAmountPaid = invoice.amountPaid + paymentAmount;
      const newAmountDue = invoice.grandTotal - newAmountPaid;
      const newStatus = newAmountDue <= 0 ? InvoiceStatus.PAID : InvoiceStatus.PARTIALLY_PAID;

      await editInvoice(invoice.id, {
        amountPaid: newAmountPaid,
        amountDue: newAmountDue,
        status: newStatus,
      });

      setInvoice({ ...invoice, amountPaid: newAmountPaid, amountDue: newAmountDue, status: newStatus });
      setShowPaymentForm(false);
      showToast('success', 'Payment recorded!');
    } catch { showToast('error', 'Failed to record payment'); }
  };

  if (loading) return <div className="page-container"><div className="skeleton" style={{ height: 400 }} /></div>;

  if (!invoice) {
    return <div className="page-container"><div className="empty-state"><h3 className="empty-state-title">Invoice not found</h3><Link href="/invoices" className="btn btn-primary">Back to Invoices</Link></div></div>;
  }

  return (
    <div className="page-container">
      <button className="btn btn-ghost" onClick={() => router.back()} style={{ marginBottom: 'var(--space-4)' }}>
        <ArrowLeft size={16} /> Back
      </button>

      <div className="detail-header">
        <div>
          <div className="detail-title">{invoice.invoiceNumber}</div>
          <div className="detail-meta">
            <span className={`badge ${STATUS_CONFIG[invoice.status].badge}`}>{STATUS_CONFIG[invoice.status].label}</span>
            <div className="detail-meta-item">Customer: {invoice.customerName}</div>
            <div className="detail-meta-item">Due: {new Date(invoice.dueDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
          </div>
        </div>
        <div className="flex gap-2">
          {invoice.status === InvoiceStatus.DRAFT && (
            <button className="btn btn-secondary" onClick={() => handleStatusUpdate(InvoiceStatus.SENT)}>Mark as Sent</button>
          )}
          {invoice.amountDue > 0 && (
            <button className="btn btn-primary" onClick={() => setShowPaymentForm(true)}>
              <CreditCard size={16} /> Record Payment
            </button>
          )}
          {profile && (
            <InvoiceDownloadButton
              invoice={invoice}
              profile={profile}
              customer={customer || undefined}
            />
          )}
          <button className="btn btn-secondary" onClick={() => {
            const msg = generateInvoiceMessage(invoice.customerName, invoice.invoiceNumber, invoice.grandTotal, invoice.dueDate);
            shareOnWhatsApp('', msg);
          }}>
            <Share2 size={16} /> WhatsApp
          </button>
        </div>
      </div>

      {/* Payment Progress */}
      <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
        <div className="flex justify-between items-center" style={{ marginBottom: 'var(--space-3)' }}>
          <span className="text-sm text-secondary">Payment Progress</span>
          <span className="text-sm font-semibold">
            ₹{invoice.amountPaid.toLocaleString('en-IN')} / ₹{invoice.grandTotal.toLocaleString('en-IN')}
          </span>
        </div>
        <div style={{ width: '100%', height: 8, background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-full)', overflow: 'hidden' }}>
          <div style={{
            width: `${Math.min(100, (invoice.amountPaid / invoice.grandTotal) * 100)}%`,
            height: '100%',
            background: invoice.amountPaid >= invoice.grandTotal ? 'var(--accent-secondary)' : 'var(--gradient-primary)',
            borderRadius: 'var(--radius-full)',
            transition: 'width 0.5s ease',
          }} />
        </div>
        <div className="flex justify-between mt-2">
          <span className="text-xs text-tertiary">Paid: ₹{invoice.amountPaid.toLocaleString('en-IN')}</span>
          <span className="text-xs" style={{ color: invoice.amountDue > 0 ? 'var(--accent-warning)' : 'var(--accent-secondary)' }}>
            Due: ₹{invoice.amountDue.toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      {/* Line Items */}
      <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
        <h3 className="detail-section-title"><Receipt size={18} /> Line Items</h3>
        <div className="data-table-container">
          <table className="data-table">
            <thead><tr><th>#</th><th>Description</th><th>Qty</th><th>Unit Price</th><th>Tax</th><th>Total</th></tr></thead>
            <tbody>
              {invoice.items.map((item, i) => (
                <tr key={item.id}><td>{i + 1}</td><td>{item.description}</td><td>{item.quantity}</td><td>₹{item.unitPrice.toLocaleString('en-IN')}</td><td>{item.taxRate}%</td><td style={{ fontWeight: 600 }}>₹{item.total.toLocaleString('en-IN')}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="totals-summary">
          <div className="totals-row"><span>Subtotal</span><span>₹{invoice.subtotal.toLocaleString('en-IN')}</span></div>
          <div className="totals-row"><span>Tax</span><span>₹{invoice.taxTotal.toLocaleString('en-IN')}</span></div>
          <div className="totals-row grand-total"><span>Grand Total</span><span>₹{invoice.grandTotal.toLocaleString('en-IN')}</span></div>
        </div>
      </div>

      {/* Payment History */}
      {invoicePayments.length > 0 && (
        <div className="card">
          <h3 className="detail-section-title"><CreditCard size={18} /> Payment History</h3>
          <div className="data-table-container">
            <table className="data-table">
              <thead><tr><th>Date</th><th>Amount</th><th>Method</th><th>Reference</th></tr></thead>
              <tbody>
                {invoicePayments.map((p) => (
                  <tr key={p.id}>
                    <td>{new Date(p.paymentDate).toLocaleDateString('en-IN')}</td>
                    <td style={{ fontWeight: 600, color: 'var(--accent-secondary)' }}>₹{p.amount.toLocaleString('en-IN')}</td>
                    <td className="badge badge-neutral">{p.paymentType.replace(/_/g, ' ')}</td>
                    <td className="text-sm text-secondary">{p.reference || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Record Payment Modal */}
      {showPaymentForm && (
        <div className="modal-backdrop" onClick={() => setShowPaymentForm(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Record Payment</h2>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowPaymentForm(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleRecordPayment}>
              <div className="modal-body">
                <div style={{ marginBottom: 'var(--space-4)', padding: 'var(--space-3)', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)' }}>
                  <div className="text-sm text-secondary">Amount Due</div>
                  <div style={{ fontSize: 'var(--text-xl)', fontWeight: 700, color: 'var(--accent-warning)' }}>₹{invoice.amountDue.toLocaleString('en-IN')}</div>
                </div>
                <div className="form-grid">
                  <div className="input-group">
                    <label className="input-label">Amount <span className="required">*</span></label>
                    <input className="input" type="number" min="1" max={invoice.amountDue} value={paymentAmount} onChange={(e) => setPaymentAmount(Number(e.target.value))} />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Payment Method</label>
                    <select className="input select" value={paymentType} onChange={(e) => setPaymentType(e.target.value as PaymentType)}>
                      {Object.values(PaymentType).map((t) => <option key={t} value={t}>{t.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}</option>)}
                    </select>
                  </div>
                  <div className="input-group">
                    <label className="input-label">Payment Date</label>
                    <input className="input" type="date" value={paymentDate} onChange={(e) => setPaymentDate(e.target.value)} />
                  </div>
                  <div className="input-group">
                    <label className="input-label">Reference</label>
                    <input className="input" value={paymentRef} onChange={(e) => setPaymentRef(e.target.value)} placeholder="Transaction ID, cheque no." />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowPaymentForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary"><CreditCard size={16} /> Record Payment</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
