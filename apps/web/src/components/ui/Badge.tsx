'use client';

import React from 'react';
import { cn } from './Button';

// ─── Badge ───────────────────────────────────────────────────

export type BadgeVariant =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'outline'
  | 'brand'
  | 'neutral';

export type BadgeSize = 'sm' | 'md';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  dot?: boolean;
  children?: React.ReactNode;
}

const badgeVariants: Record<BadgeVariant, string> = {
  default: 'bg-background-elevated text-text-secondary border border-border',
  primary: 'bg-brand-primary-light text-brand-primary border border-brand-primary/20',
  secondary: 'bg-brand-secondary-light text-brand-secondary border border-brand-secondary/20',
  success: 'bg-status-success-light text-status-success border border-status-success/20',
  warning: 'bg-status-warning-light text-status-warning border border-status-warning/20',
  danger: 'bg-status-danger-light text-status-danger border border-status-danger/20',
  info: 'bg-status-info-light text-status-info border border-status-info/20',
  outline: 'bg-transparent text-text-secondary border border-border-strong',
  brand: 'bg-brand-primary-light text-brand-primary border border-brand-primary/20',
  neutral: 'bg-background-elevated text-text-secondary border border-border',
};

const badgeSizes: Record<BadgeSize, string> = {
  sm: 'text-2xs px-1.5 py-0.5 rounded-md',
  md: 'text-xs px-2 py-1 rounded-md',
};

export function Badge({
  variant = 'default',
  size = 'md',
  dot = false,
  children,
  className,
  ...props
}: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 font-medium',
        badgeVariants[variant],
        badgeSizes[size],
        className
      )}
      {...props}
    >
      {dot && (
        <span
          className={cn(
            'w-1.5 h-1.5 rounded-full flex-shrink-0',
            variant === 'success' && 'bg-status-success',
            variant === 'warning' && 'bg-status-warning',
            variant === 'danger' && 'bg-status-danger',
            variant === 'primary' && 'bg-brand-primary',
            variant === 'secondary' && 'bg-brand-secondary',
            variant === 'info' && 'bg-status-info',
            (variant === 'default' || variant === 'outline') && 'bg-text-tertiary'
          )}
        />
      )}
      {children}
    </span>
  );
}
