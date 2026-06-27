'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { getDocument, setDocument } from '@/lib/firestore';
import { Save, Building2, CreditCard, FileText, Settings as SettingsIcon, Upload, X } from 'lucide-react';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '@/lib/firebase';
import type { BusinessProfile } from '@/types';

const defaultProfile: BusinessProfile = {
  businessName: '',
  address: '',
  phone: '',
  email: '',
  website: '',
  gstin: '',
  pan: '',
  bankName: '',
  bankAccountNumber: '',
  bankIfsc: '',
  bankBranch: '',
  upiId: '',
  defaultTerms: 'Payment due within 30 days of invoice date.\nAll prices are inclusive of applicable taxes unless stated otherwise.',
  quotationPrefix: 'QT',
  invoicePrefix: 'INV',
  nextQuotationNumber: 1,
  nextInvoiceNumber: 1,
  currency: 'INR',
  currencySymbol: '₹',
};

export default function SettingsPage() {
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const [profile, setProfile] = useState<BusinessProfile>(defaultProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<'business' | 'bank' | 'preferences'>('business');
  const [uploading, setUploading] = useState(false);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !currentUser) return;

    setUploading(true);
    try {
      const fileRef = ref(storage, `users/${currentUser.uid}/logos/profile_logo`);
      await uploadBytes(fileRef, file);
      const downloadUrl = await getDownloadURL(fileRef);
      setProfile((prev) => ({ ...prev, logoUrl: downloadUrl }));
      showToast('success', 'Logo uploaded successfully!');
    } catch (error) {
      console.error('Failed to upload logo:', error);
      showToast('error', 'Failed to upload logo');
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveLogo = () => {
    setProfile((prev) => ({ ...prev, logoUrl: '' }));
    showToast('info', 'Logo removed');
  };

  useEffect(() => {
    async function load() {
      if (!currentUser) return;
      try {
        const data = await getDocument<BusinessProfile>('users', currentUser.uid);
        if (data) {
          setProfile({ ...defaultProfile, ...data });
        }
      } catch (error) {
        console.error('Failed to load profile:', error);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [currentUser]);

  const handleSave = async () => {
    if (!currentUser) return;
    setSaving(true);
    try {
      await setDocument('users', currentUser.uid, profile);
      showToast('success', 'Settings saved!');
    } catch (error) {
      console.error('Failed to save settings:', error);
      showToast('error', 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="page-container">{Array.from({ length: 4 }).map((_, i) => (
      <div key={i} className="skeleton" style={{ height: 60, marginBottom: 'var(--space-3)' }} />
    ))}</div>;
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h2 className="page-title">Settings</h2>
          <p className="page-description">Manage your business profile and preferences</p>
        </div>
        <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
          {saving ? <div className="spinner spinner-sm" /> : <Save size={16} />}
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </div>

      {/* Tabs */}
      <div className="tabs" style={{ marginBottom: 'var(--space-6)' }}>
        <button className={`tab ${activeTab === 'business' ? 'active' : ''}`} onClick={() => setActiveTab('business')}>
          <Building2 size={16} style={{ marginRight: 'var(--space-2)', display: 'inline' }} /> Business Info
        </button>
        <button className={`tab ${activeTab === 'bank' ? 'active' : ''}`} onClick={() => setActiveTab('bank')}>
          <CreditCard size={16} style={{ marginRight: 'var(--space-2)', display: 'inline' }} /> Bank Details
        </button>
        <button className={`tab ${activeTab === 'preferences' ? 'active' : ''}`} onClick={() => setActiveTab('preferences')}>
          <SettingsIcon size={16} style={{ marginRight: 'var(--space-2)', display: 'inline' }} /> Preferences
        </button>
      </div>

      {/* Business Info */}
      {activeTab === 'business' && (
        <div className="card animate-fadeIn">
          <h3 style={{ fontSize: 'var(--text-md)', fontWeight: 600, marginBottom: 'var(--space-5)' }}>Business Information</h3>
          <div className="form-grid">
            {/* Logo Upload Section */}
            <div className="input-group form-full" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', marginBottom: 'var(--space-4)' }}>
              <div className="logo-preview-container" style={{ position: 'relative', width: 80, height: 80, borderRadius: 'var(--radius-md)', border: '1px solid var(--border-color, #333)', backgroundColor: 'var(--bg-card-hover, #222)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                {profile.logoUrl ? (
                  <>
                    <img src={profile.logoUrl} alt="Logo" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                    <button 
                      type="button" 
                      onClick={handleRemoveLogo} 
                      style={{ position: 'absolute', top: 2, right: 2, backgroundColor: 'rgba(0,0,0,0.6)', border: 'none', borderRadius: '50%', width: 20, height: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff' }}
                    >
                      <X size={12} />
                    </button>
                  </>
                ) : (
                  <Building2 size={32} style={{ color: 'var(--text-secondary)' }} />
                )}
                {uploading && (
                  <div style={{ position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div className="spinner spinner-sm" />
                  </div>
                )}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)' }}>
                <span className="input-label" style={{ marginBottom: 0 }}>Business Logo</span>
                <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 'var(--space-1)', width: 'fit-content' }}>
                  <Upload size={14} /> Upload Logo
                  <input type="file" accept="image/*" onChange={handleLogoUpload} style={{ display: 'none' }} disabled={uploading} />
                </label>
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>Supported formats: PNG, JPG (Square recommended)</span>
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">Business Name</label>
              <input className="input" value={profile.businessName} onChange={(e) => setProfile({ ...profile, businessName: e.target.value })} placeholder="Your Company Name" />
            </div>
            <div className="input-group">
              <label className="input-label">Phone</label>
              <input className="input" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} placeholder="+91 9876543210" />
            </div>
            <div className="input-group">
              <label className="input-label">Email</label>
              <input className="input" type="email" value={profile.email} onChange={(e) => setProfile({ ...profile, email: e.target.value })} placeholder="contact@yourcompany.com" />
            </div>
            <div className="input-group">
              <label className="input-label">Website</label>
              <input className="input" value={profile.website || ''} onChange={(e) => setProfile({ ...profile, website: e.target.value })} placeholder="https://yourcompany.com" />
            </div>
            <div className="input-group form-full">
              <label className="input-label">Address</label>
              <textarea className="input textarea" value={profile.address} onChange={(e) => setProfile({ ...profile, address: e.target.value })} placeholder="Full business address" />
            </div>
            <div className="input-group">
              <label className="input-label">GSTIN</label>
              <input className="input" value={profile.gstin || ''} onChange={(e) => setProfile({ ...profile, gstin: e.target.value })} placeholder="22XXXXX1234X1Z5" />
            </div>
            <div className="input-group">
              <label className="input-label">PAN</label>
              <input className="input" value={profile.pan || ''} onChange={(e) => setProfile({ ...profile, pan: e.target.value })} placeholder="ABCDE1234F" />
            </div>
          </div>
        </div>
      )}

      {/* Bank Details */}
      {activeTab === 'bank' && (
        <div className="card animate-fadeIn">
          <h3 style={{ fontSize: 'var(--text-md)', fontWeight: 600, marginBottom: 'var(--space-5)' }}>Bank Details</h3>
          <p className="text-sm text-secondary mb-4">These details will appear on your invoices for payment reference.</p>
          <div className="form-grid">
            <div className="input-group">
              <label className="input-label">Bank Name</label>
              <input className="input" value={profile.bankName || ''} onChange={(e) => setProfile({ ...profile, bankName: e.target.value })} placeholder="State Bank of India" />
            </div>
            <div className="input-group">
              <label className="input-label">Account Number</label>
              <input className="input" value={profile.bankAccountNumber || ''} onChange={(e) => setProfile({ ...profile, bankAccountNumber: e.target.value })} placeholder="1234567890" />
            </div>
            <div className="input-group">
              <label className="input-label">IFSC Code</label>
              <input className="input" value={profile.bankIfsc || ''} onChange={(e) => setProfile({ ...profile, bankIfsc: e.target.value })} placeholder="SBIN0001234" />
            </div>
            <div className="input-group">
              <label className="input-label">Branch</label>
              <input className="input" value={profile.bankBranch || ''} onChange={(e) => setProfile({ ...profile, bankBranch: e.target.value })} placeholder="Main Branch, City" />
            </div>
            <div className="input-group">
              <label className="input-label">UPI ID</label>
              <input className="input" value={profile.upiId || ''} onChange={(e) => setProfile({ ...profile, upiId: e.target.value })} placeholder="yourname@bank" />
            </div>
          </div>
        </div>
      )}

      {/* Preferences */}
      {activeTab === 'preferences' && (
        <div className="card animate-fadeIn">
          <h3 style={{ fontSize: 'var(--text-md)', fontWeight: 600, marginBottom: 'var(--space-5)' }}>Document Preferences</h3>
          <div className="form-grid">
            <div className="input-group">
              <label className="input-label">Quotation Prefix</label>
              <input className="input" value={profile.quotationPrefix} onChange={(e) => setProfile({ ...profile, quotationPrefix: e.target.value })} placeholder="QT" />
            </div>
            <div className="input-group">
              <label className="input-label">Invoice Prefix</label>
              <input className="input" value={profile.invoicePrefix} onChange={(e) => setProfile({ ...profile, invoicePrefix: e.target.value })} placeholder="INV" />
            </div>
            <div className="input-group">
              <label className="input-label">Currency</label>
              <select className="input select" value={profile.currency} onChange={(e) => {
                const sym = e.target.value === 'INR' ? '₹' : e.target.value === 'USD' ? '$' : e.target.value === 'EUR' ? '€' : '£';
                setProfile({ ...profile, currency: e.target.value, currencySymbol: sym });
              }}>
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
              </select>
            </div>
            <div className="input-group form-full">
              <label className="input-label">Default Terms & Conditions</label>
              <textarea className="input textarea" value={profile.defaultTerms || ''} onChange={(e) => setProfile({ ...profile, defaultTerms: e.target.value })} placeholder="Payment terms, delivery terms, etc." rows={4} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
