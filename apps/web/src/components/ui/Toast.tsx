'use client';

import React from 'react';
import { cn } from './Button';

// ─── Toast System ────────────────────────────────────────────

export type ToastVariant = 'default' | 'success' | 'warning' | 'danger' | 'info' | 'destructive';

export interface Toast {
  id: string;
  title: string;
  description?: string;
  variant?: ToastVariant;
  duration?: number;
  action?: { label: string; onClick: () => void };
}

interface ToastItemProps extends Toast {
  onDismiss: (id: string) => void;
}

const toastVariants: Record<ToastVariant, { container: string; icon: React.ReactNode }> = {
  default: {
    container: 'bg-background-elevated border-border-strong',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-text-secondary">
        <path d="M13 9h-2V7h2m0 10h-2v-6h2m-1-9A10 10 0 002 12a10 10 0 0010 10 10 10 0 0010-10A10 10 0 0012 2z" />
      </svg>
    ),
  },
  success: {
    container: 'bg-status-success-light border-status-success/20',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-status-success">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
      </svg>
    ),
  },
  warning: {
    container: 'bg-status-warning-light border-status-warning/20',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-status-warning">
        <path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z" />
      </svg>
    ),
  },
  danger: {
    container: 'bg-status-danger-light border-status-danger/20',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-status-danger">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
      </svg>
    ),
  },
  info: {
    container: 'bg-status-info-light border-status-info/20',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-status-info">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z" />
      </svg>
    ),
  },
  destructive: {
    container: 'bg-status-danger-light border-status-danger/20',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-status-danger">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" />
      </svg>
    ),
  },
};

function ToastItem({ id, title, description, variant = 'default', action, onDismiss, duration = 4000 }: ToastItemProps) {
  const { container, icon } = toastVariants[variant];

  React.useEffect(() => {
    if (duration > 0) {
      const timer = setTimeout(() => onDismiss(id), duration);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [id, duration, onDismiss]);

  return (
    <div
      className={cn(
        'flex items-start gap-3 rounded-xl border px-4 py-3 shadow-card-hover',
        'animate-slide-in-right transition-all',
        'max-w-sm w-full',
        container
      )}
      role="alert"
      aria-live="assertive"
    >
      <div className="flex-shrink-0 mt-0.5">{icon}</div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-text-primary">{title}</p>
        {description && <p className="text-xs text-text-secondary mt-0.5">{description}</p>}
        {action && (
          <button
            onClick={action.onClick}
            className="mt-1.5 text-xs font-medium text-brand-primary hover:underline"
          >
            {action.label}
          </button>
        )}
      </div>
      <button
        onClick={() => onDismiss(id)}
        className="flex-shrink-0 text-text-tertiary hover:text-text-primary transition-colors"
        aria-label="Dismiss notification"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
          <path d="M18 6 6 18M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}

// ─── Toast Container ─────────────────────────────────────────

export interface ToastContainerProps {
  toasts: Toast[];
  onDismiss: (id: string) => void;
  position?: 'top-right' | 'top-center' | 'bottom-right' | 'bottom-center';
}

const positionClasses = {
  'top-right': 'top-4 right-4',
  'top-center': 'top-4 left-1/2 -translate-x-1/2',
  'bottom-right': 'bottom-4 right-4',
  'bottom-center': 'bottom-4 left-1/2 -translate-x-1/2',
};

export function ToastContainer({ toasts, onDismiss, position = 'bottom-right' }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      className={cn(
        'fixed z-50 flex flex-col gap-2 pointer-events-none',
        positionClasses[position]
      )}
      aria-label="Notifications"
    >
      {toasts.map((toast) => (
        <div key={toast.id} className="pointer-events-auto">
          <ToastItem {...toast} onDismiss={onDismiss} />
        </div>
      ))}
    </div>
  );
}
