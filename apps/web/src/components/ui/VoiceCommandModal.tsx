'use client';

import React, { useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Api } from '@clickapi/types';
import { useVoiceCommand, type ParsedVoiceCommand, type VoiceStatus } from '@/hooks/useVoiceCommand';

// ─── Props ────────────────────────────────────────────────────

interface VoiceCommandModalProps {
  open: boolean;
  onClose: () => void;
  /** Called when a new API has been successfully created via voice */
  onApiCreated?: (api: Api) => void;
}

// ─── Inline animations ────────────────────────────────────────

const VOICE_CSS = `
@keyframes vcWave {
  0%   { height: 4px;  }
  100% { height: 44px; }
}
@keyframes vcPulse {
  0%, 100% { transform: scale(1);   opacity: 0.25; }
  50%       { transform: scale(1.6); opacity: 0;    }
}
@keyframes vcSpin {
  from { transform: rotate(0deg); }
  to   { transform: rotate(360deg); }
}
@keyframes vcFadeIn {
  from { opacity: 0; transform: translateY(8px); }
  to   { opacity: 1; transform: translateY(0);   }
}
.vc-fade-in { animation: vcFadeIn 0.3s ease both; }
`;

// ─── Sub-components ────────────────────────────────────────────

function MicIcon({ size = 28, color = 'currentColor' }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
      <line x1="12" y1="19" x2="12" y2="23" />
      <line x1="8"  y1="23" x2="16" y2="23" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

function AlertIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  );
}

function WaveBar({ delay }: { delay: number }) {
  return (
    <div style={{
      width: 5,
      minHeight: 4,
      borderRadius: 3,
      background: 'linear-gradient(to top, #6C5CE7, #00D4FF)',
      animationName: 'vcWave',
      animationDuration: '0.7s',
      animationTimingFunction: 'ease-in-out',
      animationIterationCount: 'infinite',
      animationDirection: 'alternate',
      animationDelay: `${delay}s`,
    }} />
  );
}

function PulseRing({ delay }: { delay: number }) {
  return (
    <div style={{
      position: 'absolute',
      inset: 0,
      borderRadius: '50%',
      border: '2px solid #6C5CE7',
      animationName: 'vcPulse',
      animationDuration: '1.8s',
      animationTimingFunction: 'ease-out',
      animationIterationCount: 'infinite',
      animationDelay: `${delay}s`,
    }} />
  );
}

// ── Phase: Idle ───────────────────────────────────────────────

function IdlePhase({
  isSupported,
  onStart,
}: {
  isSupported: boolean;
  onStart: () => void;
}) {
  if (!isSupported) {
    return (
      <div className="vc-fade-in text-center py-6">
        <div style={{ color: '#FFB020', marginBottom: 16 }}><AlertIcon /></div>
        <p className="text-text-primary font-semibold mb-2">Browser Not Supported</p>
        <p className="text-text-secondary text-sm">
          Your browser does not support the Web Speech API. Please use a recent version of Chrome or Edge.
        </p>
      </div>
    );
  }

  return (
    <div className="vc-fade-in text-center py-4">
      {/* Animated mic button */}
      <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', marginBottom: 28 }}>
        <PulseRing delay={0} />
        <PulseRing delay={0.6} />
        <PulseRing delay={1.2} />
        <button
          id="vc-start-btn"
          onClick={onStart}
          style={{
            position: 'relative',
            zIndex: 1,
            width: 80,
            height: 80,
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #6C5CE7, #00D4FF)',
            border: 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 32px rgba(108, 92, 231, 0.4)',
            transition: 'transform 0.15s ease, box-shadow 0.15s ease',
          }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLElement).style.transform = 'scale(1.08)';
            (e.currentTarget as HTMLElement).style.boxShadow = '0 12px 40px rgba(108, 92, 231, 0.6)';
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLElement).style.transform = 'scale(1)';
            (e.currentTarget as HTMLElement).style.boxShadow = '0 8px 32px rgba(108, 92, 231, 0.4)';
          }}
        >
          <MicIcon size={32} color="white" />
        </button>
      </div>

      <p className="text-text-primary font-semibold text-lg mb-2">Tap to Speak</p>
      <p className="text-text-secondary text-sm max-w-sm mx-auto leading-relaxed">
        Say something like:<br />
        <span className="text-brand-primary italic">"Make me an API from WaltonBD that searches for fridge"</span>
      </p>

      <div style={{
        marginTop: 20,
        padding: '10px 16px',
        background: 'rgba(108, 92, 231, 0.08)',
        borderRadius: 10,
        border: '1px solid rgba(108, 92, 231, 0.2)',
      }}>
        <p className="text-xs text-text-tertiary">
          More examples: <span className="text-text-secondary">"Create an API from Daraz to search shoes"</span> · <span className="text-text-secondary">"Make an API from Booking.com for hotels"</span>
        </p>
      </div>
    </div>
  );
}

