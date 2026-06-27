'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import {
  createDocument,
  queryDocuments,
  updateDocument,
  deleteDocument,
} from '@/lib/firestore';
import type { Task, TaskFormData } from '@/types';

export function useTasks() {
  const { currentUser } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const basePath = currentUser ? `users/${currentUser.uid}/tasks` : '';

  const fetchTasks = useCallback(async () => {
    if (!basePath) return;
    setLoading(true);
    try {
      const data = await queryDocuments<Task>(basePath, {
        sortField: 'dueDate',
        sortDirection: 'asc',
      });
      setTasks(data);
    } catch (error) {
      console.error('Failed to fetch tasks:', error);
    } finally {
      setLoading(false);
    }
  }, [basePath]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const addTask = useCallback(async (data: TaskFormData) => {
    if (!basePath) return;
    await createDocument(basePath, data);
    await fetchTasks();
  }, [basePath, fetchTasks]);

  const editTask = useCallback(async (id: string, data: Partial<Task>) => {
    if (!basePath) return;
    await updateDocument(basePath, id, data);
    await fetchTasks();
  }, [basePath, fetchTasks]);

  const toggleComplete = useCallback(async (id: string, completed: boolean) => {
    if (!basePath) return;
    await updateDocument(basePath, id, {
      completed,
      completedAt: completed ? new Date().toISOString() : undefined,
    });
    await fetchTasks();
  }, [basePath, fetchTasks]);

  const removeTask = useCallback(async (id: string) => {
    if (!basePath) return;
    await deleteDocument(basePath, id);
    await fetchTasks();
  }, [basePath, fetchTasks]);

  return { tasks, loading, addTask, editTask, toggleComplete, removeTask, refresh: fetchTasks };
}
