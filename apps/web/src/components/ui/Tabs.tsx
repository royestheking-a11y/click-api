'use client';

import React from 'react';
import { cn } from './Button';

// ─── Tabs ────────────────────────────────────────────────────

export interface Tab {
  id: string;
  label: string;
  icon?: React.ReactNode;
  badge?: string | number;
  disabled?: boolean;
}

export interface TabsProps {
  tabs: Tab[];
  activeTab: string;
  onChange: (id: string) => void;
  variant?: 'default' | 'pills' | 'underline';
  className?: string;
  defaultTab?: string; // ignored (activeTab takes precedence) — kept for compat
}

export function Tabs({ tabs, activeTab, onChange, variant = 'default', className }: TabsProps) {
  return (
    <div
      className={cn(
        'flex items-center gap-1',
        variant === 'default' && 'p-1 bg-background-surface rounded-xl border border-border',
        variant === 'underline' && 'border-b border-border gap-0',
        className
      )}
      role="tablist"
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;

        return (
          <button
            key={tab.id}
            role="tab"
            aria-selected={isActive}
            aria-controls={`tabpanel-${tab.id}`}
            disabled={tab.disabled}
            onClick={() => !tab.disabled && onChange(tab.id)}
            className={cn(
              'inline-flex items-center gap-1.5 font-medium text-sm transition-all duration-200',
              'disabled:opacity-40 disabled:pointer-events-none',
              variant === 'default' && cn(
                'px-3 py-1.5 rounded-lg',
                isActive
                  ? 'bg-background-elevated text-text-primary shadow-sm'
                  : 'text-text-secondary hover:text-text-primary hover:bg-background-elevated/50'
              ),
              variant === 'pills' && cn(
                'px-3 py-1.5 rounded-lg',
                isActive
                  ? 'bg-brand-primary text-white'
                  : 'text-text-secondary hover:text-text-primary hover:bg-brand-primary-light'
              ),
              variant === 'underline' && cn(
                'px-4 py-2.5 border-b-2 rounded-none -mb-px',
                isActive
                  ? 'border-brand-primary text-text-primary'
                  : 'border-transparent text-text-secondary hover:text-text-primary hover:border-border-strong'
              )
            )}
          >
            {tab.icon && <span className="flex-shrink-0">{tab.icon}</span>}
            {tab.label}
            {tab.badge !== undefined && (
              <span className={cn(
                'text-xs rounded-full px-1.5 py-0.5 min-w-[1.25rem] text-center',
                isActive
                  ? 'bg-brand-primary-light text-brand-primary'
                  : 'bg-background-elevated text-text-tertiary'
              )}>
                {tab.badge}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

// ─── Tab Panel ────────────────────────────────────────────────

export function TabPanel({
  id,
  tabId,
  activeTab,
  children,
  className,
}: {
  id?: string;
  tabId?: string; // alias for id
  activeTab: string;
  children: React.ReactNode;
  className?: string;
}) {
  const panelId = id ?? tabId ?? '';
  if (panelId !== activeTab) return null;
  return (
    <div
      id={`tabpanel-${panelId}`}
      role="tabpanel"
      className={cn('animate-fade-in', className)}
    >
      {children}
    </div>
  );
}
