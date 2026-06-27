'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import {
  createDocument,
  queryDocuments,
  deleteDocument,
} from '@/lib/firestore';
import type { Payment, PaymentFormData } from '@/types';

export function usePayments() {
  const { currentUser } = useAuth();
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  const basePath = currentUser ? `users/${currentUser.uid}/payments` : '';

  const fetchPayments = useCallback(async () => {
    if (!basePath) return;
    setLoading(true);
    try {
      const data = await queryDocuments<Payment>(basePath, {
        sortField: 'createdAt',
        sortDirection: 'desc',
      });
      setPayments(data);
    } catch (error) {
      console.error('Failed to fetch payments:', error);
    } finally {
      setLoading(false);
    }
  }, [basePath]);

  useEffect(() => {
    fetchPayments();
  }, [fetchPayments]);

  const addPayment = useCallback(async (data: PaymentFormData) => {
    if (!basePath) return;
    await createDocument(basePath, data);
    await fetchPayments();
  }, [basePath, fetchPayments]);

  const removePayment = useCallback(async (id: string) => {
    if (!basePath) return;
    await deleteDocument(basePath, id);
    await fetchPayments();
  }, [basePath, fetchPayments]);

  return { payments, loading, addPayment, removePayment, refresh: fetchPayments };
}
