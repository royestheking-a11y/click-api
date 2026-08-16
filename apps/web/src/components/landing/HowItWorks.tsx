'use client';

import React from 'react';
import { cn } from '@/components/ui';
import { FadeIn } from './FadeIn';

interface Step {
  number: string;
  title: string;
  description: string;
  icon: React.ReactNode;
}

const STEPS: Step[] = [
  {
    number: '01',
    title: 'Install Chrome Extension',
    description: 'Add the ClickAPI extension to Chrome in one click. It integrates seamlessly with any website you visit.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="w-6 h-6">
        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" />
        <path d="M12 8v8M8 12h8" />
      </svg>
    ),
  },
  {
    number: '02',
    title: 'Record Your Workflow',
    description: 'Navigate to any website, hit Record, and perform your workflow naturally. Every click, input, and navigation is captured.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="w-6 h-6">
        <circle cx="12" cy="12" r="10" />
        <circle cx="12" cy="12" r="4" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  {
    number: '03',
    title: 'AI Generates Your API',
    description: 'Upload the recording and let AI analyze the workflow. It identifies parameters, outputs, and security requirements automatically.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="w-6 h-6">
        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
      </svg>
    ),
  },
  {
    number: '04',
    title: 'Run API from Dashboard',
    description: 'Your API is live. Execute it with a simple HTTP call from anywhere — no servers, no infrastructure, no code needed.',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="w-6 h-6">
        <polyline points="5 3 19 12 5 21 5 3" />
      </svg>
    ),
  },
];

function StepCard({ step, index, total }: { step: Step; index: number; total: number }) {
  const isLast = index === total - 1;
  return (
    <FadeIn delay={index * 100}>
      <div className="relative flex flex-col items-center text-center lg:text-left lg:items-start">
        {/* Connector line (desktop) */}
        {!isLast && (
          <div
            className="hidden lg:block absolute top-7 left-[calc(100%_-_0px)] w-full h-px border-t border-dashed border-border"
            style={{ left: 'calc(50% + 28px)', width: 'calc(100% - 56px)' }}
            aria-hidden="true"
          />
        )}

        {/* Icon circle */}
        <div className="relative z-10 w-14 h-14 rounded-xl border border-border bg-background-elevated flex items-center justify-center text-brand-primary mb-5 group-hover:border-brand-primary/40 transition-colors">
          {step.icon}
          {/* Number badge */}
          <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-brand-primary text-white text-2xs font-bold flex items-center justify-center">
            {index + 1}
          </span>
        </div>

        <div className="max-w-xs">
          <p className="text-2xs font-mono text-brand-primary/60 mb-1 uppercase tracking-widest">
            Step {step.number}
          </p>
          <h3 className="font-heading font-semibold text-base text-text-primary mb-2">
            {step.title}
          </h3>
          <p className="text-sm text-text-secondary leading-relaxed">
            {step.description}
          </p>
        </div>
      </div>
    </FadeIn>
  );
}

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="py-24 bg-background-surface border-t border-b border-border"
      aria-labelledby="how-it-works-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <FadeIn>
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border bg-background text-xs font-medium text-text-secondary mb-4">
              Simple 4-Step Process
            </div>
            <h2
              id="how-it-works-heading"
              className="font-heading text-3xl sm:text-4xl font-bold text-text-primary mb-4"
            >
              From Recording to API in Minutes
            </h2>
            <p className="text-text-secondary max-w-lg mx-auto">
              No DevOps experience needed. No code to write. Just record, upload, and run.
            </p>
          </div>
        </FadeIn>

        {/* Steps */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 lg:gap-8 relative">
          {STEPS.map((step, i) => (
            <StepCard key={step.number} step={step} index={i} total={STEPS.length} />
          ))}
        </div>
      </div>
    </section>
  );
}
