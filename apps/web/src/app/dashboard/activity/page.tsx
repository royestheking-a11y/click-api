'use client';

import React, { useEffect, useState, useCallback } from 'react';
import { apiClient } from '@/services/api';
import { Card, CardContent, Badge, LoadingState } from '@/components/ui';
import { ActivityLog, ActivityAction } from '@clickapi/types';

/* ─── Helpers ───────────────────────────────────────── */
type FilterRange = 'today' | '7d' | '30d' | 'all';

function getActionLabel(action: ActivityAction): string {
  const map: Record<ActivityAction, string> = {
    login: 'Signed In',
    logout: 'Signed Out',
    api_generated: 'API Generated',
    api_executed: 'API Executed',
    marketplace_published: 'Published to Marketplace',
    marketplace_purchased: 'Purchased API',
    subscription_upgraded: 'Subscription Upgraded',
    profile_updated: 'Profile Updated',
  };
  return map[action] ?? action;
}

function getActionIcon(action: ActivityAction): React.ReactNode {
  const iconClass = 'w-4 h-4';
  switch (action) {
    case 'api_generated':
      return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={iconClass}><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>;
    case 'api_executed':
      return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={iconClass}><polygon points="5 3 19 12 5 21 5 3"/></svg>;
    case 'marketplace_published':
    case 'marketplace_purchased':
      return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={iconClass}><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/></svg>;
    case 'subscription_upgraded':
      return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={iconClass}><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>;
    case 'login':
    case 'logout':
      return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={iconClass}><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"/></svg>;
    default:
      return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={iconClass}><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>;
  }
}

function getActionColors(action: ActivityAction): { bg: string; text: string } {
  switch (action) {
    case 'api_generated': return { bg: 'bg-brand-primary/10', text: 'text-brand-primary' };
    case 'api_executed': return { bg: 'bg-status-info/10', text: 'text-status-info' };
    case 'marketplace_published':
    case 'marketplace_purchased': return { bg: 'bg-[#bc8cff]/10', text: 'text-[#bc8cff]' };
    case 'subscription_upgraded': return { bg: 'bg-status-warning/10', text: 'text-status-warning' };
    default: return { bg: 'bg-background-elevated', text: 'text-text-secondary' };
  }
}

function relativeTime(iso: string): string {
  const ms = Date.now() - new Date(iso).getTime();
  const s = Math.floor(ms / 1000);
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return new Date(iso).toLocaleDateString();
}

function filterByRange(logs: ActivityLog[], range: FilterRange): ActivityLog[] {
  if (range === 'all') return logs;
  const now = Date.now();
  const ms = range === 'today' ? 86400000 : range === '7d' ? 7 * 86400000 : 30 * 86400000;
  return logs.filter(l => now - new Date(l.createdAt).getTime() <= ms);
}

