'use client';

import React, { useState } from 'react';
import { useCustomers } from '@/hooks/useCustomers';
import { useToast } from '@/contexts/ToastContext';
import { Plus, Search, X, Phone, Mail, Building2, MapPin, FileText, Receipt } from 'lucide-react';
import type { Customer, CustomerFormData } from '@/types';
import Link from 'next/link';

const emptyCustomer: CustomerFormData = {
  name: '',
  phone: '',
  email: '',
  businessName: '',
  address: '',
  gstin: '',
  notes: '',
};

export default function CustomersPage() {
  const { customers, loading, addCustomer, editCustomer, removeCustomer } = useCustomers();
  const { showToast } = useToast();
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [formData, setFormData] = useState<CustomerFormData>(emptyCustomer);

  const filteredCustomers = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search) ||
      c.businessName?.toLowerCase().includes(search.toLowerCase())
  );

  const openAddForm = () => {
    setEditingCustomer(null);
    setFormData(emptyCustomer);
    setShowForm(true);
  };

  const openEditForm = (customer: Customer) => {
    setEditingCustomer(customer);
    setFormData({
      name: customer.name,
      phone: customer.phone,
      email: customer.email,
      businessName: customer.businessName,
      address: customer.address,
      gstin: customer.gstin,
      notes: customer.notes,
    });
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Submitting customer form...', formData);
    if (!formData.name || !formData.phone) {
      showToast('error', 'Name and phone are required');
      return;
    }
    try {
      if (editingCustomer) {
        console.log('Editing customer:', editingCustomer.id);
        await editCustomer(editingCustomer.id, formData);
        showToast('success', 'Customer updated');
      } else {
        console.log('Adding new customer...');
        await addCustomer(formData);
        console.log('Customer added successfully!');
        showToast('success', 'Customer added');
      }
      setShowForm(false);
    } catch (error) {
      console.error('Error saving customer:', error);
      showToast('error', 'Failed to save customer');
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Delete this customer?')) {
      try {
        await removeCustomer(id);
        showToast('success', 'Customer deleted');
      } catch {
        showToast('error', 'Failed to delete');
      }
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="skeleton" style={{ height: 48, marginBottom: 'var(--space-4)' }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 'var(--space-4)' }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 180 }} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h2 className="page-title">Customers</h2>
          <p className="page-description">{customers.length} total customers</p>
        </div>
        <div className="page-actions">
          <div className="search-input-wrapper">
            <Search size={16} className="search-icon" />
            <input className="search-input" placeholder="Search customers..." value={search} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <button className="btn btn-primary" onClick={openAddForm}>
            <Plus size={16} /> Add Customer
          </button>
        </div>
      </div>

      {/* Customer Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 'var(--space-4)' }} className="stagger-children">
        {filteredCustomers.map((customer) => (
          <div key={customer.id} className="card card-interactive" onClick={() => openEditForm(customer)}>
            <div className="flex items-center justify-between" style={{ marginBottom: 'var(--space-3)' }}>
              <div>
                <div style={{ fontWeight: 600, fontSize: 'var(--text-md)' }}>{customer.name}</div>
                {customer.businessName && (
                  <div className="flex items-center gap-1 text-xs text-secondary" style={{ marginTop: 2 }}>
                    <Building2 size={12} /> {customer.businessName}
                  </div>
                )}
              </div>
              <div className="header-avatar" style={{ width: 40, height: 40, fontSize: 'var(--text-sm)' }}>
                {customer.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)}
              </div>
            </div>

            <div className="flex flex-col gap-1" style={{ marginBottom: 'var(--space-3)' }}>
              <div className="flex items-center gap-2 text-sm text-secondary">
                <Phone size={14} /> {customer.phone}
              </div>
              {customer.email && (
                <div className="flex items-center gap-2 text-sm text-secondary">
                  <Mail size={14} /> {customer.email}
                </div>
              )}
              {customer.address && (
                <div className="flex items-center gap-2 text-sm text-secondary">
                  <MapPin size={14} /> <span className="truncate">{customer.address}</span>
                </div>
              )}
            </div>

            <div style={{ borderTop: '1px solid var(--border-primary)', paddingTop: 'var(--space-3)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <div className="text-xs text-tertiary">Total Revenue</div>
                <div style={{ color: 'var(--accent-secondary)', fontWeight: 600 }}>₹{customer.totalRevenue.toLocaleString('en-IN')}</div>
              </div>
              <div className="flex gap-2">
                <Link href={`/quotations/new?customerId=${customer.id}&customerName=${encodeURIComponent(customer.name)}`}
                  className="btn btn-ghost btn-sm" onClick={(e) => e.stopPropagation()}>
                  <FileText size={14} /> Quote
                </Link>
                <Link href={`/invoices/new?customerId=${customer.id}&customerName=${encodeURIComponent(customer.name)}`}
                  className="btn btn-ghost btn-sm" onClick={(e) => e.stopPropagation()}>
                  <Receipt size={14} /> Invoice
                </Link>
              </div>
            </div>
          </div>
        ))}

        {filteredCustomers.length === 0 && (
          <div className="empty-state" style={{ gridColumn: '1 / -1' }}>
            <div className="empty-state-icon"><Building2 size={28} /></div>
            <h3 className="empty-state-title">No customers yet</h3>
            <p className="empty-state-description">Add your first customer or convert a lead to get started.</p>
            <button className="btn btn-primary" onClick={openAddForm}><Plus size={16} /> Add Customer</button>
          </div>
        )}
      </div>

      {/* Add/Edit Customer Modal */}
      {showForm && (
        <div className="modal-backdrop" onClick={() => setShowForm(false)}>
          <div className="modal modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{editingCustomer ? 'Edit Customer' : 'Add New Customer'}</h2>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowForm(false)}><X size={18} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-grid">
                  <div className="input-group">
                    <label className="input-label">Name <span className="required">*</span></label>
                    <input className="input" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder="Customer name" />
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
                  <div className="input-group form-full">
                    <label className="input-label">Address</label>
                    <textarea className="input textarea" value={formData.address || ''} onChange={(e) => setFormData({ ...formData, address: e.target.value })} placeholder="Full address" />
                  </div>
                  <div className="input-group">
                    <label className="input-label">GSTIN</label>
                    <input className="input" value={formData.gstin || ''} onChange={(e) => setFormData({ ...formData, gstin: e.target.value })} placeholder="22XXXXX1234X1Z5" />
                  </div>
                  <div className="input-group form-full">
                    <label className="input-label">Notes</label>
                    <textarea className="input textarea" value={formData.notes || ''} onChange={(e) => setFormData({ ...formData, notes: e.target.value })} placeholder="Notes..." />
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editingCustomer ? 'Update' : 'Add Customer'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