// ── Phase: Listening ──────────────────────────────────────────

function ListeningPhase({
  transcript,
  onStop,
}: {
  transcript: string;
  onStop: () => void;
}) {
  return (
    <div className="vc-fade-in text-center py-4">
      {/* Wave animation */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 5, height: 52, marginBottom: 20 }}>
        {[0, 0.1, 0.2, 0.3, 0.15, 0.05, 0.25].map((d, i) => (
          <WaveBar key={i} delay={d} />
        ))}
      </div>

      <div style={{
        display: 'inline-flex', alignItems: 'center', gap: 8,
        background: 'rgba(255, 90, 120, 0.1)',
        border: '1px solid rgba(255, 90, 120, 0.3)',
        borderRadius: 20, padding: '4px 14px', marginBottom: 20,
      }}>
        <div style={{ width: 8, height: 8, borderRadius: '50%', background: '#FF5C7A', animation: 'vcPulse 1s ease-in-out infinite' }} />
        <span className="text-sm font-medium" style={{ color: '#FF5C7A' }}>Listening…</span>
      </div>

      {transcript && (
        <div style={{
          background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 12, padding: '12px 16px', marginBottom: 20, textAlign: 'left',
        }}>
          <p className="text-xs text-text-tertiary mb-1 uppercase tracking-wider">Hearing:</p>
          <p className="text-text-primary text-sm italic leading-relaxed">&ldquo;{transcript}&rdquo;</p>
        </div>
      )}

      <button
        id="vc-stop-btn"
        onClick={onStop}
        style={{
          background: 'rgba(255, 92, 122, 0.12)',
          border: '1px solid rgba(255, 92, 122, 0.35)',
          borderRadius: 10,
          padding: '9px 24px',
          color: '#FF5C7A',
          fontSize: 14,
          fontWeight: 600,
          cursor: 'pointer',
          transition: 'all 0.15s ease',
        }}
        onMouseEnter={e => (e.currentTarget.style.background = 'rgba(255,92,122,0.22)')}
        onMouseLeave={e => (e.currentTarget.style.background = 'rgba(255, 92, 122, 0.12)')}
      >
        ■ Stop Recording
      </button>
    </div>
  );
}

// ── Phase: Processing ─────────────────────────────────────────