/* ─── Main Page ─────────────────────────────────────── */
export default function ActivityPage() {
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [range, setRange] = useState<FilterRange>('7d');

  const fetchActivity = useCallback(async () => {
    setLoading(true);
    try {
      const res = await apiClient.get('/activity');
      setActivities(res.data.data.activities);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchActivity(); }, [fetchActivity]);

  const filtered = filterByRange(activities, range);

  return (
    <div className="space-y-8 animate-fade-in pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-heading font-bold text-text-primary tracking-tight">Activity Log</h1>
          <p className="text-sm text-text-secondary mt-1">A full audit trail of your account activity.</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {(['today', '7d', '30d', 'all'] as FilterRange[]).map(r => (
            <button
              key={r}
              onClick={() => setRange(r)}
              className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors border ${
                range === r
                  ? 'bg-brand-primary text-white border-brand-primary'
                  : 'bg-background-surface text-text-secondary border-border-subtle hover:border-border-strong hover:text-text-primary'
              }`}
            >
              {r === 'today' ? 'Today' : r === '7d' ? '7 Days' : r === '30d' ? '30 Days' : 'All Time'}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <LoadingState text="Loading activity…" className="h-64" />
      ) : filtered.length === 0 ? (
        <Card className="bg-background-surface">
          <CardContent className="p-16 text-center">
            <div className="w-14 h-14 bg-background-elevated rounded-full flex items-center justify-center mx-auto mb-4 border border-border">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-7 h-7 text-text-tertiary">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
              </svg>
            </div>
            <p className="text-sm font-medium text-text-primary mb-1">No activity yet</p>
            <p className="text-xs text-text-secondary">Actions like generating APIs, running executions, and marketplace events will appear here.</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Timeline */}
          <div className="lg:col-span-2">
            <Card className="bg-background-surface overflow-hidden">
              <div className="px-6 py-4 border-b border-border-subtle flex items-center justify-between">
                <h2 className="text-sm font-semibold text-text-primary">Timeline</h2>
                <span className="text-xs text-text-tertiary">{filtered.length} events</span>
              </div>
              <div className="divide-y divide-border">
                {filtered.map((log, idx) => {
                  const colors = getActionColors(log.action);
                  return (
                    <div key={log.id} className="p-4 hover:bg-background-elevated transition-colors flex items-start gap-4">
                      {/* Timeline line */}
                      <div className="flex flex-col items-center gap-1 flex-shrink-0 mt-1">
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center ${colors.bg} ${colors.text}`}>
                          {getActionIcon(log.action)}
                        </div>
                        {idx < filtered.length - 1 && <div className="w-px h-6 bg-border-subtle" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <p className="text-sm font-medium text-text-primary">{getActionLabel(log.action)}</p>
                          <Badge variant={log.status === 'success' ? 'success' : 'danger'} className="text-[10px]">
                            {log.status}
                          </Badge>
                        </div>
                        {log.details && (
                          <p className="text-xs text-text-secondary mt-0.5 truncate">{log.details}</p>
                        )}
                        <div className="flex items-center gap-3 mt-1">
                          <span className="text-[11px] text-text-tertiary">{relativeTime(log.createdAt)}</span>
                          {log.resourceType && (
                            <span className="text-[11px] text-text-tertiary font-mono bg-background-elevated px-1.5 rounded">
                              {log.resourceType}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Card>
          </div>

          {/* Summary Sidebar */}
          <div className="space-y-4">
            <Card className="bg-background-surface">
              <CardContent className="p-6">
                <h3 className="text-sm font-semibold text-text-primary mb-4">Activity Summary</h3>
                <div className="space-y-3">
                  {[
                    { label: 'APIs Generated', action: 'api_generated' as ActivityAction, color: 'text-brand-primary' },
                    { label: 'API Executions', action: 'api_executed' as ActivityAction, color: 'text-status-info' },
                    { label: 'Marketplace', action: 'marketplace_published' as ActivityAction, color: 'text-[#bc8cff]' },
                    { label: 'Purchases', action: 'marketplace_purchased' as ActivityAction, color: 'text-status-warning' },
                  ].map(item => {
                    const count = filtered.filter(l => l.action === item.action).length;
                    return (
                      <div key={item.label} className="flex items-center justify-between">
                        <span className="text-sm text-text-secondary">{item.label}</span>
                        <span className={`text-sm font-bold ${item.color}`}>{count}</span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            <Card className="bg-background-surface">
              <CardContent className="p-6">
                <h3 className="text-sm font-semibold text-text-primary mb-4">Recent Actions</h3>
                <div className="space-y-2">
                  {filtered.slice(0, 5).map(log => {
                    const colors = getActionColors(log.action);
                    return (
                      <div key={log.id} className="flex items-center gap-2 text-xs text-text-secondary">
                        <span className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${colors.bg} ${colors.text}`}>
                          {getActionIcon(log.action)}
                        </span>
                        <span className="flex-1 truncate">{getActionLabel(log.action)}</span>
                        <span className="text-text-tertiary flex-shrink-0">{relativeTime(log.createdAt)}</span>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
