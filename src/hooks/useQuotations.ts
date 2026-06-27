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
import type { Quotation, QuotationFormData } from '@/types';

export function useQuotations() {
  const { currentUser } = useAuth();
  const [quotations, setQuotations] = useState<Quotation[]>([]);
  const [loading, setLoading] = useState(true);

  const basePath = currentUser ? `users/${currentUser.uid}/quotations` : '';

  const fetchQuotations = useCallback(async () => {
    if (!basePath) return;
    setLoading(true);
    try {
      const data = await queryDocuments<Quotation>(basePath, {
        sortField: 'createdAt',
        sortDirection: 'desc',
      });
      setQuotations(data);
    } catch (error) {
      console.error('Failed to fetch quotations:', error);
    } finally {
      setLoading(false);
    }
  }, [basePath]);

  useEffect(() => {
    fetchQuotations();
  }, [fetchQuotations]);

  const addQuotation = useCallback(async (data: QuotationFormData) => {
    if (!basePath) return '';
    const id = await createDocument(basePath, data);
    await fetchQuotations();
    return id;
  }, [basePath, fetchQuotations]);

  const editQuotation = useCallback(async (id: string, data: Partial<Quotation>) => {
    if (!basePath) return;
    await updateDocument(basePath, id, data);
    await fetchQuotations();
  }, [basePath, fetchQuotations]);

  const removeQuotation = useCallback(async (id: string) => {
    if (!basePath) return;
    await deleteDocument(basePath, id);
    await fetchQuotations();
  }, [basePath, fetchQuotations]);

  const getQuotation = useCallback(async (id: string) => {
    if (!basePath) return null;
    return getDocument<Quotation>(basePath, id);
  }, [basePath]);

  return { quotations, loading, addQuotation, editQuotation, removeQuotation, getQuotation, refresh: fetchQuotations };
}
