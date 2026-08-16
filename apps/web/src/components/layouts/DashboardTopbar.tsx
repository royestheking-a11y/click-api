'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { useAuth } from '@/hooks/useAuth';
import { Avatar } from '@/components/ui/Avatar';
import { Badge } from '@/components/ui/Badge';
import { Dropdown } from '@/components/ui/Dropdown';
import { apiClient } from '@/services/api';
import { Notification } from '@clickapi/types';

interface DashboardTopbarProps {
  onMenuToggle: () => void;
  isMobileMenuOpen: boolean;
}

function NotificationBell({ notifications, onMarkRead, onMarkAllRead }: {
  notifications: Notification[];
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
}) {
  const [open, setOpen] = useState(false);
  const unreadCount = notifications.filter(n => !n.read).length;

  const typeIcon = (type: string) => {
    if (type === 'success') return '✓';
    if (type === 'error') return '✗';
    if (type === 'warning') return '⚠';
    return 'ℹ';
  };

  const typeBg = (type: string) => {
    if (type === 'success') return 'bg-status-success/10 text-status-success';
    if (type === 'error') return 'bg-status-danger/10 text-status-danger';
    if (type === 'warning') return 'bg-status-warning/10 text-status-warning';
    return 'bg-brand-primary/10 text-brand-primary';
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(v => !v)}
        className="relative p-2 rounded-full text-text-secondary hover:text-text-primary hover:bg-background-elevated transition-colors"
        aria-label="Notifications"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
          <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
          <path d="M13.73 21a2 2 0 01-3.46 0" />
        </svg>
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-status-danger border-2 border-background-surface text-[9px] font-bold text-white flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          className="absolute right-0 mt-2 w-80 bg-background-elevated border border-border-strong rounded-xl shadow-card-hover z-50 animate-fade-in"
          onMouseLeave={() => setOpen(false)}
        >
          <div className="px-4 py-3 border-b border-border-subtle flex items-center justify-between">
            <h3 className="text-sm font-semibold text-text-primary">Notifications</h3>
            {unreadCount > 0 && (
              <button
                onClick={onMarkAllRead}
                className="text-xs text-brand-primary hover:underline"
              >
                Mark all read
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto divide-y divide-border">
            {notifications.length === 0 ? (
              <div className="p-6 text-center text-sm text-text-tertiary">No notifications yet</div>
            ) : (
              notifications.slice(0, 8).map(n => (
                <div
                  key={n.id}
                  className={`p-3 flex items-start gap-3 hover:bg-background-surface transition-colors cursor-default ${!n.read ? 'bg-brand-primary/3' : ''}`}
                >
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs flex-shrink-0 font-bold ${typeBg(n.type)}`}>
                    {typeIcon(n.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <p className={`text-xs font-medium truncate ${!n.read ? 'text-text-primary' : 'text-text-secondary'}`}>
                        {n.title}
                      </p>
                      {!n.read && (
                        <button
                          onClick={() => onMarkRead(n.id)}
                          className="w-1.5 h-1.5 rounded-full bg-brand-primary flex-shrink-0"
                          title="Mark as read"
                        />
                      )}
                    </div>
                    <p className="text-[11px] text-text-tertiary mt-0.5 leading-relaxed">{n.message}</p>
                    <p className="text-[10px] text-text-tertiary mt-1">
                      {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="px-4 py-3 border-t border-border-subtle">
            <Link
              href="/dashboard/activity"
              className="text-xs text-brand-primary hover:underline block text-center"
              onClick={() => setOpen(false)}
            >
              View all activity →
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

export function DashboardTopbar({ onMenuToggle, isMobileMenuOpen }: DashboardTopbarProps) {
  const { user, logout } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const fetchNotifications = useCallback(async () => {
    try {
      const res = await apiClient.get('/notifications');
      setNotifications(res.data.data.notifications);
    } catch { /* silent */ }
  }, []);

  useEffect(() => {
    fetchNotifications();
    // Poll every 30 seconds for new notifications
    const interval = setInterval(fetchNotifications, 30000);
    return () => clearInterval(interval);
  }, [fetchNotifications]);

  const handleMarkRead = async (id: string) => {
    try {
      await apiClient.patch(`/notifications/${id}/read`);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    } catch { /* silent */ }
  };

  const handleMarkAllRead = async () => {
    try {
      await apiClient.patch('/notifications/read-all');
      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    } catch { /* silent */ }
  };

  return (
    <header className="h-14 border-b border-border-subtle bg-background-surface/80 backdrop-blur-md sticky top-0 z-40 flex items-center justify-between px-4 sm:px-6">
      <div className="flex items-center gap-4 flex-1">
        {/* Mobile menu toggle */}
        <button
          className="lg:hidden p-1.5 -ml-1.5 rounded-md text-text-secondary hover:text-text-primary hover:bg-background-elevated transition-colors"
          onClick={onMenuToggle}
          aria-label="Toggle sidebar"
        >
          {isMobileMenuOpen ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>

        {/* Global Search */}
        <div className="hidden md:flex max-w-md w-full relative">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4 text-text-tertiary absolute left-3 top-1/2 -translate-y-1/2">
            <circle cx="11" cy="11" r="8" />
            <path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            type="text"
            placeholder="Search APIs, endpoints..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-background-elevated border border-border-subtle rounded-lg pl-9 pr-12 py-1.5 text-sm text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-brand-primary/50 transition-colors"
          />
          <div className="absolute right-2 top-1/2 -translate-y-1/2 px-1.5 py-0.5 rounded border border-border-subtle bg-background text-2xs text-text-tertiary font-medium font-mono hidden sm:block">
            ⌘K
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 sm:gap-4 flex-shrink-0">
        {/* Plan Badge */}
        {user && (
          <div className="hidden sm:block">
            <Badge variant="default" className="text-[10px] uppercase font-bold text-brand-primary border-brand-primary border capitalize">
              {user.subscriptionPlan} Plan
            </Badge>
          </div>
        )}

        {/* Live Notification Bell */}
        <NotificationBell
          notifications={notifications}
          onMarkRead={handleMarkRead}
          onMarkAllRead={handleMarkAllRead}
        />

        {/* User Menu */}
        {user && (
          <Dropdown
            trigger={
              <button className="flex items-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background-surface">
                <Avatar name={user.fullName} size="sm" />
              </button>
            }
            align="right"
            items={[
              { id: 'u-head', label: `Signed in as ${user.email}`, disabled: true },
              { separator: true, id: 'u-s1', label: '' },
              { id: '1', label: 'Dashboard', href: '/dashboard' },
              { id: '2', label: 'My APIs', href: '/dashboard/apis' },
              { id: '3', label: 'Analytics', href: '/dashboard/analytics' },
              { id: '4', label: 'Settings', href: '/dashboard/settings' },
              { separator: true, id: 'u-s2', label: '' },
              { id: 'out', label: 'Log out', onClick: logout, destructive: true },
            ]}
          />
        )}
      </div>
    </header>
  );
}
