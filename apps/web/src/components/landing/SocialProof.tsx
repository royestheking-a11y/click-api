'use client';

import React from 'react';
import { useInView } from '@/hooks/useInView';
import { FadeIn } from './FadeIn';

interface Stat {
  value: string;
  label: string;
  suffix?: string;
  description: string;
}

const STATS: Stat[] = [
  { value: '50', suffix: 'K+', label: 'APIs Generated', description: 'Across all workflows' },
  { value: '120', suffix: 'K+', label: 'Workflows Automated', description: 'Browser actions recorded' },
  { value: '8', suffix: 'K+', label: 'Active Users', description: 'Developers & teams' },
  { value: '85', suffix: '%', label: 'Time Saved', description: 'vs. manual API development' },
];

function AnimatedNumber({ target, suffix }: { target: number; suffix?: string }) {
  const [display, setDisplay] = React.useState(0);
  const { ref, inView } = useInView();
  const started = React.useRef(false);

  React.useEffect(() => {
    if (!inView || started.current) return;
    started.current = true;
    const duration = 1400;
    const steps = 50;
    const increment = target / steps;
    let current = 0;
    const timer = setInterval(() => {
      current = Math.min(current + increment, target);
      setDisplay(Math.floor(current));
      if (current >= target) clearInterval(timer);
    }, duration / steps);
    return () => clearInterval(timer);
  }, [inView, target]);

  return (
    <span ref={ref} className="font-heading text-4xl font-bold text-text-primary tabular-nums">
      {display}{suffix}
    </span>
  );
}

function StatCard({ stat, delay }: { stat: Stat; delay: number }) {
  return (
    <FadeIn delay={delay}>
      <div className="relative p-6 rounded-xl border border-border bg-background-surface hover:border-brand-primary/20 transition-colors duration-300 group">
        <div className="mb-1">
          <AnimatedNumber target={parseInt(stat.value)} suffix={stat.suffix} />
        </div>
        <p className="text-sm font-semibold text-text-primary mb-1">{stat.label}</p>
        <p className="text-xs text-text-tertiary">{stat.description}</p>
        {/* Accent line */}
        <div className="absolute bottom-0 left-6 right-6 h-px bg-brand-primary/0 group-hover:bg-brand-primary/20 transition-colors duration-300" />
      </div>
    </FadeIn>
  );
}

export function SocialProof() {
  return (
    <section
      id="social-proof"
      className="py-24 border-t border-b border-border bg-background"
      aria-label="Statistics"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <FadeIn>
          <div className="text-center mb-14">
            <h2 className="font-heading text-3xl font-bold text-text-primary mb-3">
              Why Developers Choose ClickAPI
            </h2>
            <p className="text-text-secondary max-w-lg mx-auto">
              Thousands of developers use ClickAPI to automate browser workflows and ship APIs faster.
            </p>
          </div>
        </FadeIn>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {STATS.map((stat, i) => (
            <StatCard key={stat.label} stat={stat} delay={i * 80} />
          ))}
        </div>
      </div>
    </section>
  );
}
