'use client';

import React from 'react';
import { useDashboardMetrics } from '@/hooks/useDashboardMetrics';
import {
  Users, UserCheck, FileText, Receipt, CreditCard,
  TrendingUp, AlertTriangle, Clock, Plus, ArrowUpRight, ArrowDownRight,
} from 'lucide-react';
import Link from 'next/link';
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';

const CHART_COLORS = ['#7c5cfc', '#2dd4a8', '#f5a623', '#e85d75', '#5ba8f5'];

export default function DashboardPage() {
  const { metrics, loading } = useDashboardMetrics();

  if (loading) {
    return (
      <div className="page-container">
        <div className="metrics-grid">
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 120, borderRadius: 'var(--radius-lg)' }} />
          ))}
        </div>
        <div className="charts-grid">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton" style={{ height: 300, borderRadius: 'var(--radius-lg)' }} />
          ))}
        </div>
      </div>
    );
  }

  const statCards = [
    {
      label: 'Total Leads',
      value: metrics.totalLeads,
      icon: Users,
      gradient: 'var(--gradient-primary)',
      bg: 'var(--accent-primary-subtle)',
      color: 'var(--accent-primary)',
      href: '/leads',
    },
    {
      label: 'Active Customers',
      value: metrics.activeCustomers,
      icon: UserCheck,
      gradient: 'var(--gradient-secondary)',
      bg: 'var(--accent-secondary-subtle)',
      color: 'var(--accent-secondary)',
      href: '/customers',
    },
    {
      label: 'Quotations Sent',
      value: metrics.quotationsSent,
      icon: FileText,
      gradient: 'linear-gradient(135deg, hsl(200, 85%, 55%), hsl(220, 85%, 55%))',
      bg: 'var(--accent-info-subtle)',
      color: 'var(--accent-info)',
      href: '/quotations',
    },
    {
      label: 'Invoices',
      value: metrics.invoicesGenerated,
      icon: Receipt,
      gradient: 'var(--gradient-warning)',
      bg: 'var(--accent-warning-subtle)',
      color: 'var(--accent-warning)',
      href: '/invoices',
    },
    {
      label: 'Revenue Collected',
      value: `₹${metrics.revenueCollected.toLocaleString('en-IN')}`,
      icon: TrendingUp,
      gradient: 'var(--gradient-secondary)',
      bg: 'var(--accent-secondary-subtle)',
      color: 'var(--accent-secondary)',
      href: '/payments',
    },
    {
      label: 'Pending Payments',
      value: `₹${metrics.pendingPayments.toLocaleString('en-IN')}`,
      icon: Clock,
      gradient: 'var(--gradient-warning)',
      bg: 'var(--accent-warning-subtle)',
      color: 'var(--accent-warning)',
      href: '/payments',
    },
    {
      label: 'Overdue Payments',
      value: `₹${metrics.overduePayments.toLocaleString('en-IN')}`,
      icon: AlertTriangle,
      gradient: 'var(--gradient-danger)',
      bg: 'var(--accent-danger-subtle)',
      color: 'var(--accent-danger)',
      href: '/payments',
    },
  ];

  return (
    <div className="page-container">
      {/* KPI Cards */}
      <div className="metrics-grid stagger-children">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.label}
              href={stat.href}
              className="stat-card card-interactive"
              style={{
                '--stat-gradient': stat.gradient,
                '--stat-bg': stat.bg,
                '--stat-color': stat.color,
                textDecoration: 'none',
              } as React.CSSProperties}
            >
              <div className="stat-card-header">
                <span className="stat-card-label">{stat.label}</span>
                <div className="stat-card-icon">
                  <Icon size={20} />
                </div>
              </div>
              <div className="stat-card-value">{stat.value}</div>
            </Link>
          );
        })}
      </div>

      {/* Charts */}
      <div className="charts-grid">
        {/* Revenue Trend */}
        <div className="chart-card animate-fadeInUp">
          <div className="chart-card-header">
            <h3 className="chart-card-title">Revenue Trend</h3>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart data={metrics.revenueByMonth}>
              <defs>
                <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#7c5cfc" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#7c5cfc" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsla(225, 15%, 95%, 0.06)" />
              <XAxis dataKey="month" stroke="hsla(225, 10%, 65%, 1)" fontSize={12} />
              <YAxis stroke="hsla(225, 10%, 65%, 1)" fontSize={12} />
              <Tooltip
                contentStyle={{
                  background: 'hsl(225, 20%, 12%)',
                  border: '1px solid hsla(225, 15%, 95%, 0.12)',
                  borderRadius: 8,
                  color: 'hsl(225, 15%, 95%)',
                }}
              />
              <Area type="monotone" dataKey="revenue" stroke="#7c5cfc" fillOpacity={1} fill="url(#revenueGradient)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Lead Funnel */}
        <div className="chart-card animate-fadeInUp" style={{ animationDelay: '100ms' }}>
          <div className="chart-card-header">
            <h3 className="chart-card-title">Leads by Status</h3>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={metrics.leadsByStatus}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsla(225, 15%, 95%, 0.06)" />
              <XAxis dataKey="status" stroke="hsla(225, 10%, 65%, 1)" fontSize={11} />
              <YAxis stroke="hsla(225, 10%, 65%, 1)" fontSize={12} />
              <Tooltip
                contentStyle={{
                  background: 'hsl(225, 20%, 12%)',
                  border: '1px solid hsla(225, 15%, 95%, 0.12)',
                  borderRadius: 8,
                  color: 'hsl(225, 15%, 95%)',
                }}
              />
              <Bar dataKey="count" fill="#7c5cfc" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Collection Trend */}
        <div className="chart-card animate-fadeInUp" style={{ animationDelay: '200ms' }}>
          <div className="chart-card-header">
            <h3 className="chart-card-title">Collection Trend</h3>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={metrics.collectionByMonth}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsla(225, 15%, 95%, 0.06)" />
              <XAxis dataKey="month" stroke="hsla(225, 10%, 65%, 1)" fontSize={12} />
              <YAxis stroke="hsla(225, 10%, 65%, 1)" fontSize={12} />
              <Tooltip
                contentStyle={{
                  background: 'hsl(225, 20%, 12%)',
                  border: '1px solid hsla(225, 15%, 95%, 0.12)',
                  borderRadius: 8,
                  color: 'hsl(225, 15%, 95%)',
                }}
              />
              <Legend />
              <Line type="monotone" dataKey="collected" stroke="#2dd4a8" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="pending" stroke="#f5a623" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Payment Status Distribution */}
        <div className="chart-card animate-fadeInUp" style={{ animationDelay: '300ms' }}>
          <div className="chart-card-header">
            <h3 className="chart-card-title">Payment Distribution</h3>
          </div>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={metrics.paymentsByStatus}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={90}
                paddingAngle={5}
                dataKey="value"
                nameKey="status"
              >
                {metrics.paymentsByStatus.map((_, index) => (
                  <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: 'hsl(225, 20%, 12%)',
                  border: '1px solid hsla(225, 15%, 95%, 0.12)',
                  borderRadius: 8,
                  color: 'hsl(225, 15%, 95%)',
                }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Quick Actions + Recent Activity */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 'var(--space-6)' }}>
        {/* Quick Actions */}
        <div className="card animate-fadeInUp">
          <h3 style={{ fontSize: 'var(--text-md)', fontWeight: 600, marginBottom: 'var(--space-4)' }}>
            Quick Actions
          </h3>
          <div className="flex flex-col gap-3">
            <Link href="/leads" className="btn btn-secondary w-full" style={{ justifyContent: 'flex-start' }}>
              <Plus size={16} /> Add Lead
            </Link>
            <Link href="/quotations/new" className="btn btn-secondary w-full" style={{ justifyContent: 'flex-start' }}>
              <Plus size={16} /> Create Quotation
            </Link>
            <Link href="/invoices/new" className="btn btn-secondary w-full" style={{ justifyContent: 'flex-start' }}>
              <Plus size={16} /> Generate Invoice
            </Link>
            <Link href="/tasks" className="btn btn-secondary w-full" style={{ justifyContent: 'flex-start' }}>
              <Plus size={16} /> Add Task
            </Link>
          </div>
        </div>

        {/* Recent Activity */}
        <div className="card animate-fadeInUp" style={{ animationDelay: '100ms' }}>
          <h3 style={{ fontSize: 'var(--text-md)', fontWeight: 600, marginBottom: 'var(--space-4)' }}>
            Recent Activity
          </h3>
          {metrics.recentActivities.length === 0 ? (
            <div className="empty-state" style={{ padding: 'var(--space-8)' }}>
              <p className="text-secondary text-sm">No recent activity. Start by adding a lead!</p>
            </div>
          ) : (
            <div className="activity-feed">
              {metrics.recentActivities.map((activity) => (
                <div key={activity.id} className="activity-item">
                  <div
                    className="activity-icon"
                    style={{
                      background: activity.type === 'payment' ? 'var(--accent-secondary-subtle)' :
                        activity.type === 'invoice' ? 'var(--accent-warning-subtle)' :
                        'var(--accent-primary-subtle)',
                      color: activity.type === 'payment' ? 'var(--accent-secondary)' :
                        activity.type === 'invoice' ? 'var(--accent-warning)' :
                        'var(--accent-primary)',
                    }}
                  >
                    {activity.type === 'payment' ? <CreditCard size={16} /> :
                      activity.type === 'invoice' ? <Receipt size={16} /> :
                      <Users size={16} />}
                  </div>
                  <div className="activity-content">
                    <p className="activity-text">
                      <strong>{activity.action}</strong> — {activity.entityName}
                    </p>
                    <p className="activity-time">
                      {new Date(activity.timestamp).toLocaleDateString('en-IN', {
                        day: 'numeric', month: 'short', year: 'numeric',
                        hour: '2-digit', minute: '2-digit',
                      })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
