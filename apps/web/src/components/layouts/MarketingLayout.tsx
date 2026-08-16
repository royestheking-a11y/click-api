'use client';

import React from 'react';
import { Navbar } from '@/components/ui/Navbar';

interface MarketingLayoutProps {
  children: React.ReactNode;
}

export function MarketingLayout({ children }: MarketingLayoutProps) {
  return (
    <div className="min-h-dvh flex flex-col bg-background">
      <Navbar />
      <main className="flex-1">
        {children}
      </main>
      <footer className="border-t border-border py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center">
                <span className="text-white text-xs font-bold">⚡</span>
              </div>
              <span className="font-heading font-semibold text-text-primary">ClickAPI</span>
            </div>
            <p className="text-text-tertiary text-sm">
              © {new Date().getFullYear()} ClickAPI. Turn Browser Actions into Secure APIs.
            </p>
            <div className="flex items-center gap-6 text-sm text-text-secondary">
              <a href="/pricing" className="hover:text-text-primary transition-colors">Pricing</a>
              <a href="/documentation" className="hover:text-text-primary transition-colors">Docs</a>
              <a href="/privacy" className="hover:text-text-primary transition-colors">Privacy</a>
              <a href="/terms" className="hover:text-text-primary transition-colors">Terms</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
