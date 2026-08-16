'use client';

import React from 'react';
import { cn } from './Button';

// ─── Pagination ───────────────────────────────────────────────

export interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  showFirstLast?: boolean;
  className?: string;
}

export function Pagination({
  page,
  totalPages,
  onPageChange,
  showFirstLast = true,
  className,
}: PaginationProps) {
  const canPrev = page > 1;
  const canNext = page < totalPages;

  const pages = React.useMemo(() => {
    const items: (number | '...')[] = [];
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    items.push(1);
    if (page > 3) items.push('...');
    for (let i = Math.max(2, page - 1); i <= Math.min(totalPages - 1, page + 1); i++) {
      items.push(i);
    }
    if (page < totalPages - 2) items.push('...');
    items.push(totalPages);
    return items;
  }, [page, totalPages]);

  if (totalPages <= 1) return null;

  const btnBase =
    'h-8 min-w-[2rem] px-2 rounded-lg text-sm transition-all duration-150 flex items-center justify-center';

  return (
    <div className={cn('flex items-center gap-1', className)} aria-label="Pagination">
      {showFirstLast && (
        <button
          onClick={() => onPageChange(1)}
          disabled={!canPrev}
          className={cn(btnBase, 'text-text-tertiary hover:text-text-primary hover:bg-background-elevated disabled:opacity-30')}
          aria-label="First page"
        >
          «
        </button>
      )}
      <button
        onClick={() => canPrev && onPageChange(page - 1)}
        disabled={!canPrev}
        className={cn(btnBase, 'text-text-secondary hover:text-text-primary hover:bg-background-elevated disabled:opacity-30 gap-1')}
        aria-label="Previous page"
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
          <path d="m15 18-6-6 6-6" />
        </svg>
        Prev
      </button>

      {pages.map((p, i) =>
        p === '...' ? (
          <span key={`ellipsis-${i}`} className="px-1 text-text-tertiary text-sm">…</span>
        ) : (
          <button
            key={p}
            onClick={() => onPageChange(p)}
            aria-current={p === page ? 'page' : undefined}
            className={cn(
              btnBase,
              p === page
                ? 'bg-brand-primary text-white font-semibold'
                : 'text-text-secondary hover:text-text-primary hover:bg-background-elevated'
            )}
          >
            {p}
          </button>
        )
      )}

      <button
        onClick={() => canNext && onPageChange(page + 1)}
        disabled={!canNext}
        className={cn(btnBase, 'text-text-secondary hover:text-text-primary hover:bg-background-elevated disabled:opacity-30 gap-1')}
        aria-label="Next page"
      >
        Next
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
          <path d="m9 18 6-6-6-6" />
        </svg>
      </button>
      {showFirstLast && (
        <button
          onClick={() => onPageChange(totalPages)}
          disabled={!canNext}
          className={cn(btnBase, 'text-text-tertiary hover:text-text-primary hover:bg-background-elevated disabled:opacity-30')}
          aria-label="Last page"
        >
          »
        </button>
      )}
    </div>
  );
}