function ProcessingPhase({ transcript }: { transcript: string }) {
  return (
    <div className="vc-fade-in text-center py-6">
      <div style={{ position: 'relative', width: 60, height: 60, margin: '0 auto 20px' }}>
        <div style={{
          width: 60, height: 60, borderRadius: '50%',
          border: '3px solid rgba(108, 92, 231, 0.2)',
          borderTopColor: '#6C5CE7',
          animationName: 'vcSpin',
          animationDuration: '0.8s',
          animationTimingFunction: 'linear',
          animationIterationCount: 'infinite',
        }} />
        <div style={{ position: 'absolute', inset: 8, borderRadius: '50%', background: 'rgba(108, 92, 231, 0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <MicIcon size={18} color="#6C5CE7" />
        </div>
      </div>

      <p className="text-text-primary font-semibold mb-2">Understanding your command…</p>

      {transcript && (
        <div style={{
          background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 12, padding: '12px 16px', marginTop: 16, textAlign: 'left',
        }}>
          <p className="text-xs text-text-tertiary mb-1 uppercase tracking-wider">You said:</p>
          <p className="text-text-secondary text-sm italic">&ldquo;{transcript}&rdquo;</p>
        </div>
      )}
    </div>
  );
}

// ── Phase: Done ───────────────────────────────────────────────

const taskIcons: Record<string, string> = {
  search_products: '🛍️',
  search_flights: '✈️',
  search_hotels: '🏨',
  search_jobs: '💼',
  generic_search: '🔍',
};

const confidenceColors: Record<string, string> = {
  high: '#00C48C',
  medium: '#FFB020',
  low: '#FF5C7A',
};

function DonePhase({
  transcript,
  command,
  api,
  onRunApi,
  onCreateAnother,
}: {
  transcript: string;
  command: ParsedVoiceCommand;
  api: Api;
  onRunApi: () => void;
  onCreateAnother: () => void;
}) {
  const taskIcon = taskIcons[command.task] || '🔍';
  const confColor = confidenceColors[command.confidence] || '#00C48C';
  const searchQueryParam = command.parameters.find(p => p.name === 'searchQuery');

  return (
    <div className="vc-fade-in space-y-4">
      {/* Success header */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '12px 16px',
        background: 'rgba(0, 196, 140, 0.08)',
        border: '1px solid rgba(0, 196, 140, 0.25)',
        borderRadius: 12,
      }}>
        <div style={{ color: '#00C48C', flexShrink: 0 }}><CheckIcon /></div>
        <div>
          <p className="text-sm font-semibold" style={{ color: '#00C48C' }}>API Created Successfully!</p>
          <p className="text-xs text-text-secondary">Ready to run in API Runner</p>
        </div>
      </div>

      {/* Transcript */}
      <div style={{
        background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: 10, padding: '10px 14px',
      }}>
        <p className="text-xs text-text-tertiary mb-1 uppercase tracking-wider">You said:</p>
        <p className="text-text-secondary text-sm italic">&ldquo;{transcript}&rdquo;</p>
      </div>

      {/* Parsed intent */}
      <div style={{
        background: 'rgba(108, 92, 231, 0.06)', border: '1px solid rgba(108, 92, 231, 0.2)',
        borderRadius: 12, padding: '14px 16px',
      }}>
        <p className="text-xs text-text-tertiary mb-3 uppercase tracking-wider font-medium">Interpreted As</p>
        <div className="space-y-2">
          <IntentRow icon="🌐" label="Website">{command.website}</IntentRow>
          <IntentRow icon={taskIcon} label="Task">{command.taskLabel}</IntentRow>
          {searchQueryParam?.value && (
            <IntentRow icon="🔍" label="Search For">
              <span className="text-brand-primary font-semibold">{searchQueryParam.value}</span>
            </IntentRow>
          )}
          <IntentRow icon="📊" label="Confidence">
            <span style={{ color: confColor, fontWeight: 600, textTransform: 'capitalize' }}>
              {command.confidence}
            </span>
          </IntentRow>
        </div>
      </div>

      {/* Generated API */}
      <div style={{
        background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
        borderRadius: 12, padding: '14px 16px',
      }}>
        <p className="text-xs text-text-tertiary mb-3 uppercase tracking-wider font-medium">Generated API</p>
        <p className="text-text-primary font-semibold text-sm mb-1">{api.name}</p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span style={{
            fontSize: 11, fontWeight: 700, fontFamily: 'monospace',
            background: 'rgba(108, 92, 231, 0.15)', color: '#6C5CE7',
            padding: '2px 8px', borderRadius: 4,
          }}>{api.endpoints[0]?.method}</span>
          <span style={{ fontFamily: 'monospace', fontSize: 12, color: '#94A3B8', wordBreak: 'break-all' }}>
            {api.endpoints[0]?.path}
          </span>
        </div>
        {searchQueryParam?.value && (
          <p className="text-xs text-text-tertiary mt-2">
            Parameter: <span className="text-text-secondary font-mono">searchQuery</span> — reusable with any search term
          </p>
        )}
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 10, paddingTop: 4 }}>
        <button
          id="vc-run-api-btn"
          onClick={onRunApi}
          style={{
            flex: 1, padding: '11px 16px',
            background: 'linear-gradient(135deg, #6C5CE7, #5A4BD1)',
            border: 'none', borderRadius: 10, color: 'white',
            fontSize: 14, fontWeight: 600, cursor: 'pointer',
            boxShadow: '0 4px 16px rgba(108, 92, 231, 0.35)',
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.boxShadow = '0 6px 20px rgba(108, 92, 231, 0.5)'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.boxShadow = '0 4px 16px rgba(108, 92, 231, 0.35)'; }}
        >
          🚀 Open API Runner
        </button>
        <button
          id="vc-another-btn"
          onClick={onCreateAnother}
          style={{
            padding: '11px 16px',
            background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: 10, color: '#94A3B8',
            fontSize: 14, fontWeight: 500, cursor: 'pointer',
            transition: 'all 0.15s ease',
          }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.1)'; (e.currentTarget as HTMLElement).style.color = '#F8FAFC'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = 'rgba(255,255,255,0.06)'; (e.currentTarget as HTMLElement).style.color = '#94A3B8'; }}
        >
          + Another
        </button>
      </div>
    </div>
  );
}

function IntentRow({ icon, label, children }: { icon: string; label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
      <span style={{ fontSize: 15, flexShrink: 0 }}>{icon}</span>
      <span className="text-text-tertiary text-sm" style={{ minWidth: 70 }}>{label}</span>
      <span className="text-text-primary text-sm font-medium">{children}</span>
    </div>
  );
}

// ── Phase: Error ──────────────────────────────────────────────

