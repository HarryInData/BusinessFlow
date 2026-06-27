'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import {
  createDocument,
  queryDocuments,
  updateDocument,
  deleteDocument,
  getDocument,
} from '@/lib/firestore';
import type { Invoice, InvoiceFormData } from '@/types';

export function useInvoices() {
  const { currentUser } = useAuth();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);

  const basePath = currentUser ? `users/${currentUser.uid}/invoices` : '';

  const fetchInvoices = useCallback(async () => {
    if (!basePath) return;
    setLoading(true);
    try {
      const data = await queryDocuments<Invoice>(basePath, {
        sortField: 'createdAt',
        sortDirection: 'desc',
      });
      setInvoices(data);
    } catch (error) {
      console.error('Failed to fetch invoices:', error);
    } finally {
      setLoading(false);
    }
  }, [basePath]);

  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  const addInvoice = useCallback(async (data: InvoiceFormData) => {
    if (!basePath) return '';
    const id = await createDocument(basePath, {
      ...data,
      amountPaid: 0,
      amountDue: data.grandTotal,
    });
    await fetchInvoices();
    return id;
  }, [basePath, fetchInvoices]);

  const editInvoice = useCallback(async (id: string, data: Partial<Invoice>) => {
    if (!basePath) return;
    await updateDocument(basePath, id, data);
    await fetchInvoices();
  }, [basePath, fetchInvoices]);

  const removeInvoice = useCallback(async (id: string) => {
    if (!basePath) return;
    await deleteDocument(basePath, id);
    await fetchInvoices();
  }, [basePath, fetchInvoices]);

  const getInvoice = useCallback(async (id: string) => {
    if (!basePath) return null;
    return getDocument<Invoice>(basePath, id);
  }, [basePath]);

  return { invoices, loading, addInvoice, editInvoice, removeInvoice, getInvoice, refresh: fetchInvoices };
}
