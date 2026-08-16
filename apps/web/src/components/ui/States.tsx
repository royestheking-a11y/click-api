'use client';

import React from 'react';
import { cn } from './Button';

// ─── Empty State ──────────────────────────────────────────────

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: React.ReactNode;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const emptyStateSizes = {
  sm: { wrapper: 'py-8', icon: 'w-10 h-10', title: 'text-base', desc: 'text-sm' },
  md: { wrapper: 'py-12', icon: 'w-12 h-12', title: 'text-lg', desc: 'text-sm' },
  lg: { wrapper: 'py-20', icon: 'w-16 h-16', title: 'text-xl', desc: 'text-base' },
};

export function EmptyState({ icon, title, description, action, className, size = 'md' }: EmptyStateProps) {
  const s = emptyStateSizes[size];
  return (
    <div className={cn('flex flex-col items-center justify-center text-center px-4', s.wrapper, className)}>
      {icon && (
        <div className={cn(
          'rounded-2xl bg-background-elevated border border-border flex items-center justify-center mb-4 text-text-tertiary',
          s.icon
        )}>
          {icon}
        </div>
      )}
      <h3 className={cn('font-heading font-semibold text-text-primary mb-1.5', s.title)}>
        {title}
      </h3>
      {description && (
        <p className={cn('text-text-secondary max-w-sm leading-relaxed mb-6', s.desc)}>
          {description}
        </p>
      )}
      {action}
    </div>
  );
}

// ─── Loading State ────────────────────────────────────────────

export interface LoadingStateProps {
  text?: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const spinnerSizes = {
  sm: { spinner: 'w-5 h-5', text: 'text-sm', wrapper: 'py-8' },
  md: { spinner: 'w-8 h-8', text: 'text-sm', wrapper: 'py-12' },
  lg: { spinner: 'w-10 h-10', text: 'text-base', wrapper: 'py-20' },
};

export function LoadingState({ text = 'Loading...', size = 'md', className }: LoadingStateProps) {
  const s = spinnerSizes[size];
  return (
    <div className={cn('flex flex-col items-center justify-center text-center gap-3', s.wrapper, className)}>
      <svg
        className={cn('animate-spin text-brand-primary', s.spinner)}
        viewBox="0 0 24 24"
        fill="none"
      >
        <circle className="opacity-20" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
        <path
          className="opacity-80"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
        />
      </svg>
      {text && <p className={cn('text-text-secondary', s.text)}>{text}</p>}
    </div>
  );
}

// ─── Skeleton ─────────────────────────────────────────────────

export interface SkeletonProps {
  className?: string;
  width?: string;
  height?: string;
  rounded?: string;
}

export function Skeleton({ className, width, height, rounded = 'rounded-md' }: SkeletonProps) {
  return (
    <div
      className={cn(
        'shimmer bg-background-elevated',
        rounded,
        className
      )}
      style={{ width, height }}
      aria-hidden="true"
    />
  );
}
