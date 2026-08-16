'use client';

import React from 'react';
import Link from 'next/link';
import { cn } from '@/components/ui';
import { FadeIn } from './FadeIn';

// ─── Trust Badge ─────────────────────────────────────────────

function TrustBadge({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex items-center gap-2 text-sm text-text-secondary">
      <span className="text-brand-primary">{icon}</span>
      <span>{label}</span>
    </div>
  );
}

// ─── Browser Illustration ─────────────────────────────────────

function BrowserMockup() {
  return (
    <div
      className="relative w-full max-w-lg mx-auto"
      style={{ animation: 'float-hero 6s ease-in-out infinite' }}
    >
      <style>{`
        @keyframes float-hero {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-12px); }
        }
      `}</style>

      {/* Browser chrome */}
      <div className="rounded-xl border border-border bg-background-surface shadow-[0_24px_80px_rgba(0,0,0,0.5)] overflow-hidden">
        {/* Address bar */}
        <div className="flex items-center gap-2 px-4 py-3 bg-background-elevated border-b border-border">
          <div className="flex gap-1.5">
            <div className="w-3 h-3 rounded-full bg-status-danger/60" />
            <div className="w-3 h-3 rounded-full bg-status-warning/60" />
            <div className="w-3 h-3 rounded-full bg-status-success/60" />
          </div>
          <div className="flex-1 mx-3 bg-background rounded-md px-3 py-1 text-xs text-text-tertiary font-mono">
            https://checkout.example.com
          </div>
          {/* Recording badge */}
          <div className="flex items-center gap-1.5 bg-status-danger/10 border border-status-danger/20 rounded-full px-2.5 py-1">
            <div className="w-2 h-2 rounded-full bg-status-danger animate-pulse" />
            <span className="text-2xs text-status-danger font-semibold uppercase tracking-wider">REC</span>
          </div>
        </div>

        {/* Content area */}
        <div className="p-4 space-y-3">
          {/* Step 1: Recording */}
          <div className="rounded-lg border border-border bg-background p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-text-primary">🎬 Recording Actions</span>
              <span className="text-2xs text-status-success bg-status-success-light px-2 py-0.5 rounded-full">Live</span>
            </div>
            <div className="space-y-1.5">
              {[
                { icon: '👆', action: 'Clicked "Add to Cart"', time: '0:02' },
                { icon: '⌨️', action: 'Typed shipping address', time: '0:08' },
                { icon: '👆', action: 'Clicked "Checkout"', time: '0:14' },
              ].map((item) => (
                <div key={item.time} className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-text-secondary">
                    <span>{item.icon}</span>
                    {item.action}
                  </span>
                  <span className="text-text-tertiary font-mono">{item.time}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Step 2: AI Processing */}
          <div className="rounded-lg border border-brand-primary/20 bg-brand-primary/5 p-3">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-4 h-4 rounded-full border-2 border-brand-primary/40 border-t-brand-primary animate-spin" />
              <span className="text-xs font-semibold text-brand-primary">AI Analyzing Workflow...</span>
            </div>
            <div className="space-y-1">
              <div className="h-1.5 rounded-full bg-brand-primary/10 overflow-hidden">
                <div className="h-full w-3/4 rounded-full bg-gradient-to-r from-brand-primary to-brand-secondary" />
              </div>
              <p className="text-2xs text-text-tertiary">Identifying parameters and authentication patterns</p>
            </div>
          </div>

          {/* Step 3: API Generated */}
          <div className="rounded-lg border border-status-success/20 bg-status-success/5 p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-status-success">✅ API Generated</span>
              <span className="text-2xs text-text-tertiary font-mono">v1.0</span>
            </div>
            <div className="font-mono text-xs bg-background rounded-md p-2 border border-border">
              <div className="text-brand-secondary">POST</div>
              <div className="text-text-primary">/api/checkout-flow</div>
              <div className="text-text-tertiary mt-1">{"{ email, address, cart }"}</div>
            </div>
            <div className="mt-2 flex items-center justify-between">
              <span className="text-2xs text-text-tertiary">🔒 Private • Secured by API key</span>
              <button className="text-2xs bg-brand-primary text-white px-2 py-0.5 rounded-md font-semibold">
                Copy Key
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Floating badge - top right */}
      <div className="absolute -top-3 -right-3 bg-background-elevated border border-border rounded-lg px-3 py-1.5 shadow-card">
        <div className="flex items-center gap-1.5">
          <span className="text-status-success text-xs">●</span>
          <span className="text-xs text-text-primary font-medium">3 actions captured</span>
        </div>
      </div>

      {/* Floating badge - bottom left */}
      <div className="absolute -bottom-3 -left-3 bg-background-elevated border border-border rounded-lg px-3 py-1.5 shadow-card">
        <div className="flex items-center gap-1.5 font-mono text-xs text-text-secondary">
          <span className="text-brand-secondary">▶</span>
          <span>API ready in 4.2s</span>
        </div>
      </div>
    </div>
  );
}

// ─── Hero ─────────────────────────────────────────────────────

export function Hero() {
  return (
    <section
      id="hero"
      className="relative min-h-screen flex items-center pt-16 pb-24 overflow-hidden"
      aria-label="Hero section"
    >
      {/* Subtle grid background */}
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
        style={{
          backgroundImage: `
            linear-gradient(rgba(108,92,231,0.03) 1px, transparent 1px),
            linear-gradient(90deg, rgba(108,92,231,0.03) 1px, transparent 1px)
          `,
          backgroundSize: '64px 64px',
        }}
      />
      {/* Radial glow */}
      <div
        className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full pointer-events-none"
        aria-hidden="true"
        style={{
          background: 'radial-gradient(circle, rgba(108,92,231,0.08) 0%, transparent 70%)',
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left — Content */}
          <div>
            {/* Eyebrow */}
            <FadeIn delay={0}>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-brand-primary/20 bg-brand-primary/5 text-xs font-medium text-brand-primary mb-8">
                <span className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-pulse-slow" />
                Now in Public Beta — Powered by GPT-4o
              </div>
            </FadeIn>

            {/* Headline */}
            <FadeIn delay={60}>
              <h1 className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-text-primary leading-[1.08] mb-6">
                Turn Browser Actions
                <br />
                <span className="text-brand-primary">into Secure APIs.</span>
              </h1>
            </FadeIn>

            {/* Sub-headline */}
            <FadeIn delay={120}>
              <p className="text-lg text-text-secondary leading-relaxed max-w-lg mb-8">
                Record browser workflows with a Chrome Extension, let AI understand your actions, and instantly generate secure reusable APIs — without writing a single line of code.
              </p>
            </FadeIn>

            {/* Buttons */}
            <FadeIn delay={180}>
              <div className="flex flex-wrap gap-3 mb-10">
                <Link
                  href="/signup"
                  id="hero-get-started"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-brand-primary hover:bg-brand-primary-hover text-white font-semibold text-sm transition-all duration-200 shadow-brand-sm hover:shadow-brand hover:-translate-y-0.5"
                >
                  Get Started Free
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </Link>
                <button
                  id="hero-watch-demo"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-border-strong hover:border-border-brand bg-transparent hover:bg-background-elevated text-text-primary font-semibold text-sm transition-all duration-200 hover:-translate-y-0.5"
                >
                  <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-brand-primary">
                    <path d="M8 5v14l11-7z" />
                  </svg>
                  Watch Demo
                </button>
              </div>
            </FadeIn>

            {/* Trust badges */}
            <FadeIn delay={240}>
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
                <TrustBadge
                  icon={
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                      <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm0 18a8 8 0 1 1 8-8 8 8 0 0 1-8 8zm3.7-10.7-4.2 4.2-1.7-1.7a1 1 0 0 0-1.4 1.4l2.4 2.4a1 1 0 0 0 1.4 0l4.9-4.9a1 1 0 0 0-1.4-1.4z" />
                    </svg>
                  }
                  label="AI Powered"
                />
                <TrustBadge
                  icon={
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4">
                      <circle cx="12" cy="12" r="10" />
                      <path fill="#0B1020" d="M17 12l-5 5-5-5 1.4-1.4L11 14.2V7h2v7.2l2.6-2.6L17 12z" />
                    </svg>
                  }
                  label="Chrome Extension"
                />
                <TrustBadge
                  icon={
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
                      <rect x="3" y="11" width="18" height="11" rx="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  }
                  label="Secure APIs"
                />
                <div className="w-px h-4 bg-border mx-1 hidden sm:block" />
                <span className="text-sm text-text-tertiary">No credit card required</span>
              </div>
            </FadeIn>
          </div>

          {/* Right — Browser Illustration */}
          <FadeIn delay={100} direction="left">
            <BrowserMockup />
          </FadeIn>
        </div>
      </div>
    </section>
  );
}
