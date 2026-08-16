'use client';

import React from 'react';
import Link from 'next/link';
import { cn } from '@/components/ui';
import { FadeIn } from './FadeIn';

interface PlanFeature {
  text: string;
  included: boolean;
}

interface Plan {
  id: string;
  name: string;
  price: string;
  period: string;
  description: string;
  badge?: string;
  highlighted: boolean;
  features: PlanFeature[];
  cta: string;
  ctaHref: string;
}

const PLANS: Plan[] = [
  {
    id: 'free',
    name: 'Free',
    price: '$0',
    period: 'forever',
    description: 'Perfect for exploring ClickAPI and small personal projects.',
    highlighted: false,
    features: [
      { text: '5 API creations / day', included: true },
      { text: '100 executions / month', included: true },
      { text: 'Private APIs', included: true },
      { text: 'Chrome Extension', included: true },
      { text: 'Basic AI analysis', included: true },
      { text: 'Marketplace selling', included: false },
      { text: 'Priority AI processing', included: false },
      { text: 'Team collaboration', included: false },
    ],
    cta: 'Get Started Free',
    ctaHref: '/signup',
  },
  {
    id: 'pro',
    name: 'Pro',
    price: '$29',
    period: 'per month',
    description: 'For professional developers and teams shipping production workflows.',
    badge: 'Most Popular',
    highlighted: true,
    features: [
      { text: 'Unlimited API creation', included: true },
      { text: '10,000 executions / month', included: true },
      { text: 'Private APIs', included: true },
      { text: 'Chrome Extension', included: true },
      { text: 'Priority AI processing', included: true },
      { text: 'Marketplace selling', included: true },
      { text: 'Team collaboration (5 seats)', included: true },
      { text: 'API analytics & logs', included: true },
    ],
    cta: 'Upgrade to Pro',
    ctaHref: '/signup?plan=pro',
  },
];

function PlanCard({ plan, delay }: { plan: Plan; delay: number }) {
  return (
    <FadeIn delay={delay}>
      <div
        className={cn(
          'relative flex flex-col rounded-xl border p-6 h-full transition-all duration-300',
          plan.highlighted
            ? 'border-brand-primary/40 bg-background-elevated shadow-brand'
            : 'border-border bg-background-surface hover:border-border-strong'
        )}
      >
        {/* Badge */}
        {plan.badge && (
          <div className="absolute -top-3 left-1/2 -translate-x-1/2">
            <span className="inline-flex items-center px-3 py-1 rounded-full bg-brand-primary text-white text-xs font-semibold">
              {plan.badge}
            </span>
          </div>
        )}

        {/* Header */}
        <div className="mb-6">
          <h3 className="font-heading text-lg font-bold text-text-primary mb-1">{plan.name}</h3>
          <p className="text-text-secondary text-sm leading-relaxed mb-4">{plan.description}</p>
          <div className="flex items-baseline gap-1.5">
            <span className="font-heading text-4xl font-bold text-text-primary">{plan.price}</span>
            <span className="text-sm text-text-tertiary">/ {plan.period}</span>
          </div>
        </div>

        {/* Features */}
        <ul className="flex-1 space-y-2.5 mb-8">
          {plan.features.map(({ text, included }) => (
            <li key={text} className="flex items-center gap-2.5 text-sm">
              {included ? (
                <div className="w-4 h-4 rounded-full bg-brand-primary/10 flex items-center justify-center flex-shrink-0">
                  <svg viewBox="0 0 24 24" fill="none" stroke="#6C5CE7" strokeWidth="2.5" className="w-2.5 h-2.5">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                </div>
              ) : (
                <div className="w-4 h-4 rounded-full bg-background flex items-center justify-center flex-shrink-0">
                  <svg viewBox="0 0 24 24" fill="none" stroke="#475569" strokeWidth="2" className="w-2.5 h-2.5">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </div>
              )}
              <span className={cn('leading-snug', included ? 'text-text-secondary' : 'text-text-tertiary line-through decoration-text-tertiary/50')}>
                {text}
              </span>
            </li>
          ))}
        </ul>

        {/* CTA */}
        <Link
          href={plan.ctaHref}
          id={`pricing-cta-${plan.id}`}
          className={cn(
            'block w-full text-center py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5',
            plan.highlighted
              ? 'bg-brand-primary hover:bg-brand-primary-hover text-white shadow-brand-sm hover:shadow-brand'
              : 'bg-background border border-border-strong hover:border-brand-primary/40 text-text-primary'
          )}
        >
          {plan.cta}
        </Link>
      </div>
    </FadeIn>
  );
}

export function PricingPreview() {
  return (
    <section
      id="pricing"
      className="py-24 bg-background-surface border-t border-b border-border"
      aria-labelledby="pricing-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <FadeIn>
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border bg-background text-xs font-medium text-text-secondary mb-4">
              Pricing
            </div>
            <h2
              id="pricing-heading"
              className="font-heading text-3xl sm:text-4xl font-bold text-text-primary mb-4"
            >
              Simple, Transparent Pricing
            </h2>
            <p className="text-text-secondary max-w-lg mx-auto">
              Start free. Upgrade when you need more power. No hidden fees, no surprises.
            </p>
          </div>
        </FadeIn>

        {/* Plans */}
        <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
          {PLANS.map((plan, i) => (
            <PlanCard key={plan.id} plan={plan} delay={i * 100} />
          ))}
        </div>

        {/* Enterprise note */}
        <FadeIn delay={200}>
          <p className="text-center text-sm text-text-tertiary mt-8">
            Need more?{' '}
            <Link href="/pricing" className="text-brand-primary hover:underline underline-offset-4">
              View full pricing →
            </Link>{' '}
            or{' '}
            <a href="mailto:hello@clickapi.com" className="text-brand-primary hover:underline underline-offset-4">
              contact us for Enterprise
            </a>
          </p>
        </FadeIn>
      </div>
    </section>
  );
}
