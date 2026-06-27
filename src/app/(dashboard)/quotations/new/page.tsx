'use client';

import React, { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useQuotations } from '@/hooks/useQuotations';
import { useCustomers } from '@/hooks/useCustomers';
import { useToast } from '@/contexts/ToastContext';
import { Plus, Trash2, Save } from 'lucide-react';
import { QuotationStatus } from '@/types';
import type { LineItem } from '@/types';

function createEmptyLineItem(): LineItem {
  return {
    id: Date.now().toString() + Math.random().toString(36).substr(2, 5),
    description: '',
    quantity: 1,
    unitPrice: 0,
    taxRate: 18,
    amount: 0,
    taxAmount: 0,
    total: 0,
  };
}

function recalcItem(item: LineItem): LineItem {
  const amount = item.quantity * item.unitPrice;
  const taxAmount = amount * item.taxRate / 100;
  return { ...item, amount, taxAmount, total: amount + taxAmount };
}

export default function NewQuotationPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { addQuotation } = useQuotations();
  const { customers } = useCustomers();
  const { showToast } = useToast();

  const [customerId, setCustomerId] = useState(searchParams.get('customerId') || '');
  const [customerName, setCustomerName] = useState(searchParams.get('customerName') || '');
  const [items, setItems] = useState<LineItem[]>([createEmptyLineItem()]);
  const [validUntil, setValidUntil] = useState('');
  const [terms, setTerms] = useState('');
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);

  const subtotal = items.reduce((s, i) => s + i.amount, 0);
  const taxTotal = items.reduce((s, i) => s + i.taxAmount, 0);
  const grandTotal = subtotal + taxTotal;

  const updateItem = (index: number, field: keyof LineItem, value: string | number) => {
    setItems((prev) => {
      const updated = [...prev];
      updated[index] = recalcItem({ ...updated[index], [field]: value });
      return updated;
    });
  };

  const addItem = () => setItems((prev) => [...prev, createEmptyLineItem()]);

  const removeItem = (index: number) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleCustomerSelect = (id: string) => {
    setCustomerId(id);
    const customer = customers.find((c) => c.id === id);
    setCustomerName(customer?.name || '');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Submitting quotation form...', { customerId, customerName, items, subtotal, taxTotal, grandTotal, validUntil, terms, notes });
    if (!customerId || !customerName) {
      showToast('error', 'Please select a customer');
      return;
    }
    if (items.some((i) => !i.description)) {
      showToast('error', 'All items need a description');
      return;
    }
    setSaving(true);
    try {
      const quotationNumber = `QT-${Date.now().toString().slice(-6)}`;
      console.log('Generating quotation number:', quotationNumber);
      await addQuotation({
        customerId,
        customerName,
        items,
        subtotal,
        taxTotal,
        grandTotal,
        status: QuotationStatus.DRAFT,
        validUntil,
        termsAndConditions: terms,
        notes,
        quotationNumber,
      });
      console.log('Quotation created successfully!');
      showToast('success', 'Quotation created!');
      router.push('/quotations');
    } catch (error) {
      console.error('Error creating quotation:', error);
      showToast('error', 'Failed to create quotation');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h2 className="page-title">New Quotation</h2>
          <p className="page-description">Create a quotation for your customer</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
          <h3 style={{ fontSize: 'var(--text-md)', fontWeight: 600, marginBottom: 'var(--space-4)' }}>Customer Details</h3>
          <div className="form-grid">
            <div className="input-group">
              <label className="input-label">Customer <span className="required">*</span></label>
              <select className="input select" value={customerId} onChange={(e) => handleCustomerSelect(e.target.value)}>
                <option value="">Select a customer</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}{c.businessName ? ` (${c.businessName})` : ''}</option>
                ))}
              </select>
            </div>
            <div className="input-group">
              <label className="input-label">Valid Until</label>
              <input className="input" type="date" value={validUntil} onChange={(e) => setValidUntil(e.target.value)} />
            </div>
          </div>
        </div>

        {/* Line Items */}
        <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
          <h3 style={{ fontSize: 'var(--text-md)', fontWeight: 600, marginBottom: 'var(--space-4)' }}>Line Items</h3>
          <div className="line-items">
            <table>
              <thead>
                <tr>
                  <th style={{ width: '35%' }}>Description</th>
                  <th>Qty</th>
                  <th>Unit Price</th>
                  <th>Tax %</th>
                  <th>Amount</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, index) => (
                  <tr key={item.id}>
                    <td>
                      <input className="line-input" value={item.description} onChange={(e) => updateItem(index, 'description', e.target.value)} placeholder="Item description" />
                    </td>
                    <td>
                      <input className="line-input line-input-sm" type="number" min="1" value={item.quantity} onChange={(e) => updateItem(index, 'quantity', Number(e.target.value))} />
                    </td>
                    <td>
                      <input className="line-input line-input-sm" type="number" min="0" value={item.unitPrice} onChange={(e) => updateItem(index, 'unitPrice', Number(e.target.value))} />
                    </td>
                    <td>
                      <input className="line-input line-input-sm" type="number" min="0" max="100" value={item.taxRate} onChange={(e) => updateItem(index, 'taxRate', Number(e.target.value))} />
                    </td>
                    <td style={{ fontWeight: 500, whiteSpace: 'nowrap' }}>₹{item.total.toLocaleString('en-IN')}</td>
                    <td>
                      <button type="button" className="btn btn-ghost btn-icon btn-sm" onClick={() => removeItem(index)} disabled={items.length <= 1}>
                        <Trash2 size={14} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <button type="button" className="btn btn-secondary btn-sm" onClick={addItem} style={{ marginTop: 'var(--space-3)' }}>
            <Plus size={14} /> Add Item
          </button>

          <div className="totals-summary">
            <div className="totals-row">
              <span>Subtotal</span>
              <span>₹{subtotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="totals-row">
              <span>Tax</span>
              <span>₹{taxTotal.toLocaleString('en-IN')}</span>
            </div>
            <div className="totals-row grand-total">
              <span>Grand Total</span>
              <span>₹{grandTotal.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        {/* Terms & Notes */}
        <div className="card" style={{ marginBottom: 'var(--space-6)' }}>
          <div className="form-grid">
            <div className="input-group form-full">
              <label className="input-label">Terms & Conditions</label>
              <textarea className="input textarea" value={terms} onChange={(e) => setTerms(e.target.value)} placeholder="Payment terms, delivery terms, etc." rows={3} />
            </div>
            <div className="input-group form-full">
              <label className="input-label">Notes</label>
              <textarea className="input textarea" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Additional notes..." rows={2} />
            </div>
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={() => router.push('/quotations')}>Cancel</button>
          <button type="submit" className="btn btn-primary btn-lg" disabled={saving}>
            {saving ? <div className="spinner spinner-sm" /> : <Save size={18} />}
            {saving ? 'Saving...' : 'Save Quotation'}
          </button>
        </div>
      </form>
    </div>
  );
}
