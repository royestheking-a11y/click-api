'use client';

import React from 'react';
import { cn } from '@/components/ui';
import { FadeIn } from './FadeIn';

interface Feature {
  id: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  accent?: string;
}

const FEATURES: Feature[] = [
  {
    id: 'recording',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="w-5 h-5">
        <circle cx="12" cy="12" r="10" />
        <circle cx="12" cy="12" r="3" fill="currentColor" stroke="none" />
      </svg>
    ),
    title: 'Browser Recording',
    description: 'Install the Chrome Extension and record any browser workflow with one click. Every action is captured with precision.',
    accent: '#6C5CE7',
  },
  {
    id: 'ai-analysis',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="w-5 h-5">
        <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
      </svg>
    ),
    title: 'AI Workflow Analysis',
    description: 'GPT-4o analyzes your recorded actions, identifies parameters, detects authentication, and understands the workflow intent.',
    accent: '#6C5CE7',
  },
  {
    id: 'api-generation',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="w-5 h-5">
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </svg>
    ),
    title: 'One-Click API Generation',
    description: 'Your recording becomes a typed, documented REST API endpoint — complete with request schema, response format, and error codes.',
    accent: '#00D4FF',
  },
  {
    id: 'secure',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="w-5 h-5">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      </svg>
    ),
    title: 'Secure Private APIs',
    description: 'All APIs are private by default, protected by unique API keys. Control access, rotate keys, and audit usage anytime.',
    accent: '#00C48C',
  },
  {
    id: 'cloud-execution',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="w-5 h-5">
        <path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z" />
      </svg>
    ),
    title: 'Cloud Execution',
    description: 'APIs run on managed Playwright cloud infrastructure. No servers to maintain — just call your endpoint and get results.',
    accent: '#00D4FF',
  },
  {
    id: 'marketplace',
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="w-5 h-5">
        <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
        <polyline points="9 22 9 12 15 12 15 22" />
      </svg>
    ),
    title: 'API Marketplace',
    description: 'Publish your APIs to the marketplace and earn revenue. Discover pre-built workflows from the community and install them instantly.',
    accent: '#6C5CE7',
  },
];

function FeatureCard({ feature, delay }: { feature: Feature; delay: number }) {
  return (
    <FadeIn delay={delay}>
      <div
        className={cn(
          'group relative p-6 rounded-xl border border-border bg-background-surface',
          'hover:border-border-strong hover:-translate-y-1',
          'transition-all duration-300 ease-out cursor-default h-full'
        )}
      >
        {/* Icon */}
        <div
          className="inline-flex items-center justify-center w-10 h-10 rounded-lg mb-4 transition-colors duration-300"
          style={{
            backgroundColor: `${feature.accent}12`,
            color: feature.accent,
          }}
        >
          {feature.icon}
        </div>

        {/* Title */}
        <h3 className="font-heading font-semibold text-base text-text-primary mb-2">
          {feature.title}
        </h3>

        {/* Description */}
        <p className="text-sm text-text-secondary leading-relaxed">
          {feature.description}
        </p>

        {/* Hover accent */}
        <div
          className="absolute inset-x-0 bottom-0 h-px rounded-b-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{ background: `linear-gradient(90deg, transparent, ${feature.accent}40, transparent)` }}
        />
      </div>
    </FadeIn>
  );
}

export function Features() {
  return (
    <section
      id="features"
      className="py-24 bg-background"
      aria-labelledby="features-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <FadeIn>
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border bg-background-elevated text-xs font-medium text-text-secondary mb-4">
              Everything You Need
            </div>
            <h2
              id="features-heading"
              className="font-heading text-3xl sm:text-4xl font-bold text-text-primary mb-4"
            >
              Built for Developer Velocity
            </h2>
            <p className="text-text-secondary max-w-xl mx-auto leading-relaxed">
              From browser recording to deployed API — everything you need to automate workflows and ship faster.
            </p>
          </div>
        </FadeIn>

        {/* Feature grid */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {FEATURES.map((feature, i) => (
            <FeatureCard key={feature.id} feature={feature} delay={i * 60} />
          ))}
        </div>
      </div>
    </section>
  );
}
