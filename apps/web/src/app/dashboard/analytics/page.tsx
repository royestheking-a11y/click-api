'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import { apiClient } from '@/services/api';
import { Card, CardContent, Badge, LoadingState } from '@/components/ui';

/* ─── Types ─────────────────────────────────────────── */
interface AnalyticsOverview {
  totalApis: number;
  totalExecutions: number;
  successRate: number;
  failureRate: number;
  avgResponseTime: number;
  totalRevenue: number;
  remainingGenerations: number | 'Unlimited';
  plan: string;
}

interface ChartPoint { date: string; executions: number; failures: number; }

/* ─── KPI Card ───────────────────────────────────────── */
function KPICard({
  label, value, sub, color = 'text-text-primary', icon
}: { label: string; value: string | number; sub?: string; color?: string; icon: React.ReactNode }) {
  return (
    <Card className="bg-background-surface hover:bg-background-elevated transition-colors">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-medium text-text-tertiary uppercase tracking-wider mb-2">{label}</p>
            <p className={`text-3xl font-bold font-heading ${color}`}>{value}</p>
            {sub && <p className="text-xs text-text-secondary mt-1">{sub}</p>}
          </div>
          <div className="w-10 h-10 rounded-xl bg-background-elevated flex items-center justify-center text-text-secondary flex-shrink-0">
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

const PIE_COLORS = ['#6366f1', '#f85149'];

/* ─── Main Page ──────────────────────────────────────── */
export default function AnalyticsPage() {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [chartData, setChartData] = useState<ChartPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState<'7d' | '30d'>('7d');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [overviewRes, chartsRes] = await Promise.all([
        apiClient.get('/analytics/overview'),
        apiClient.get('/analytics/charts'),
      ]);
      setOverview(overviewRes.data.data);
      setChartData(chartsRes.data.data.dailyExecutions);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const pieData = overview
    ? [
        { name: 'Success', value: overview.successRate },
        { name: 'Failed', value: overview.failureRate },
      ]
    : [];

  const displayData = timeRange === '7d' ? chartData.slice(-7) : chartData;

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-heading font-bold text-text-primary tracking-tight">Analytics</h1>
          <p className="text-sm text-text-secondary mt-1">Monitor your API performance and usage at a glance.</p>
        </div>
        <div className="flex items-center gap-2">
          {(['7d', '30d'] as const).map(r => (
            <button
              key={r}
              onClick={() => setTimeRange(r)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors border ${
                timeRange === r
                  ? 'bg-brand-primary text-white border-brand-primary'
                  : 'bg-background-surface text-text-secondary border-border-subtle hover:border-border-strong hover:text-text-primary'
              }`}
            >
              {r === '7d' ? '7 Days' : '30 Days'}
            </button>
          ))}
          <button
            onClick={fetchData}
            className="p-1.5 rounded-lg border border-border-subtle text-text-secondary hover:text-text-primary hover:bg-background-elevated transition-colors"
            title="Refresh"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
              <path d="M23 4v6h-6M1 20v-6h6"/>
              <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15"/>
            </svg>
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingState text="Loading analytics…" className="h-64" />
      ) : (
        <>
          {/* KPI Grid */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KPICard
              label="Total APIs"
              value={overview?.totalApis ?? 0}
              color="text-brand-primary"
              icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>}
            />
            <KPICard
              label="Total Executions"
              value={overview?.totalExecutions ?? 0}
              icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><polygon points="5 3 19 12 5 21 5 3"/></svg>}
            />
            <KPICard
              label="Success Rate"
              value={`${overview?.successRate ?? 0}%`}
              color="text-status-success"
              icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>}
            />
            <KPICard
              label="Avg Response Time"
              value={`${overview?.avgResponseTime ?? 0}ms`}
              icon={<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>}
            />
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <Card className="lg:col-span-3 bg-background-surface">
              <CardContent className="p-6">
                <h2 className="text-sm font-semibold text-text-primary mb-6">Daily Executions</h2>
                <ResponsiveContainer width="100%" height={220}>
                  <AreaChart data={displayData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="execGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25}/>
                        <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="failGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f85149" stopOpacity={0.20}/>
                        <stop offset="95%" stopColor="#f85149" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#30363d" />
                    <XAxis dataKey="date" tick={{ fill: '#8b949e', fontSize: 11 }} tickLine={false} />
                    <YAxis tick={{ fill: '#8b949e', fontSize: 11 }} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{ background: '#161b22', border: '1px solid #30363d', borderRadius: 8, fontSize: 12 }}
                      labelStyle={{ color: '#e6edf3' }}
                    />
                    <Area type="monotone" dataKey="executions" name="Executions" stroke="#6366f1" fill="url(#execGrad)" strokeWidth={2} dot={false} />
                    <Area type="monotone" dataKey="failures" name="Failures" stroke="#f85149" fill="url(#failGrad)" strokeWidth={2} dot={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="bg-background-surface">
              <CardContent className="p-6 flex flex-col">
                <h2 className="text-sm font-semibold text-text-primary mb-4">Success Rate</h2>
                {overview && overview.totalExecutions > 0 ? (
                  <ResponsiveContainer width="100%" height={180}>
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={75} dataKey="value" strokeWidth={0}>
                        {pieData.map((_, i) => <Cell key={i} fill={PIE_COLORS[i]} />)}
                      </Pie>
                      <Tooltip
                        formatter={(v) => [`${v}%`]}
                        contentStyle={{ background: '#161b22', border: '1px solid #30363d', borderRadius: 8, fontSize: 12 }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex-1 flex items-center justify-center text-text-tertiary text-sm py-8">No execution data yet</div>
                )}
                <div className="flex flex-col gap-2 mt-2">
                  {pieData.map((d, i) => (
                    <div key={d.name} className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1.5 text-text-secondary">
                        <span className="w-2 h-2 rounded-full inline-block" style={{ background: PIE_COLORS[i] }} />
                        {d.name}
                      </span>
                      <span className="font-medium text-text-primary">{d.value}%</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Revenue + Health */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-background-surface">
              <CardContent className="p-6">
                <h2 className="text-sm font-semibold text-text-primary mb-2">Marketplace Revenue</h2>
                <p className="text-4xl font-bold text-status-success font-heading">
                  ${((overview?.totalRevenue ?? 0) / 100).toFixed(2)}
                </p>
                <p className="text-xs text-text-secondary mt-1">Lifetime earnings after marketplace fees</p>
                <Link href="/dashboard/sales" className="text-xs text-brand-primary hover:underline mt-4 inline-block">
                  View Sales Dashboard →
                </Link>
              </CardContent>
            </Card>

            <Card className="bg-background-surface">
              <CardContent className="p-6">
                <h2 className="text-sm font-semibold text-text-primary mb-4">System Health</h2>
                <div className="space-y-3">
                  {[
                    { label: 'API Service' },
                    { label: 'Execution Engine' },
                    { label: 'Marketplace' },
                    { label: 'Billing & Subscriptions' },
                  ].map(item => (
                    <div key={item.label} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-status-success animate-pulse" />
                        <span className="text-sm text-text-secondary">{item.label}</span>
                      </div>
                      <Badge variant="success">Operational</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Links */}
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <Link href="/dashboard/activity" className="text-brand-primary hover:underline">View Audit Logs →</Link>
            <span className="text-border-subtle">|</span>
            <Link href="/dashboard/apis" className="text-brand-primary hover:underline">Manage APIs →</Link>
            <span className="text-border-subtle">|</span>
            <Link href="/dashboard/billing" className="text-brand-primary hover:underline">Billing Dashboard →</Link>
          </div>
        </>
      )}
    </div>
  );
}
