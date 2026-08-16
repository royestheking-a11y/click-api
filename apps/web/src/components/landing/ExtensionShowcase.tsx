'use client';

import React from 'react';
import { FadeIn } from './FadeIn';

// ─── Extension Panel Mockup ───────────────────────────────────

function ExtensionPanel() {
  const [status, setStatus] = React.useState<'idle' | 'recording' | 'stopped' | 'uploading' | 'done'>('idle');
  const [actionCount, setActionCount] = React.useState(0);

  // Simulate recording demo
  const handleRecord = () => {
    if (status !== 'idle') return;
    setStatus('recording');
    setActionCount(0);
    const interval = setInterval(() => {
      setActionCount((c) => {
        if (c >= 5) { clearInterval(interval); return c; }
        return c + 1;
      });
    }, 800);
  };

  const handleStop = () => {
    if (status !== 'recording') return;
    setStatus('stopped');
  };

  const handleUpload = () => {
    if (status !== 'stopped') return;
    setStatus('uploading');
    setTimeout(() => setStatus('done'), 2200);
  };

  const handleReset = () => {
    setStatus('idle');
    setActionCount(0);
  };

  const statusMessages: Record<typeof status, string> = {
    idle: 'Ready to record',
    recording: `Capturing actions... (${actionCount})`,
    stopped: 'Recording complete',
    uploading: 'Uploading to AI...',
    done: '✅ API generated!',
  };

  return (
    <div className="w-[280px] rounded-xl border border-border bg-background-elevated shadow-[0_24px_60px_rgba(0,0,0,0.5)] overflow-hidden font-sans">
      {/* Extension header */}
      <div className="flex items-center justify-between px-4 py-3 bg-background border-b border-border">
        <div className="flex items-center gap-2">
          <div className="w-5 h-5 rounded bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center">
            <span className="text-white text-2xs font-bold">⚡</span>
          </div>
          <span className="text-sm font-semibold text-text-primary">ClickAPI</span>
        </div>
        <span className="text-2xs text-text-tertiary">v1.0.0</span>
      </div>

      <div className="p-4 space-y-3">
        {/* User info */}
        <div className="flex items-center gap-2.5 p-2.5 rounded-lg bg-background border border-border">
          <div className="w-7 h-7 rounded-full bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center flex-shrink-0">
            <span className="text-white text-2xs font-bold">JD</span>
          </div>
          <div>
            <p className="text-xs font-medium text-text-primary">John Doe</p>
            <p className="text-2xs text-text-tertiary">Pro Plan</p>
          </div>
          <div className="ml-auto w-2 h-2 rounded-full bg-status-success" />
        </div>

        {/* Status bar */}
        <div className={`rounded-lg border px-3 py-2 transition-all duration-300 ${
          status === 'recording' ? 'border-status-danger/30 bg-status-danger/5' :
          status === 'done' ? 'border-status-success/30 bg-status-success/5' :
          status === 'uploading' ? 'border-brand-primary/30 bg-brand-primary/5' :
          'border-border bg-background'
        }`}>
          <div className="flex items-center gap-2">
            {status === 'recording' && (
              <div className="w-2 h-2 rounded-full bg-status-danger animate-pulse flex-shrink-0" />
            )}
            {status === 'uploading' && (
              <div className="w-3 h-3 rounded-full border-2 border-brand-primary/30 border-t-brand-primary animate-spin flex-shrink-0" />
            )}
            <span className={`text-xs font-medium ${
              status === 'recording' ? 'text-status-danger' :
              status === 'done' ? 'text-status-success' :
              status === 'uploading' ? 'text-brand-primary' :
              'text-text-secondary'
            }`}>
              {statusMessages[status]}
            </span>
          </div>
          {status === 'uploading' && (
            <div className="mt-2 h-1 rounded-full bg-background overflow-hidden">
              <div className="h-full rounded-full bg-brand-primary" style={{ animation: 'ext-progress 2.2s ease-out forwards' }} />
              <style>{`@keyframes ext-progress { from { width: 0% } to { width: 100% } }`}</style>
            </div>
          )}
        </div>

        {/* Captured actions list */}
        {(status === 'recording' || status === 'stopped') && actionCount > 0 && (
          <div className="rounded-lg border border-border bg-background p-2.5 space-y-1 max-h-28 overflow-auto">
            {[
              '👆 Clicked login button',
              '⌨️ Typed email address',
              '⌨️ Typed password',
              '👆 Clicked "Sign In"',
              '🧭 Navigated to dashboard',
            ].slice(0, actionCount).map((action, i) => (
              <div key={i} className="flex items-center gap-2 text-2xs text-text-secondary">
                <span className="text-text-tertiary font-mono">{String(i + 1).padStart(2, '0')}</span>
                <span>{action}</span>
              </div>
            ))}
          </div>
        )}

        {/* API result */}
        {status === 'done' && (
          <div className="rounded-lg border border-status-success/20 bg-status-success/5 p-2.5">
            <p className="text-2xs text-text-tertiary mb-1">Generated endpoint:</p>
            <div className="font-mono text-xs bg-background rounded p-1.5 text-text-primary">
              POST /api/login-flow
            </div>
          </div>
        )}

        {/* Buttons */}
        <div className="flex gap-2">
          {/* Record */}
          <button
            id="ext-record-btn"
            onClick={handleRecord}
            disabled={status !== 'idle'}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-status-danger hover:bg-status-danger/90 disabled:opacity-40 disabled:cursor-not-allowed text-white text-xs font-semibold transition-colors"
          >
            <div className="w-2.5 h-2.5 rounded-full bg-white" />
            Record
          </button>
          {/* Stop */}
          <button
            id="ext-stop-btn"
            onClick={handleStop}
            disabled={status !== 'recording'}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-background-surface border border-border-strong hover:border-border-brand disabled:opacity-40 disabled:cursor-not-allowed text-text-primary text-xs font-semibold transition-colors"
          >
            <div className="w-2.5 h-2.5 rounded-sm bg-text-secondary" />
            Stop
          </button>
        </div>

        {/* Upload / Reset */}
        {status === 'stopped' && (
          <button
            id="ext-upload-btn"
            onClick={handleUpload}
            className="w-full py-2 rounded-lg bg-brand-primary hover:bg-brand-primary-hover text-white text-xs font-semibold transition-colors"
          >
            Upload & Generate API
          </button>
        )}
        {status === 'done' && (
          <button
            onClick={handleReset}
            className="w-full py-2 rounded-lg bg-background-surface border border-border text-text-secondary hover:text-text-primary text-xs font-medium transition-colors"
          >
            Record New Workflow
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Extension Showcase ────────────────────────────────────────

export function ExtensionShowcase() {
  return (
    <section
      id="extension"
      className="py-24 bg-background"
      aria-labelledby="extension-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          {/* Left — Extension mockup */}
          <FadeIn direction="right">
            <div className="flex justify-center lg:justify-start">
              <div className="relative">
                <ExtensionPanel />
                {/* Glow */}
                <div
                  className="absolute -inset-10 -z-10 rounded-2xl opacity-30"
                  style={{ background: 'radial-gradient(circle, rgba(108,92,231,0.3) 0%, transparent 70%)' }}
                  aria-hidden="true"
                />
              </div>
            </div>
          </FadeIn>

          {/* Right — Copy */}
          <div className="space-y-6">
            <FadeIn delay={0}>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border bg-background-elevated text-xs font-medium text-text-secondary">
                Chrome Extension
              </div>
            </FadeIn>
            <FadeIn delay={60}>
              <h2
                id="extension-heading"
                className="font-heading text-3xl sm:text-4xl font-bold text-text-primary"
              >
                Record Anything.
                <br />
                <span className="text-brand-primary">From Anywhere.</span>
              </h2>
            </FadeIn>
            <FadeIn delay={120}>
              <p className="text-text-secondary leading-relaxed">
                The ClickAPI Chrome Extension sits quietly in your browser. When you're ready, hit Record — it captures every click, input, and navigation with surgical precision.
              </p>
            </FadeIn>
            <FadeIn delay={180}>
              <ul className="space-y-3">
                {[
                  { title: 'One-click recording', desc: 'No configuration needed. Just install and record.' },
                  { title: 'Works on any website', desc: 'E-commerce, SaaS tools, internal dashboards — everything.' },
                  { title: 'Automatic upload', desc: 'Recordings are encrypted and sent directly to ClickAPI for AI analysis.' },
                ].map(({ title, desc }) => (
                  <li key={title} className="flex items-start gap-3">
                    <div className="w-5 h-5 rounded-full bg-brand-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <svg viewBox="0 0 24 24" fill="none" stroke="#6C5CE7" strokeWidth="2.5" className="w-3 h-3">
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-text-primary">{title}</span>
                      <span className="text-sm text-text-secondary"> — {desc}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </FadeIn>
            <FadeIn delay={240}>
              <div className="flex flex-wrap gap-3 pt-2">
                <a
                  href="#"
                  id="install-extension-btn"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-brand-primary hover:bg-brand-primary-hover text-white text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5"
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
                    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" />
                  </svg>
                  Install Extension
                </a>
                <span className="inline-flex items-center gap-1.5 px-3 py-2.5 text-xs text-text-tertiary">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                  Free to install
                </span>
              </div>
            </FadeIn>
          </div>
        </div>
      </div>
    </section>
  );
}
