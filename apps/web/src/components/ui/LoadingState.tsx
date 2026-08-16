import React from 'react';
import { cn } from '@/components/ui';

interface LoadingStateProps {
  text?: string;
  className?: string;
}

export function LoadingState({ text = 'Loading...', className }: LoadingStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-4", className)}>
      <div className="w-8 h-8 border-4 border-brand-primary/30 border-t-brand-primary rounded-full animate-spin" />
      {text && <p className="text-text-secondary text-sm font-medium">{text}</p>}
    </div>
  );
}
