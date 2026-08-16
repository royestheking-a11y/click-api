'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, Badge, Button, LoadingState, VoiceCommandModal } from '@/components/ui';
import { apiClient } from '@/services/api';
import { Api, Notification, ActivityLog } from '@clickapi/types';

interface AnalyticsOverview {
  totalApis: number;
  totalExecutions: number;
  successRate: number;
  avgResponseTime: number;
  plan: string;
}

export default function DashboardHomePage() {
  const { user } = useAuth();
  const router = useRouter();

  const [apis, setApis] = useState<Api[]>([]);
  const [loading, setLoading] = useState(true);
  const [billingData, setBillingData] = useState<any>(null);
  const [revenue, setRevenue] = useState(0);
  const [analytics, setAnalytics] = useState<AnalyticsOverview | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [voiceModalOpen, setVoiceModalOpen] = useState(false);

  const fetchDashboard = useCallback(async () => {
    try {
      const [apiRes, salesRes, billingRes, analyticsRes, notifRes, activityRes] = await Promise.all([
        apiClient.get('/apis'),
        apiClient.get('/marketplace/me/sales').catch(() => ({ data: { data: { totalRevenue: 0 } } })),
        apiClient.get('/billing/usage').catch(() => null),
        apiClient.get('/analytics/overview').catch(() => null),
        apiClient.get('/notifications').catch(() => null),
        apiClient.get('/activity').catch(() => null),
      ]);

      const myApis = apiRes.data.data.apis;
      setApis(myApis.slice(0, 5));
      setRevenue(salesRes.data.data.totalRevenue);
      if (billingRes) setBillingData(billingRes.data.data);
      if (analyticsRes) setAnalytics(analyticsRes.data.data);
      if (notifRes) setNotifications(notifRes.data.data.notifications.slice(0, 5));
      if (activityRes) setActivities(activityRes.data.data.activities.slice(0, 4));
    } catch (err) {
      console.error('Failed to load dashboard', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchDashboard(); }, [fetchDashboard]);

  const recentApis = [...apis]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 3);

  const unreadCount = notifications.filter(n => !n.read).length;

  const activityActionLabel: Record<string, string> = {
    api_generated: 'API Generated',
    api_executed: 'API Executed',
    marketplace_published: 'Published to Marketplace',
    marketplace_purchased: 'API Purchased',
    subscription_upgraded: 'Plan Upgraded',
    profile_updated: 'Profile Updated',
    login: 'Signed In',
    logout: 'Signed Out',
  };

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Welcome Section */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-3xl font-heading font-bold text-text-primary tracking-tight">
            Welcome back, {user?.fullName?.split(' ')[0] || 'User'} 👋
          </h1>
          <p className="text-text-secondary mt-1 text-sm sm:text-base">Your analytics and workspace overview.</p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setVoiceModalOpen(true)}
            className="border-brand-primary text-brand-primary hover:bg-brand-primary hover:text-white transition-colors"
          >
            🎤 Voice API
          </Button>
          <Button variant="primary" size="sm" onClick={() => router.push('/dashboard/recordings')}>
            + Generate API
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            label: 'Current Plan',
            value: <span className="capitalize">{billingData?.plan || user?.subscriptionPlan || 'Free'}</span>,
            sub: <button onClick={() => router.push('/dashboard/billing')} className="text-xs text-brand-primary hover:underline">Manage billing</button>,
            icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>,
          },
          {
            label: 'API Gens Today',
            value: `${billingData?.usage?.generatedToday ?? 0} / ${billingData?.usage?.limitGenerations === -1 ? '∞' : billingData?.usage?.limitGenerations ?? 5}`,
            sub: <span className="text-xs text-text-tertiary">daily limit</span>,
            icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>,
          },
          {
            label: 'Success Rate',
            value: analytics ? `${analytics.successRate}%` : '—',
            sub: <span className="text-xs text-text-tertiary">{analytics?.totalExecutions ?? 0} total executions</span>,
            icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>,
            color: 'text-status-success',
          },
          {
            label: 'Revenue',
            value: `$${(revenue / 100).toFixed(2)}`,
            sub: <button onClick={() => router.push('/dashboard/sales')} className="text-xs text-brand-primary hover:underline">View sales</button>,
            icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>,
            color: 'text-status-success',
          },
        ].map((stat, i) => (
          <Card key={i} className="bg-background-surface hover:bg-background-elevated transition-colors">
            <CardContent className="p-5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs text-text-tertiary font-medium uppercase tracking-wider mb-1">{stat.label}</p>
                  <p className={`text-2xl font-bold font-heading ${(stat as any).color || 'text-text-primary'} leading-tight`}>{loading ? '—' : stat.value}</p>
                  <div className="mt-1">{stat.sub}</div>
                </div>
                <div className="w-9 h-9 rounded-xl bg-background-elevated flex items-center justify-center text-text-secondary flex-shrink-0">
                  {stat.icon}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Recent APIs + Recent Activity */}
        <div className="lg:col-span-2 space-y-6">

          {/* Recent APIs */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-text-primary">Recent APIs</h2>
              <Link href="/dashboard/apis" className="text-xs text-brand-primary hover:underline">View All →</Link>
            </div>
            <Card className="border-border-subtle bg-background-surface/50 overflow-hidden">
              {loading ? (
                <LoadingState text="Loading APIs..." className="h-40" />
              ) : recentApis.length === 0 ? (
                <CardContent className="p-10 text-center">
                  <p className="text-sm font-medium text-text-primary mb-1">No APIs yet</p>
                  <p className="text-xs text-text-secondary mb-4">Record a browser workflow to generate your first API.</p>
                  <Button variant="primary" size="sm" onClick={() => router.push('/dashboard/recordings')}>Generate API</Button>
                </CardContent>
              ) : (
                <div className="divide-y divide-border">
                  {recentApis.map(api => (
                    <div
                      key={api.id}
                      onClick={() => router.push(`/dashboard/apis/${api.id}`)}
                      className="p-4 flex items-center justify-between hover:bg-background-elevated cursor-pointer transition-colors group"
                    >
                      <div>
                        <h3 className="font-semibold text-sm text-text-primary group-hover:text-brand-primary transition-colors">{api.name}</h3>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs font-mono font-medium text-brand-primary bg-brand-primary/10 px-1.5 rounded">{api.endpoints[0]?.method}</span>
                          <span className="text-xs font-mono text-text-secondary truncate max-w-[180px]">{api.endpoints[0]?.path}</span>
                        </div>
                      </div>
                      <Badge variant={api.status === 'active' ? 'success' : api.status === 'paused' ? 'warning' : 'default'}>
                        {api.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          {/* Recent Activity */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-text-primary">Recent Activity</h2>
              <Link href="/dashboard/activity" className="text-xs text-brand-primary hover:underline">View All →</Link>
            </div>
            <Card className="bg-background-surface overflow-hidden">
              {activities.length === 0 ? (
                <CardContent className="p-8 text-center text-sm text-text-tertiary">No activity yet</CardContent>
              ) : (
                <div className="divide-y divide-border">
                  {activities.map(act => (
                    <div key={act.id} className="px-4 py-3 flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full flex-shrink-0 ${act.status === 'success' ? 'bg-status-success' : 'bg-status-danger'}`} />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-text-primary truncate">{activityActionLabel[act.action] ?? act.action}</p>
                        {act.details && <p className="text-xs text-text-secondary truncate">{act.details}</p>}
                      </div>
                      <span className="text-xs text-text-tertiary flex-shrink-0">
                        {new Date(act.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-5">
          {/* Notifications */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-text-primary flex items-center gap-2">
                Notifications
                {unreadCount > 0 && (
                  <span className="w-4 h-4 rounded-full bg-status-danger text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </h2>
              <Link href="/dashboard/activity" className="text-xs text-brand-primary hover:underline">All Activity →</Link>
            </div>
            <Card className="bg-background-surface overflow-hidden">
              {notifications.length === 0 ? (
                <CardContent className="p-6 text-center text-xs text-text-tertiary">No notifications</CardContent>
              ) : (
                <div className="divide-y divide-border">
                  {notifications.map(n => (
                    <div key={n.id} className={`p-3 flex items-start gap-2.5 ${!n.read ? 'bg-brand-primary/3' : ''}`}>
                      <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 mt-1.5 ${
                        n.type === 'success' ? 'bg-status-success' :
                        n.type === 'error' ? 'bg-status-danger' :
                        n.type === 'warning' ? 'bg-status-warning' : 'bg-brand-primary'
                      }`} />
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs font-medium truncate ${!n.read ? 'text-text-primary' : 'text-text-secondary'}`}>{n.title}</p>
                        <p className="text-[11px] text-text-tertiary mt-0.5 leading-relaxed">{n.message}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>

          {/* Quick Actions */}
          <div>
            <h2 className="text-sm font-semibold text-text-primary mb-3">Quick Actions</h2>
            <div className="flex flex-col gap-2.5">
              {[
                { href: '/dashboard/recordings', label: 'Create New API', color: 'text-brand-primary', bg: 'bg-brand-primary/10', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M12 5v14M5 12h14"/></svg> },
                { href: '/dashboard/runner', label: 'Run API Simulator', color: 'text-status-info', bg: 'bg-status-info/10', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><polygon points="5 3 19 12 5 21 5 3"/></svg> },
                { href: '/dashboard/analytics', label: 'View Analytics', color: 'text-[#bc8cff]', bg: 'bg-[#bc8cff]/10', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M3 3v18h18"/><path d="M18.7 8l-5.1 5.2-2.8-2.7L7 14.3"/></svg> },
                { href: '/dashboard/marketplace', label: 'Browse Marketplace', color: 'text-text-secondary', bg: 'bg-background-elevated', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/></svg> },
              ].map(item => (
                <Link key={item.href} href={item.href} className="block">
                  <Card className="border-border-subtle hover:border-brand-primary/40 hover:bg-background-elevated transition-all group cursor-pointer">
                    <CardContent className="p-3.5 flex items-center gap-3">
                      <div className={`w-7 h-7 rounded-lg ${item.bg} ${item.color} flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform`}>
                        {item.icon}
                      </div>
                      <span className="text-sm font-medium text-text-secondary group-hover:text-text-primary transition-colors">{item.label}</span>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>

      <VoiceCommandModal
        open={voiceModalOpen}
        onClose={() => setVoiceModalOpen(false)}
        onApiCreated={(api) => {
          // Add the newly created API to the list locally or refetch
          setApis(prev => [api, ...prev].slice(0, 5));
        }}
      />
    </div>
  );
}
