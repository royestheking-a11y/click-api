'use client';

import React from 'react';
import { cn } from '@/components/ui';
import { useInView } from '@/hooks/useInView';

interface FadeInProps {
  children: React.ReactNode;
  className?: string;
  delay?: number; // ms
  direction?: 'up' | 'left' | 'right' | 'none';
}

/**
 * Wraps children in a div that fades + slides in once it enters the viewport.
 */
export function FadeIn({ children, className, delay = 0, direction = 'up' }: FadeInProps) {
  const { ref, inView } = useInView();

  const fromMap = {
    up: 'translate-y-6',
    left: '-translate-x-6',
    right: 'translate-x-6',
    none: '',
  };

  return (
    <div
      ref={ref}
      className={cn(
        'transition-all duration-700 ease-out',
        inView
          ? 'opacity-100 translate-x-0 translate-y-0'
          : `opacity-0 ${fromMap[direction]}`,
        className
      )}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}
