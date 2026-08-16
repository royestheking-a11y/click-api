'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/services/api';
import { Api } from '@clickapi/types';
import { Card, CardContent, Badge, Button, LoadingState } from '@/components/ui';

export default function PurchasedApisPage() {
  const router = useRouter();
  const [apis, setApis] = useState<Api[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPurchases = async () => {
      try {
        const res = await apiClient.get('/marketplace/me/purchases');
        setApis(res.data.data.apis);
      } catch (err) {
        console.error('Failed to load purchased APIs', err);
      } finally {
        setLoading(false);
      }
    };
    fetchPurchases();
  }, []);

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-fade-in pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-text-primary tracking-tight">Purchased APIs</h1>
          <p className="text-text-secondary mt-1 text-sm sm:text-base">Workflows you have unlocked from the marketplace.</p>
        </div>
        <Button variant="outline" onClick={() => router.push('/dashboard/marketplace')}>Browse Marketplace</Button>
      </div>

      {loading ? (
        <LoadingState text="Loading your library..." className="min-h-[40vh]" />
      ) : apis.length === 0 ? (
        <Card className="bg-background-surface">
          <CardContent className="p-12 text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-background-elevated rounded-full flex items-center justify-center mb-4 border border-border">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-8 h-8 text-text-tertiary"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20M4 4h16v15a2 2 0 0 1-2 2H6.5A2.5 2.5 0 0 1 4 19.5z"/></svg>
            </div>
            <p className="text-lg font-medium text-text-primary mb-1">Your library is empty</p>
            <p className="text-sm text-text-secondary mb-6 max-w-md">You haven't purchased any APIs yet. Visit the marketplace to discover powerful workflows to automate your tasks.</p>
            <Button variant="primary" onClick={() => router.push('/dashboard/marketplace')}>Explore Marketplace</Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {apis.map(api => (
            <Card key={api.id} className="bg-background-surface border-border-subtle group">
              <CardContent className="p-5 flex flex-col h-full">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-2">
                    <Badge variant="success">Purchased</Badge>
                    <Badge variant="brand">v{api.version}</Badge>
                  </div>
                  <span className="text-xs font-mono font-medium text-brand-primary bg-brand-primary/10 px-1.5 py-0.5 rounded">
                    {api.endpoints[0]?.method}
                  </span>
                </div>
                
                <h3 className="text-lg font-bold text-text-primary">{api.name}</h3>
                <p className="text-sm text-text-secondary mt-2 line-clamp-2 flex-1">{api.description || 'No description provided.'}</p>
                
                <div className="mt-6 pt-4 border-t border-border flex gap-3">
                  <Button variant="primary" className="flex-1" onClick={() => router.push(`/dashboard/apis/${api.id}`)}>
                    View & Run
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
