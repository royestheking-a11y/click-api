'use client';

import React from 'react';
import { EmptyState, Button } from '@/components/ui';

export default function SupportPage() {
  return (
    <div className="h-[70vh] flex flex-col items-center justify-center animate-fade-in">
      <EmptyState
        title="Support"
        description="This feature is coming soon! Contact our team, read the documentation, or visit the community forums."
        size="lg"
        icon={
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="w-8 h-8">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
        }
        action={<Button variant="outline" disabled>Coming Soon</Button>}
      />
    </div>
  );
}
