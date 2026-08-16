'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, Button, Badge } from '@/components/ui';

export default function PricingPage() {
  const router = useRouter();
  const { user } = useAuth();
  const isAuthenticated = !!user;

  const handleCTA = (plan: string) => {
    if (!isAuthenticated) {
      router.push('/login');
    } else {
      router.push('/dashboard/billing');
    }
  };

  return (
    <div className="min-h-screen bg-background text-text-primary">
      {/* Basic Public Navbar Mock */}
      <div className="border-b border-border bg-background/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 font-heading font-bold text-xl cursor-pointer" onClick={() => router.push('/')}>
            <div className="w-8 h-8 rounded bg-brand-primary flex items-center justify-center">
              <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" className="w-5 h-5"><path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4 M10 17l5-5-5-5 M13.8 12H3"/></svg>
            </div>
            ClickAPI
          </div>
          <div className="flex gap-4">
            {isAuthenticated ? (
              <Button variant="outline" onClick={() => router.push('/dashboard')}>Dashboard</Button>
            ) : (
              <>
                <Button variant="ghost" onClick={() => router.push('/login')}>Log In</Button>
                <Button variant="primary" onClick={() => router.push('/signup')}>Get Started</Button>
              </>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-20 animate-fade-in">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-4">
          <Badge variant="default" className="mb-4 text-brand-primary border-brand-primary">Pricing</Badge>
          <h1 className="text-4xl md:text-5xl font-heading font-bold tracking-tight">Scale your workflow automation</h1>
          <p className="text-lg text-text-secondary">Start free, upgrade when you need unlimited power. Simple and transparent pricing for everyone.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Free Plan */}
          <Card className="bg-background-surface/50 border-border flex flex-col hover:border-border-strong transition-colors">
            <CardContent className="p-8 flex flex-col h-full">
              <div className="mb-6">
                <h3 className="text-2xl font-bold">Free</h3>
                <p className="text-sm text-text-secondary mt-2">Perfect for side projects and learning.</p>
              </div>
              <div className="mb-8">
                <span className="text-5xl font-bold">$0</span>
                <span className="text-text-tertiary">/month</span>
              </div>
              <ul className="space-y-4 mb-8 flex-1 text-sm text-text-secondary">
                <li className="flex gap-3 items-center"><svg className="w-5 h-5 text-status-success" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg> 5 API Generations per day</li>
                <li className="flex gap-3 items-center"><svg className="w-5 h-5 text-status-success" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg> 100 API Executions per month</li>
                <li className="flex gap-3 items-center"><svg className="w-5 h-5 text-status-success" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg> Private APIs</li>
                <li className="flex gap-3 items-center"><svg className="w-5 h-5 text-status-success" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg> Marketplace Access</li>
              </ul>
              <Button variant="outline" className="w-full" onClick={() => handleCTA('free')}>Start Free</Button>
            </CardContent>
          </Card>

          {/* Pro Plan */}
          <Card className="bg-brand-primary/5 border-brand-primary/30 relative flex flex-col transform md:-translate-y-4 shadow-xl">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-brand-primary text-white px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase">Most Popular</div>
            <CardContent className="p-8 flex flex-col h-full">
              <div className="mb-6">
                <h3 className="text-2xl font-bold text-brand-primary">Pro</h3>
                <p className="text-sm text-text-secondary mt-2">For professionals and heavy automation.</p>
              </div>
              <div className="mb-8">
                <span className="text-5xl font-bold">$19.99</span>
                <span className="text-text-tertiary">/month</span>
              </div>
              <ul className="space-y-4 mb-8 flex-1 text-sm text-text-secondary">
                <li className="flex gap-3 items-center text-text-primary"><svg className="w-5 h-5 text-brand-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg> <strong>Unlimited</strong> API Generations</li>
                <li className="flex gap-3 items-center"><svg className="w-5 h-5 text-brand-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg> 10,000 API Executions per month</li>
                <li className="flex gap-3 items-center"><svg className="w-5 h-5 text-brand-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg> Priority AI Processing</li>
                <li className="flex gap-3 items-center"><svg className="w-5 h-5 text-brand-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg> Marketplace Priority Support</li>
              </ul>
              <Button variant="primary" className="w-full" onClick={() => handleCTA('pro')}>Upgrade to Pro</Button>
            </CardContent>
          </Card>

          {/* Team Plan */}
          <Card className="bg-background-surface/50 border-border flex flex-col opacity-75">
            <CardContent className="p-8 flex flex-col h-full relative">
              <div className="mb-6">
                <h3 className="text-2xl font-bold text-text-secondary">Team</h3>
                <p className="text-sm text-text-tertiary mt-2">For organizations scaling together.</p>
              </div>
              <div className="mb-8">
                <span className="text-5xl font-bold text-text-secondary">$49</span>
                <span className="text-text-tertiary">/seat/mo</span>
              </div>
              <ul className="space-y-4 mb-8 flex-1 text-sm text-text-tertiary">
                <li className="flex gap-3 items-center"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg> Everything in Pro</li>
                <li className="flex gap-3 items-center"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg> Shared Workspaces</li>
                <li className="flex gap-3 items-center"><svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg> Role-based Access</li>
              </ul>
              <Button variant="outline" className="w-full pointer-events-none" disabled>Coming Soon</Button>
            </CardContent>
          </Card>

        </div>
      </div>
    </div>
  );
}
