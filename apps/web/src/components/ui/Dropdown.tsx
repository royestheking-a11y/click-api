'use client';

import React from 'react';
import { cn } from './Button';

// ─── Dropdown ────────────────────────────────────────────────

export interface DropdownItem {
  id?: string;
  label: string;
  icon?: React.ReactNode;
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
  destructive?: boolean;
  separator?: boolean;
  isDivider?: boolean;  // alias for separator
  isHeader?: boolean;   // renders as a non-interactive header label
  variant?: string;     // e.g. 'danger' - maps to destructive
}

export interface DropdownProps {
  trigger: React.ReactNode;
  items: DropdownItem[];
  align?: 'left' | 'right';
  width?: string;
}

export function Dropdown({ trigger, items, align = 'right', width = 'w-52' }: DropdownProps) {
  const [open, setOpen] = React.useState(false);
  const ref = React.useRef<HTMLDivElement>(null);

  // Close on outside click
  React.useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  // Close on Escape
  React.useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [open]);

  return (
    <div ref={ref} className="relative inline-block">
      <div onClick={() => setOpen((v) => !v)} aria-haspopup="true" aria-expanded={open}>
        {trigger}
      </div>

      {open && (
        <div
          className={cn(
            'absolute z-50 mt-1.5 py-1 rounded-xl border border-border-strong',
            'bg-background-elevated shadow-card-hover animate-fade-in',
            width,
            align === 'right' ? 'right-0' : 'left-0'
          )}
          role="menu"
        >
          {items.map((item, index) => {
            const isSep = item.separator || item.isDivider;
            if (isSep) {
              return <div key={`sep-${index}`} className="my-1 h-px bg-border" />;
            }
            if (item.isHeader) {
              return (
                <div key={`hdr-${index}`} className="px-3 py-1.5 text-xs font-semibold text-text-tertiary uppercase tracking-wider truncate">
                  {item.label}
                </div>
              );
            }

            const isDestructive = item.destructive || item.variant === 'danger';

            const content = (
              <>
                {item.icon && (
                  <span className={cn(
                    'flex-shrink-0',
                    isDestructive ? 'text-status-danger' : 'text-text-tertiary'
                  )}>
                    {item.icon}
                  </span>
                )}
                <span>{item.label}</span>
              </>
            );

            const commonProps = {
              className: cn(
                'flex items-center gap-2.5 w-full px-3 py-2 text-sm transition-colors',
                isDestructive
                  ? 'text-status-danger hover:bg-status-danger-light'
                  : 'text-text-secondary hover:text-text-primary hover:bg-background-surface',
                item.disabled && 'opacity-40 pointer-events-none'
              ),
              role: 'menuitem' as const,
              onClick: () => {
                item.onClick?.();
                setOpen(false);
              },
            };

            return item.href ? (
              <a key={item.id ?? index} href={item.href} {...commonProps}>
                {content}
              </a>
            ) : (
              <button key={item.id ?? index} type="button" {...commonProps}>
                {content}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
