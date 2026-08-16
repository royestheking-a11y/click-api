'use client';

import React from 'react';

interface SidebarLayoutProps {
  children: React.ReactNode;
  sidebar: React.ReactNode;
  sidebarWidth?: string;
}

export function SidebarLayout({
  children,
  sidebar,
  sidebarWidth = 'w-64',
}: SidebarLayoutProps) {
  return (
    <div className="flex gap-8 max-w-screen-xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Sidebar */}
      <aside className={`${sidebarWidth} flex-shrink-0 hidden md:block`}>
        <div className="sticky top-20">
          {sidebar}
        </div>
      </aside>
      {/* Main content */}
      <main className="flex-1 min-w-0">
        {children}
      </main>
    </div>
  );
}
