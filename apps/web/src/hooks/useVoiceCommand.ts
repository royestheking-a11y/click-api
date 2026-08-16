'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { apiClient } from '@/services/api';
import { Api } from '@clickapi/types';

// ─── Types ────────────────────────────────────────────────────

export type VoiceStatus = 'idle' | 'listening' | 'processing' | 'done' | 'error' | 'unsupported';

export interface VoiceParameter {
  name: string;
  value: string;
  description: string;
}

export interface ParsedVoiceCommand {
  intent: string;
  website: string;
  baseUrl: string;
  task: string;
  taskLabel: string;
  parameters: VoiceParameter[];
  confidence: 'high' | 'medium' | 'low';
  raw: string;
}

export interface UseVoiceCommandReturn {
  status: VoiceStatus;
  transcript: string;
  command: ParsedVoiceCommand | null;
  generatedApi: Api | null;
  error: string;
  isSupported: boolean;
  startListening: () => void;
  stopListening: () => void;
  reset: () => void;
}

// ─── Hook ─────────────────────────────────────────────────────

export function useVoiceCommand(): UseVoiceCommandReturn {
  const [status, setStatus] = useState<VoiceStatus>('idle');
  const [transcript, setTranscript] = useState('');
  const [command, setCommand] = useState<ParsedVoiceCommand | null>(null);
  const [generatedApi, setGeneratedApi] = useState<Api | null>(null);
  const [error, setError] = useState('');
  const [isSupported, setIsSupported] = useState(false);

  // Use a ref to accumulate the final transcript across recognition events
  const finalTranscriptRef = useRef('');
  const recognitionRef = useRef<any>(null);

  // Check browser support client-side only
  useEffect(() => {
    setIsSupported(
      typeof window !== 'undefined' &&
        !!(
          (window as any).SpeechRecognition ||
          (window as any).webkitSpeechRecognition
        )
    );
  }, []);
  // ── Send transcript to backend ────────────────────────────
  const sendToBackend = useCallback(async (text: string) => {
    setStatus('processing');
    try {
      const res = await apiClient.post('/voice/parse-command', { transcript: text });
      setCommand(res.data.data.command);
      setGeneratedApi(res.data.data.api);
      setStatus('done');
    } catch (err: any) {
      const msg =
        err.response?.data?.error?.message ||
        'Failed to process voice command. Please try again.';
      setError(msg);
      setStatus('error');
    }
  }, []);

  // Expose debug method for E2E testing after sendToBackend is initialized
  useEffect(() => {
    if (typeof window !== 'undefined' && process.env.NODE_ENV === 'development') {
      (window as any).__SIMULATE_VOICE = (text: string) => {
        sendToBackend(text);
      };
    }
  }, [sendToBackend]);


  // ── Stop listening ────────────────────────────────────────
  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
  }, []);

  // ── Start listening ───────────────────────────────────────
  const startListening = useCallback(() => {
    if (typeof window === 'undefined') return;

    const SR =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SR) {
      setStatus('unsupported');
      return;
    }

    // Reset state
    setStatus('listening');
    setTranscript('');
    setCommand(null);
    setGeneratedApi(null);
    setError('');
    finalTranscriptRef.current = '';

    const recognition = new SR();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    recognition.maxAlternatives = 1;
    recognitionRef.current = recognition;

    // Update displayed transcript on every result event
    recognition.onresult = (event: any) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscriptRef.current += t;
        } else {
          interim += t;
        }
      }
      // Show final + current interim text to the user
      setTranscript(finalTranscriptRef.current + interim);
    };

    // When recognition ends, send the final text to the backend
    recognition.onend = () => {
      const text = finalTranscriptRef.current.trim();
      if (text) {
        sendToBackend(text);
      } else {
        setStatus('error');
        setError('No speech was detected. Please try again.');
      }
    };

    recognition.onerror = (event: any) => {
      if (event.error === 'no-speech') {
        setStatus('error');
        setError('No speech detected. Please try speaking again.');
      } else if (event.error === 'not-allowed' || event.error === 'denied') {
        setStatus('error');
        setError(
          'Microphone permission was denied. Please allow microphone access in your browser settings and try again.'
        );
      } else if (event.error === 'aborted') {
        // User manually stopped — handled by onend
      } else {
        setStatus('error');
        setError(`Microphone error: ${event.error}. Please try again.`);
      }
    };

    recognition.start();
  }, [sendToBackend]);

  // ── Reset to idle ────────────────────────────────────────
  const reset = useCallback(() => {
    if (recognitionRef.current) {
      try { recognitionRef.current.abort(); } catch (_) {}
    }
    setStatus('idle');
    setTranscript('');
    setCommand(null);
    setGeneratedApi(null);
    setError('');
    finalTranscriptRef.current = '';
  }, []);

  return {
    status,
    transcript,
    command,
    generatedApi,
    error,
    isSupported,
    startListening,
    stopListening,
    reset,
  };
}
