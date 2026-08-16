'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from './Button';
import { useAuth } from '@/hooks/useAuth';

// ─── Sidebar Nav Items ────────────────────────────────────────

interface SidebarProps {
  isMobileMenuOpen?: boolean;
  onMobileClose?: () => void;
}

interface NavItem {
  href: string;
  label: string;
  icon: React.ReactNode;
  badge?: string | number;
}

interface NavGroup {
  label?: string;
  items: NavItem[];
}

const IconApi = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="w-4 h-4">
    <path d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
  </svg>
);

const IconDashboard = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="w-4 h-4">
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="14" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
  </svg>
);

const IconMarketplace = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="w-4 h-4">
    <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
    <polyline points="9,22 9,12 15,12 15,22" />
  </svg>
);

const IconBilling = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="w-4 h-4">
    <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
    <line x1="1" y1="10" x2="23" y2="10" />
  </svg>
);

const IconSettings = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="w-4 h-4">
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
  </svg>
);

const IconDocs = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="w-4 h-4">
    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="16" y1="13" x2="8" y2="13" />
    <line x1="16" y1="17" x2="8" y2="17" />
    <polyline points="10 9 9 9 8 9" />
  </svg>
);

const IconRunner = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="w-4 h-4">
    <polygon points="5 3 19 12 5 21 5 3" />
  </svg>
);

const IconAnalytics = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="w-4 h-4">
    <path d="M3 3v18h18" />
    <path d="M18.7 8l-5.1 5.2-2.8-2.7L7 14.3" />
  </svg>
);

const IconActivity = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="w-4 h-4">
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
  </svg>
);

const IconSupport = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="w-4 h-4">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
);

const navGroups: NavGroup[] = [
  {
    items: [
      { href: '/dashboard', label: 'Overview', icon: <IconDashboard /> },
    ],
  },
  {
    label: 'Workspace',
    items: [
      { href: '/dashboard/apis', label: 'My APIs', icon: <IconApi /> },
      { href: '/dashboard/runner', label: 'API Runner', icon: <IconRunner /> },
      { href: '/dashboard/marketplace', label: 'Marketplace', icon: <IconMarketplace /> },
    ],
  },
  {
    label: 'Account',
    items: [
      { href: '/dashboard/analytics', label: 'Analytics', icon: <IconAnalytics /> },
      { href: '/dashboard/activity', label: 'Activity Log', icon: <IconActivity /> },
      { href: '/dashboard/billing', label: 'Billing', icon: <IconBilling /> },
      { href: '/dashboard/settings', label: 'Settings', icon: <IconSettings /> },
      { href: '/dashboard/support', label: 'Support', icon: <IconSupport /> },
    ],
  },
];

// ─── Sidebar ─────────────────────────────────────────────────

export function Sidebar({ isMobileMenuOpen, onMobileClose }: SidebarProps) {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <>
      {/* Mobile overlay */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm lg:hidden"
          onClick={onMobileClose}
        />
      )}

      {/* Sidebar container */}
      <aside className={cn(
        "fixed lg:sticky top-0 left-0 z-50 w-64 border-r border-border-subtle bg-background-surface min-h-dvh flex flex-col transition-transform duration-300 ease-in-out lg:translate-x-0",
        isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        {/* Logo */}
        <div className="h-14 border-b border-border-subtle flex items-center px-4">
        <Link href="/dashboard" className="flex items-center gap-2.5 group">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center shadow-brand-sm">
            <span className="text-white text-xs font-bold">⚡</span>
          </div>
          <span className="font-heading font-bold text-base text-text-primary">ClickAPI</span>
        </Link>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Sidebar navigation">
        {navGroups.map((group, gi) => (
          <div key={gi}>
            {group.label && (
              <p className="px-2 mb-1.5 text-2xs font-semibold uppercase tracking-widest text-text-tertiary">
                {group.label}
              </p>
            )}
            <ul className="space-y-0.5">
              {group.items.map(({ href, label, icon, badge }) => {
                const isActive = pathname === href || (href !== '/dashboard' && pathname.startsWith(href));
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      className={cn(
                        'flex items-center gap-2.5 px-2 py-2 rounded-lg text-sm transition-all duration-150',
                        isActive
                          ? 'bg-brand-primary-light text-brand-primary font-medium'
                          : 'text-text-secondary hover:text-text-primary hover:bg-background-elevated'
                      )}
                      aria-current={isActive ? 'page' : undefined}
                    >
                      <span className={cn('flex-shrink-0', isActive ? 'text-brand-primary' : 'text-text-tertiary')}>
                        {icon}
                      </span>
                      <span className="flex-1">{label}</span>
                      {badge !== undefined && (
                        <span className={cn(
                          'text-xs font-medium px-1.5 py-0.5 rounded-md min-w-[1.25rem] text-center',
                          isActive ? 'bg-brand-primary text-white' : 'bg-background-elevated text-text-tertiary'
                        )}>
                          {badge}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* User section (bottom) */}
      <div className="border-t border-border-subtle p-3">
        <div className="flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-background-elevated transition-colors cursor-pointer group" onClick={logout}>
          <div className="w-8 h-8 rounded-full bg-background-elevated border border-border-subtle flex items-center justify-center flex-shrink-0 group-hover:border-status-danger/50 group-hover:text-status-danger transition-colors">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
              <polyline points="16 17 21 12 16 7" />
              <line x1="21" y1="12" x2="9" y2="12" />
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-text-primary truncate group-hover:text-status-danger transition-colors">Log out</p>
          </div>
        </div>
      </div>
    </aside>
    </>
  );
}