function ErrorPhase({ error, onRetry }: { error: string; onRetry: () => void }) {
  return (
    <div className="vc-fade-in text-center py-6">
      <div style={{ color: '#FF5C7A', marginBottom: 16, display: 'inline-block' }}><AlertIcon /></div>
      <p className="text-text-primary font-semibold mb-2">Something went wrong</p>
      <p className="text-text-secondary text-sm mb-6 max-w-xs mx-auto leading-relaxed">{error}</p>
      <button
        id="vc-retry-btn"
        onClick={onRetry}
        style={{
          background: 'rgba(108, 92, 231, 0.12)', border: '1px solid rgba(108, 92, 231, 0.3)',
          borderRadius: 10, padding: '9px 24px', color: '#6C5CE7',
          fontSize: 14, fontWeight: 600, cursor: 'pointer',
          transition: 'all 0.15s ease',
        }}
        onMouseEnter={e => (e.currentTarget.style.background = 'rgba(108, 92, 231, 0.22)')}
        onMouseLeave={e => (e.currentTarget.style.background = 'rgba(108, 92, 231, 0.12)')}
      >
        🎤 Try Again
      </button>
    </div>
  );
}

// ─── Main Modal Component ──────────────────────────────────────

export function VoiceCommandModal({ open, onClose, onApiCreated }: VoiceCommandModalProps) {
  const router = useRouter();
  const {
    status, transcript, command, generatedApi, error,
    isSupported, startListening, stopListening, reset,
  } = useVoiceCommand();

  // Notify parent when API is created
  useEffect(() => {
    if (status === 'done' && generatedApi && onApiCreated) {
      onApiCreated(generatedApi);
    }
  }, [status, generatedApi, onApiCreated]);

  const handleClose = useCallback(() => {
    reset();
    onClose();
  }, [reset, onClose]);

  const handleOpenRunner = useCallback(() => {
    handleClose();
    router.push('/dashboard/runner');
  }, [handleClose, router]);

  if (!open) return null;

  return (
    <>
      <style>{VOICE_CSS}</style>

      <div
        role="dialog"
        aria-modal="true"
        aria-label="Voice Command"
        style={{
          position: 'fixed', inset: 0, zIndex: 9999,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          padding: 16,
        }}
      >
        {/* Backdrop */}
        <div
          style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(6px)' }}
          onClick={handleClose}
          aria-hidden="true"
        />

        {/* Modal card */}
        <div
          style={{
            position: 'relative', zIndex: 1, width: '100%', maxWidth: 520,
            background: 'linear-gradient(145deg, rgba(26,32,53,0.99) 0%, rgba(11,16,32,0.99) 100%)',
            border: '1px solid rgba(108, 92, 231, 0.3)',
            borderRadius: 24,
            padding: 28,
            boxShadow: '0 32px 80px rgba(0,0,0,0.8), 0 0 0 1px rgba(108,92,231,0.12)',
            maxHeight: '90vh',
            overflowY: 'auto',
          }}
        >
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{
                width: 42, height: 42, borderRadius: 12, flexShrink: 0,
                background: 'linear-gradient(135deg, #6C5CE7, #00D4FF)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(108, 92, 231, 0.4)',
              }}>
                <MicIcon size={22} color="white" />
              </div>
              <div>
                <h2 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: '#F8FAFC', letterSpacing: '-0.02em' }}>
                  Voice Command
                </h2>
                <p style={{ margin: 0, fontSize: 12, color: '#64748B' }}>
                  Speak naturally to create an API
                </p>
              </div>
            </div>
            <button
              onClick={handleClose}
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: '#64748B', padding: 6, borderRadius: 8,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'color 0.15s, background 0.15s',
              }}
              onMouseEnter={e => { (e.currentTarget.style.color = '#F8FAFC'); (e.currentTarget.style.background = 'rgba(255,255,255,0.06)'); }}
              onMouseLeave={e => { (e.currentTarget.style.color = '#64748B'); (e.currentTarget.style.background = 'none'); }}
              aria-label="Close"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </button>
          </div>

          {/* Divider */}
          <div style={{ height: 1, background: 'rgba(255,255,255,0.06)', marginBottom: 24 }} />

          {/* Phase content */}
          {status === 'idle' && <IdlePhase isSupported={isSupported} onStart={startListening} />}
          {status === 'unsupported' && <IdlePhase isSupported={false} onStart={startListening} />}
          {status === 'listening' && <ListeningPhase transcript={transcript} onStop={stopListening} />}
          {status === 'processing' && <ProcessingPhase transcript={transcript} />}
          {status === 'done' && command && generatedApi && (
            <DonePhase
              transcript={transcript}
              command={command}
              api={generatedApi}
              onRunApi={handleOpenRunner}
              onCreateAnother={reset}
            />
          )}
          {status === 'error' && (
            <ErrorPhase error={error} onRetry={() => { reset(); startListening(); }} />
          )}
        </div>
      </div>
    </>
  );
}
