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
import type { Lead, LeadFormData } from '@/types';

export function useLeads() {
  const { currentUser } = useAuth();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);

  const basePath = currentUser ? `users/${currentUser.uid}/leads` : '';

  const fetchLeads = useCallback(async () => {
    if (!basePath) return;
    setLoading(true);
    try {
      const data = await queryDocuments<Lead>(basePath, {
        sortField: 'createdAt',
        sortDirection: 'desc',
      });
      setLeads(data);
    } catch (error) {
      console.error('Failed to fetch leads:', error);
    } finally {
      setLoading(false);
    }
  }, [basePath]);

  useEffect(() => {
    fetchLeads();
  }, [fetchLeads]);

  const addLead = useCallback(async (data: LeadFormData) => {
    if (!basePath) return;
    await createDocument(basePath, data);
    await fetchLeads();
  }, [basePath, fetchLeads]);

  const editLead = useCallback(async (id: string, data: Partial<Lead>) => {
    if (!basePath) return;
    await updateDocument(basePath, id, data);
    await fetchLeads();
  }, [basePath, fetchLeads]);

  const removeLead = useCallback(async (id: string) => {
    if (!basePath) return;
    await deleteDocument(basePath, id);
    await fetchLeads();
  }, [basePath, fetchLeads]);

  const getLead = useCallback(async (id: string) => {
    if (!basePath) return null;
    return getDocument<Lead>(basePath, id);
  }, [basePath]);

  return { leads, loading, addLead, editLead, removeLead, getLead, refresh: fetchLeads };
}
