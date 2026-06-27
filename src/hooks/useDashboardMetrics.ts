'use client';

import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { queryDocuments } from '@/lib/firestore';
import type { Lead, Customer, Quotation, Invoice, Payment, DashboardMetrics, Activity } from '@/types';
import { InvoiceStatus } from '@/types';

const EMPTY_METRICS: DashboardMetrics = {
  totalLeads: 0,
  activeCustomers: 0,
  quotationsSent: 0,
  invoicesGenerated: 0,
  revenueCollected: 0,
  pendingPayments: 0,
  overduePayments: 0,
  revenueByMonth: [],
  leadsByStatus: [],
  paymentsByStatus: [],
  collectionByMonth: [],
  recentActivities: [],
};

export function useDashboardMetrics() {
  const { currentUser } = useAuth();
  const [metrics, setMetrics] = useState<DashboardMetrics>(EMPTY_METRICS);
  const [loading, setLoading] = useState(true);

  const fetchMetrics = useCallback(async () => {
    if (!currentUser) return;

    try {
      const userId = currentUser.uid;
      const basePath = `users/${userId}`;

      const [leads, customers, quotations, invoices, payments] = await Promise.all([
        queryDocuments<Lead>(`${basePath}/leads`),
        queryDocuments<Customer>(`${basePath}/customers`),
        queryDocuments<Quotation>(`${basePath}/quotations`),
        queryDocuments<Invoice>(`${basePath}/invoices`),
        queryDocuments<Payment>(`${basePath}/payments`),
      ]);

      // Calculate KPIs
      const revenueCollected = payments.reduce((sum, p) => sum + p.amount, 0);
      const pendingPayments = invoices
        .filter((i) => i.status === InvoiceStatus.SENT || i.status === InvoiceStatus.PARTIALLY_PAID)
        .reduce((sum, i) => sum + i.amountDue, 0);
      const overduePayments = invoices
        .filter((i) => i.status === InvoiceStatus.OVERDUE)
        .reduce((sum, i) => sum + i.amountDue, 0);

      // Group by status
      const leadStatusMap = new Map<string, number>();
      leads.forEach((l) => {
        leadStatusMap.set(l.status, (leadStatusMap.get(l.status) || 0) + 1);
      });
      const leadsByStatus = Array.from(leadStatusMap.entries()).map(([status, count]) => ({
        status: status.replace(/_/g, ' '),
        count,
      }));

      // Revenue by month (last 6 months)
      const now = new Date();
      const revenueByMonth: { month: string; revenue: number }[] = [];
      const collectionByMonth: { month: string; collected: number; pending: number }[] = [];

      for (let i = 5; i >= 0; i--) {
        const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
        const monthStr = d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });
        const monthStart = d.toISOString();
        const monthEnd = new Date(d.getFullYear(), d.getMonth() + 1, 0).toISOString();

        const monthPayments = payments.filter(
          (p) => p.paymentDate >= monthStart && p.paymentDate <= monthEnd
        );
        const monthInvoices = invoices.filter(
          (inv) => inv.createdAt >= monthStart && inv.createdAt <= monthEnd
        );

        const collected = monthPayments.reduce((s, p) => s + p.amount, 0);
        const pending = monthInvoices.reduce((s, inv) => s + inv.amountDue, 0);

        revenueByMonth.push({ month: monthStr, revenue: collected });
        collectionByMonth.push({ month: monthStr, collected, pending });
      }

      // Payment status distribution
      const paidTotal = invoices.filter((i) => i.status === InvoiceStatus.PAID).reduce((s, i) => s + i.grandTotal, 0);
      const paymentsByStatus = [
        { status: 'Paid', value: paidTotal },
        { status: 'Pending', value: pendingPayments },
        { status: 'Overdue', value: overduePayments },
      ];

      // Recent activities
      const activities: Activity[] = [];
      leads.slice(0, 3).forEach((l) => {
        activities.push({
          id: l.id,
          type: 'lead',
          action: 'Lead created',
          entityName: l.name,
          timestamp: l.createdAt,
        });
      });
      invoices.slice(0, 3).forEach((inv) => {
        activities.push({
          id: inv.id,
          type: 'invoice',
          action: 'Invoice generated',
          entityName: inv.invoiceNumber,
          timestamp: inv.createdAt,
        });
      });
      payments.slice(0, 3).forEach((p) => {
        activities.push({
          id: p.id,
          type: 'payment',
          action: 'Payment received',
          entityName: `₹${p.amount.toLocaleString('en-IN')}`,
          timestamp: p.createdAt,
        });
      });
      activities.sort((a, b) => b.timestamp.localeCompare(a.timestamp));

      setMetrics({
        totalLeads: leads.length,
        activeCustomers: customers.length,
        quotationsSent: quotations.length,
        invoicesGenerated: invoices.length,
        revenueCollected,
        pendingPayments,
        overduePayments,
        revenueByMonth,
        leadsByStatus,
        paymentsByStatus,
        collectionByMonth,
        recentActivities: activities.slice(0, 10),
      });
    } catch (error) {
      console.error('Failed to fetch dashboard metrics:', error);
    } finally {
      setLoading(false);
    }
  }, [currentUser]);

  useEffect(() => {
    fetchMetrics();
  }, [fetchMetrics]);

  return { metrics, loading, refresh: fetchMetrics };
}
