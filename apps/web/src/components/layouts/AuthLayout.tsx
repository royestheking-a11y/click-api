'use client';

import React from 'react';
import Link from 'next/link';

interface AuthLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  footerText?: string;
  footerLinkText?: string;
  footerLinkHref?: string;
}

export function AuthLayout({
  children,
  title,
  subtitle,
  footerText,
  footerLinkText,
  footerLinkHref,
}: AuthLayoutProps) {
  return (
    <div className="min-h-dvh bg-background flex">
      {/* Left — Branding panel */}
      <div className="hidden lg:flex lg:w-1/2 xl:w-3/5 relative overflow-hidden">
        {/* Background gradient */}
        <div className="absolute inset-0 bg-gradient-to-br from-brand-primary/20 via-background to-brand-secondary/10" />
        {/* Grid pattern */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.8) 1px, transparent 1px),
              linear-gradient(90deg, rgba(255,255,255,0.8) 1px, transparent 1px)`,
            backgroundSize: '40px 40px',
          }}
        />
        <div className="relative z-10 flex flex-col justify-center px-16 xl:px-24">
          <Link href="/" className="flex items-center gap-3 mb-16">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center shadow-brand">
              <span className="text-white text-lg">⚡</span>
            </div>
            <span className="font-heading font-bold text-xl text-text-primary">ClickAPI</span>
          </Link>
          <h2 className="font-heading text-4xl xl:text-5xl font-bold text-text-primary leading-tight mb-4">
            Turn Browser Actions
            <br />
            <span className="text-gradient-brand">into Secure APIs.</span>
          </h2>
          <p className="text-text-secondary text-lg leading-relaxed mb-12 max-w-md">
            Record any browser workflow and instantly generate a production-ready API. AI-powered, no code required.
          </p>
          {/* Feature bullets */}
          <ul className="space-y-3">
            {[
              { icon: '🎬', text: 'Record browser workflows visually' },
              { icon: '🤖', text: 'AI analyzes and generates your API' },
              { icon: '🔒', text: 'Private by default, publish when ready' },
              { icon: '🚀', text: 'Execute via API key from anywhere' },
            ].map(({ icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-text-secondary text-sm">
                <span className="text-base">{icon}</span>
                {text}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Right — Form panel */}
      <div className="flex-1 flex flex-col justify-center items-center px-4 sm:px-8 py-12">
        {/* Mobile logo */}
        <Link href="/" className="flex items-center gap-2 mb-10 lg:hidden">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center">
            <span className="text-white text-sm">⚡</span>
          </div>
          <span className="font-heading font-bold text-lg text-text-primary">ClickAPI</span>
        </Link>

        <div className="w-full max-w-md">
          {(title || subtitle) && (
            <div className="mb-8">
              {title && (
                <h1 className="font-heading text-2xl font-bold text-text-primary mb-1.5">
                  {title}
                </h1>
              )}
              {subtitle && (
                <p className="text-text-secondary text-sm">{subtitle}</p>
              )}
            </div>
          )}
          {children}
          {footerText && footerLinkHref && footerLinkText && (
            <p className="text-center text-text-secondary text-sm mt-6">
              {footerText}{' '}
              <Link
                href={footerLinkHref}
                className="text-brand-primary hover:text-brand-primary-hover font-medium transition-colors"
              >
                {footerLinkText}
              </Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
