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
import type { Customer, CustomerFormData } from '@/types';

export function useCustomers() {
  const { currentUser } = useAuth();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);

  const basePath = currentUser ? `users/${currentUser.uid}/customers` : '';

  const fetchCustomers = useCallback(async () => {
    if (!basePath) return;
    setLoading(true);
    try {
      const data = await queryDocuments<Customer>(basePath, {
        sortField: 'createdAt',
        sortDirection: 'desc',
      });
      setCustomers(data);
    } catch (error) {
      console.error('Failed to fetch customers:', error);
    } finally {
      setLoading(false);
    }
  }, [basePath]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const addCustomer = useCallback(async (data: CustomerFormData) => {
    if (!basePath) return '';
    const id = await createDocument(basePath, {
      ...data,
      totalRevenue: 0,
      outstandingBalance: 0,
    });
    await fetchCustomers();
    return id;
  }, [basePath, fetchCustomers]);

  const editCustomer = useCallback(async (id: string, data: Partial<Customer>) => {
    if (!basePath) return;
    await updateDocument(basePath, id, data);
    await fetchCustomers();
  }, [basePath, fetchCustomers]);

  const removeCustomer = useCallback(async (id: string) => {
    if (!basePath) return;
    await deleteDocument(basePath, id);
    await fetchCustomers();
  }, [basePath, fetchCustomers]);

  const getCustomer = useCallback(async (id: string) => {
    if (!basePath) return null;
    return getDocument<Customer>(basePath, id);
  }, [basePath]);

  return { customers, loading, addCustomer, editCustomer, removeCustomer, getCustomer, refresh: fetchCustomers };
}
