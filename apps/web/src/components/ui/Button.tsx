'use client';

import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

// Utility for merging Tailwind classes
export function cn(...inputs: (string | undefined | false | null)[]): string {
  return twMerge(clsx(inputs));
}

// ─── Types ────────────────────────────────────────────────────

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'outline' | 'link';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
  isLoading?: boolean; // alias for loading
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
  children?: React.ReactNode;
}

// ─── Size map ─────────────────────────────────────────────────

const sizeClasses: Record<ButtonSize, string> = {
  xs: 'h-7 px-2.5 text-xs rounded-md gap-1.5',
  sm: 'h-8 px-3 text-sm rounded-md gap-1.5',
  md: 'h-9 px-4 text-sm rounded-lg gap-2',
  lg: 'h-11 px-6 text-base rounded-lg gap-2',
};

// ─── Variant map ──────────────────────────────────────────────

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-brand-primary hover:bg-brand-primary-hover text-white shadow-sm active:scale-[0.98]',
  secondary:
    'bg-background-elevated hover:bg-background-surface text-text-primary border border-border-strong active:scale-[0.98]',
  ghost:
    'bg-transparent hover:bg-background-elevated text-text-secondary hover:text-text-primary active:scale-[0.98]',
  danger:
    'bg-status-danger hover:bg-status-danger/90 text-white shadow-sm active:scale-[0.98]',
  outline:
    'bg-transparent hover:bg-brand-primary-light border border-brand-primary/40 text-brand-primary hover:text-brand-primary active:scale-[0.98]',
  link: 'bg-transparent text-brand-primary hover:text-brand-primary-hover underline-offset-4 hover:underline p-0 h-auto',
};

// ─── Component ────────────────────────────────────────────────

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading: loadingProp = false,
      isLoading = false,
      leftIcon,
      rightIcon,
      fullWidth = false,
      disabled,
      children,
      className,
      ...props
    },
    ref
  ) => {
    const loading = loadingProp || isLoading;
    const isDisabled = disabled || loading;

    return (
      <button
        ref={ref}
        disabled={isDisabled}
        className={cn(
          'inline-flex items-center justify-center font-medium transition-all duration-200',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background',
          'disabled:pointer-events-none disabled:opacity-40',
          sizeClasses[size],
          variantClasses[variant],
          fullWidth && 'w-full',
          className
        )}
        {...props}
      >
        {loading ? (
          <>
            <LoadingSpinner size={size} />
            {children && <span>{children}</span>}
          </>
        ) : (
          <>
            {leftIcon}
            {children && <span>{children}</span>}
            {rightIcon}
          </>
        )}
      </button>
    );
  }
);

Button.displayName = 'Button';

// ─── Loading Spinner ─────────────────────────────────────────

function LoadingSpinner({ size }: { size: ButtonSize }) {
  const spinnerSize = { xs: 12, sm: 14, md: 16, lg: 18 }[size];
  return (
    <svg
      className="animate-spin"
      width={spinnerSize}
      height={spinnerSize}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  );
}
