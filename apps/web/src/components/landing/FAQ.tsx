'use client';

import React from 'react';
import { cn } from '@/components/ui';
import { FadeIn } from './FadeIn';

interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    id: 'what-is',
    question: 'What is ClickAPI?',
    answer: 'ClickAPI is an AI-powered platform that converts recorded browser workflows into secure, reusable REST APIs — without writing any code. You record your browser actions with our Chrome Extension, upload them, and our AI automatically generates a production-ready API endpoint.',
  },
  {
    id: 'how-generated',
    question: 'How are APIs generated from recordings?',
    answer: 'When you upload a recording, our AI (powered by GPT-4o) analyzes the sequence of actions, identifies input parameters, detects authentication patterns, and understands the workflow intent. It then generates a complete API specification with proper request/response schemas, documentation, and error handling.',
  },
  {
    id: 'no-code',
    question: 'Do I need programming knowledge?',
    answer: 'No programming knowledge is required to record workflows and generate APIs. However, to call your generated APIs from applications, basic HTTP knowledge (like using fetch, axios, or Postman) is helpful. The generated API documentation includes ready-to-use code snippets in popular languages.',
  },
  {
    id: 'private',
    question: 'Are my APIs and recordings private?',
    answer: 'Yes — all recordings and generated APIs are private by default. They are only accessible to you and are secured by unique API keys. Recordings are encrypted in transit and at rest. You can choose to publish APIs to the Marketplace at any time, but this requires an explicit action on your part.',
  },
  {
    id: 'extension',
    question: 'How does the Chrome Extension work?',
    answer: 'The ClickAPI Chrome Extension integrates directly into your browser. When you activate recording mode, it listens for DOM events — clicks, form inputs, navigation — and captures them as structured actions. When you stop recording, it packages and uploads the workflow to ClickAPI\'s servers securely. The extension does not capture passwords or sensitive fields by default.',
  },
  {
    id: 'sell',
    question: 'Can I sell my APIs on the Marketplace?',
    answer: 'Yes! Pro plan users can publish their APIs to the ClickAPI Marketplace and set a price. When another user purchases your API, you receive 80% of the revenue. You can also offer APIs for free to grow your reputation in the community.',
  },
  {
    id: 'limits',
    question: 'What are the API execution limits?',
    answer: 'Free plan users get 100 API executions per month. Pro plan users get 10,000 executions per month. Enterprise plans include unlimited executions. If you exceed your limit, you can upgrade your plan or purchase additional execution packs.',
  },
  {
    id: 'playwright',
    question: 'What technology runs the APIs in the cloud?',
    answer: 'ClickAPI uses Playwright — the modern browser automation library — to execute your recorded workflows in isolated, secure cloud environments. This means your APIs run with real browser context, handling JavaScript-heavy sites, dynamic content, and authentication flows reliably.',
  },
];

function AccordionItem({ item, isOpen, onToggle }: {
  item: FaqItem;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const contentId = `faq-answer-${item.id}`;
  const triggerId = `faq-trigger-${item.id}`;

  return (
    <div className={cn(
      'border rounded-xl transition-all duration-200',
      isOpen ? 'border-brand-primary/20 bg-background-elevated' : 'border-border bg-background-surface hover:border-border-strong'
    )}>
      <button
        id={triggerId}
        aria-expanded={isOpen}
        aria-controls={contentId}
        onClick={onToggle}
        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left"
      >
        <span className={cn(
          'text-sm font-medium transition-colors',
          isOpen ? 'text-text-primary' : 'text-text-secondary'
        )}>
          {item.question}
        </span>
        <div className={cn(
          'flex-shrink-0 w-5 h-5 rounded-full border flex items-center justify-center transition-all duration-200',
          isOpen ? 'border-brand-primary/40 bg-brand-primary/10 rotate-45' : 'border-border'
        )}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
            className={cn('w-3 h-3 transition-colors', isOpen ? 'text-brand-primary' : 'text-text-tertiary')}>
            <path d="M12 5v14M5 12h14" />
          </svg>
        </div>
      </button>

      <div
        id={contentId}
        role="region"
        aria-labelledby={triggerId}
        className={cn(
          'overflow-hidden transition-all duration-300 ease-out',
          isOpen ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
        )}
      >
        <p className="px-5 pb-5 text-sm text-text-secondary leading-relaxed">
          {item.answer}
        </p>
      </div>
    </div>
  );
}

export function FAQ() {
  const [openId, setOpenId] = React.useState<string>('what-is');

  const toggle = (id: string) => setOpenId((prev) => (prev === id ? '' : id));

  return (
    <section
      id="faq"
      className="py-24 bg-background-surface border-t border-b border-border"
      aria-labelledby="faq-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-[1fr_2fr] gap-16 items-start">
          {/* Left — header (sticky) */}
          <FadeIn direction="right">
            <div className="lg:sticky lg:top-24">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border bg-background text-xs font-medium text-text-secondary mb-4">
                FAQ
              </div>
              <h2
                id="faq-heading"
                className="font-heading text-3xl sm:text-4xl font-bold text-text-primary mb-4"
              >
                Frequently Asked
                <br />Questions
              </h2>
              <p className="text-text-secondary leading-relaxed mb-6">
                Everything you need to know about ClickAPI. Can't find your answer?
              </p>
              <a
                href="mailto:hello@clickapi.com"
                className="inline-flex items-center gap-2 text-sm text-brand-primary hover:text-brand-primary-hover font-medium underline-offset-4 hover:underline transition-colors"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="w-4 h-4">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                  <polyline points="22,6 12,13 2,6" />
                </svg>
                Contact Support
              </a>
            </div>
          </FadeIn>

          {/* Right — accordion */}
          <div className="space-y-2">
            {FAQ_ITEMS.map((item, i) => (
              <FadeIn key={item.id} delay={i * 40}>
                <AccordionItem
                  item={item}
                  isOpen={openId === item.id}
                  onToggle={() => toggle(item.id)}
                />
              </FadeIn>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
