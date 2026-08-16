'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { apiClient } from '@/services/api';
import { Api } from '@clickapi/types';
import { Button, Card, CardContent, Badge, LoadingState } from '@/components/ui';

export default function ApiSuccessPage() {
  const params = useParams();
  const router = useRouter();
  const [api, setApi] = useState<Api | null>(null);
  const [loading, setLoading] = useState(true);
  const [copiedEndpoint, setCopiedEndpoint] = useState(false);
  const [copiedToken, setCopiedToken] = useState(false);
  const [tokenVisible, setTokenVisible] = useState(false);

  useEffect(() => {
    const fetchApi = async () => {
      try {
        const response = await apiClient.get(`/apis/${params.id}`);
        setApi(response.data.data.api);
      } catch (error) {
        console.error('Failed to fetch API', error);
      } finally {
        setLoading(false);
      }
    };
    fetchApi();
  }, [params.id]);

  if (loading) return <LoadingState text="Finalizing your API..." className="min-h-[60vh]" />;
  if (!api) return <div className="text-center py-20">API not found.</div>;

  const endpointUrl = `https://api.clickapi.app${api.endpoints[0]?.path}`;

  const handleCopy = (text: string, type: 'endpoint' | 'token') => {
    navigator.clipboard.writeText(text);
    if (type === 'endpoint') {
      setCopiedEndpoint(true);
      setTimeout(() => setCopiedEndpoint(false), 2000);
    } else {
      setCopiedToken(true);
      setTimeout(() => setCopiedToken(false), 2000);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-8 animate-fade-in py-10">
      
      {/* Success Animation Header */}
      <div className="flex flex-col items-center text-center space-y-4">
        <div className="w-20 h-20 rounded-full bg-status-success/20 flex items-center justify-center animate-bounce-slow border-2 border-status-success/40">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" className="w-10 h-10 text-status-success">
            <path d="M20 6L9 17l-5-5" />
          </svg>
        </div>
        <h1 className="text-3xl font-heading font-bold text-text-primary tracking-tight">API Generated Successfully!</h1>
        <p className="text-text-secondary">Your automated workflow is now exposed as a secure private API.</p>
      </div>

      <Card className="border-border-brand bg-brand-primary-light/5 shadow-brand-lg">
        <CardContent className="p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-border-subtle pb-4">
            <div>
              <h2 className="text-xl font-bold text-text-primary">{api.name}</h2>
              <p className="text-sm text-text-secondary mt-1">{api.description}</p>
            </div>
            <Badge variant="success" className="uppercase tracking-widest">{api.status}</Badge>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider">API Endpoint</label>
            <div className="flex items-center bg-background-elevated border border-border rounded-lg overflow-hidden">
              <div className="px-4 py-3 bg-background border-r border-border font-mono text-sm font-bold text-brand-primary">
                {api.endpoints[0]?.method}
              </div>
              <div className="px-4 py-3 font-mono text-sm text-text-primary flex-1 truncate">
                {endpointUrl}
              </div>
              <button 
                onClick={() => handleCopy(endpointUrl, 'endpoint')}
                className="px-4 py-3 hover:bg-background-surface text-text-secondary transition-colors border-l border-border"
                title="Copy Endpoint"
              >
                {copiedEndpoint ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4 text-status-success"><path d="M20 6L9 17l-5-5"/></svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>
                )}
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-semibold text-text-secondary uppercase tracking-wider">Authentication Token</label>
            <div className="flex items-center bg-background-elevated border border-border rounded-lg overflow-hidden">
              <div className="px-4 py-3 font-mono text-sm text-text-primary flex-1 truncate">
                {tokenVisible ? api.apiToken : '•'.repeat(40)}
              </div>
              <button 
                onClick={() => setTokenVisible(!tokenVisible)}
                className="px-4 py-3 hover:bg-background-surface text-text-secondary transition-colors border-l border-border"
                title={tokenVisible ? 'Hide Token' : 'Reveal Token'}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
              </button>
              <button 
                onClick={() => handleCopy(api.apiToken, 'token')}
                className="px-4 py-3 hover:bg-background-surface text-text-secondary transition-colors border-l border-border"
                title="Copy Token"
              >
                {copiedToken ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4 text-status-success"><path d="M20 6L9 17l-5-5"/></svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1"/></svg>
                )}
              </button>
            </div>
            <p className="text-xs text-status-warning flex items-center gap-1 mt-2">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              Keep this token secure. Do not expose it in client-side code.
            </p>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center justify-center gap-4">
        <Button variant="outline" size="lg" onClick={() => router.push('/dashboard/apis')}>
          Go to My APIs
        </Button>
        <Button variant="primary" size="lg" onClick={() => router.push(`/dashboard/apis/${api.id}/docs`)}>
          View API Documentation
        </Button>
      </div>

    </div>
  );
}
