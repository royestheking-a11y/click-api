'use client';

import React from 'react';
import { cn } from './Button';

// ─── SearchBar ────────────────────────────────────────────────

export interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  onClear?: () => void;
  loading?: boolean;
  className?: string;
  id?: string;
  size?: 'sm' | 'md' | 'lg';
}

const searchSizes = {
  sm: 'h-8 text-sm pl-8 pr-8',
  md: 'h-9 text-sm pl-9 pr-9',
  lg: 'h-11 text-base pl-10 pr-10',
};

const iconSizes = {
  sm: 'w-3.5 h-3.5 left-2.5',
  md: 'w-4 h-4 left-3',
  lg: 'w-4.5 h-4.5 left-3.5',
};

export function SearchBar({
  value,
  onChange,
  placeholder = 'Search...',
  onClear,
  loading,
  className,
  id = 'search',
  size = 'md',
}: SearchBarProps) {
  return (
    <div className={cn('relative flex items-center', className)}>
      {/* Search icon / spinner */}
      <div className={cn('absolute text-text-tertiary pointer-events-none', iconSizes[size])}>
        {loading ? (
          <svg className="animate-spin" viewBox="0 0 24 24" fill="none">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" />
            <path d="m21 21-4.35-4.35" />
          </svg>
        )}
      </div>

      <input
        id={id}
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cn(
          'w-full rounded-lg bg-background-elevated border border-border-strong',
          'text-text-primary placeholder:text-text-tertiary',
          'transition-all duration-150',
          'focus:outline-none focus:ring-2 focus:ring-brand-primary/40 focus:border-brand-primary/60',
          searchSizes[size]
        )}
        aria-label={placeholder}
      />

      {/* Clear button */}
      {value && (
        <button
          type="button"
          onClick={() => { if (onClear) { onClear(); } else { onChange(''); } }}
          className="absolute right-3 text-text-tertiary hover:text-text-primary transition-colors"
          aria-label="Clear search"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
}
