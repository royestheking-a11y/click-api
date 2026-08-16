'use client';

import React from 'react';
import { cn } from './Button';

// ─── Tooltip ─────────────────────────────────────────────────

export type TooltipPosition = 'top' | 'bottom' | 'left' | 'right';

export interface TooltipProps {
  content: string;
  position?: TooltipPosition;
  delay?: number;
  children: React.ReactNode;
  className?: string;
}

const positionClasses: Record<TooltipPosition, { container: string; arrow: string }> = {
  top: {
    container: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    arrow: 'top-full left-1/2 -translate-x-1/2 border-t-background-elevated border-l-transparent border-r-transparent border-b-transparent',
  },
  bottom: {
    container: 'top-full left-1/2 -translate-x-1/2 mt-2',
    arrow: 'bottom-full left-1/2 -translate-x-1/2 border-b-background-elevated border-l-transparent border-r-transparent border-t-transparent',
  },
  left: {
    container: 'right-full top-1/2 -translate-y-1/2 mr-2',
    arrow: 'left-full top-1/2 -translate-y-1/2 border-l-background-elevated border-t-transparent border-b-transparent border-r-transparent',
  },
  right: {
    container: 'left-full top-1/2 -translate-y-1/2 ml-2',
    arrow: 'right-full top-1/2 -translate-y-1/2 border-r-background-elevated border-t-transparent border-b-transparent border-l-transparent',
  },
};

export function Tooltip({ content, position = 'top', children, className }: TooltipProps) {
  const [visible, setVisible] = React.useState(false);
  const { container, arrow } = positionClasses[position];

  return (
    <div
      className={cn('relative inline-flex', className)}
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
    >
      {children}
      {visible && (
        <div
          className={cn(
            'absolute z-50 pointer-events-none',
            container
          )}
          role="tooltip"
        >
          <div className="bg-background-elevated border border-border-strong rounded-lg px-2.5 py-1.5 text-xs text-text-primary whitespace-nowrap shadow-card-hover">
            {content}
          </div>
          <div className={cn('absolute w-0 h-0 border-4', arrow)} />
        </div>
      )}
    </div>
  );
}
