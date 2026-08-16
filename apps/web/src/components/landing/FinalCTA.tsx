'use client';

import React from 'react';
import Link from 'next/link';
import { FadeIn } from './FadeIn';

export function FinalCTA() {
  return (
    <section
      id="cta"
      className="py-28 bg-background relative overflow-hidden"
      aria-labelledby="cta-heading"
    >
      {/* Subtle radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
        style={{
          background: 'radial-gradient(ellipse 80% 60% at 50% 50%, rgba(108,92,231,0.07) 0%, transparent 70%)',
        }}
      />
      {/* Grid */}
      <div
        className="absolute inset-0 pointer-events-none opacity-50"
        aria-hidden="true"
        style={{
          backgroundImage: `
            linear-gradient(rgba(108,92,231,0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(108,92,231,0.04) 1px, transparent 1px)
          `,
          backgroundSize: '64px 64px',
        }}
      />

      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <FadeIn>
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-brand-primary/20 bg-brand-primary/5 text-xs font-medium text-brand-primary mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-pulse-slow" />
            Get started in under 2 minutes
          </div>
        </FadeIn>

        <FadeIn delay={60}>
          <h2
            id="cta-heading"
            className="font-heading text-4xl sm:text-5xl lg:text-6xl font-bold text-text-primary tracking-tight leading-[1.08] mb-6"
          >
            Start Building Browser
            <br />APIs Today.
          </h2>
        </FadeIn>

        <FadeIn delay={120}>
          <p className="text-lg text-text-secondary max-w-xl mx-auto leading-relaxed mb-10">
            Join thousands of developers using ClickAPI to automate browser workflows and ship APIs faster than ever before.
          </p>
        </FadeIn>

        <FadeIn delay={180}>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/signup"
              id="final-cta-signup"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-lg bg-brand-primary hover:bg-brand-primary-hover text-white font-semibold text-base transition-all duration-200 shadow-brand-sm hover:shadow-brand hover:-translate-y-0.5"
            >
              Get Started Free
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </Link>
            <Link
              href="/pricing"
              id="final-cta-pricing"
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-lg border border-border-strong hover:border-brand-primary/40 bg-transparent hover:bg-background-elevated text-text-primary font-semibold text-base transition-all duration-200 hover:-translate-y-0.5"
            >
              View Pricing
            </Link>
          </div>
        </FadeIn>

        <FadeIn delay={240}>
          <p className="mt-6 text-sm text-text-tertiary">
            No credit card required · Free plan available · Cancel anytime
          </p>
        </FadeIn>
      </div>
    </section>
  );
}
