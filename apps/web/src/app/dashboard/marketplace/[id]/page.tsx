'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/services/api';
import { MarketplaceListing } from '@clickapi/types';
import { Card, CardContent, Badge, Button, LoadingState, Avatar, Modal } from '@/components/ui';
import { useToast } from '@/hooks/useToast';

export default function MarketplaceDetailsPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const { toast } = useToast();
  
  const [listing, setListing] = useState<MarketplaceListing | null>(null);
  const [hasPurchased, setHasPurchased] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // Payment Modal State
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);

  useEffect(() => {
    const fetchListing = async () => {
      try {
        const res = await apiClient.get(`/marketplace/${params.id}`);
        setListing(res.data.data.listing);
        setHasPurchased(res.data.data.hasPurchased);
      } catch (err: any) {
        toast({ title: 'Not Found', description: 'Listing unavailable.', variant: 'danger' });
        router.push('/dashboard/marketplace');
      } finally {
        setLoading(false);
      }
    };
    fetchListing();
  }, [params.id, router, toast]);

  const handlePurchase = async () => {
    if (!listing) return;
    setProcessingPayment(true);
    try {
      // Mock delay for bKash processing
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      await apiClient.post(`/marketplace/${listing.id}/buy`);
      toast({ title: 'Payment Successful', description: 'API added to your library.', variant: 'success' });
      setPaymentModalOpen(false);
      setHasPurchased(true);
      router.push('/dashboard/purchased-apis');
    } catch (err: any) {
      toast({ 
        title: 'Payment Failed', 
        description: err.response?.data?.error?.message || 'Transaction could not be completed.', 
        variant: 'danger' 
      });
    } finally {
      setProcessingPayment(false);
    }
  };

  if (loading) return <LoadingState text="Loading Listing..." className="min-h-[60vh]" />;
  if (!listing) return null;

  const fee = Math.floor(listing.price * 0.10);
  const sellerEarnings = listing.price - fee;
  const endpoint = listing.api.endpoints[0];

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in pb-12">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start justify-between gap-6 pb-6 border-b border-border">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-2xl bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center flex-shrink-0">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-8 h-8 text-brand-primary"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path></svg>
          </div>
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="text-3xl font-heading font-bold text-text-primary tracking-tight">{listing.api.name}</h1>
              <Badge variant="brand" className="capitalize">{listing.category.replace('-', ' ')}</Badge>
            </div>
            <p className="text-text-secondary max-w-2xl">{listing.api.description}</p>
          </div>
        </div>
        
        <div className="flex flex-col items-end gap-3 min-w-[200px]">
          <div className="text-2xl font-bold text-text-primary">
            {listing.price === 0 ? 'Free' : `$${(listing.price / 100).toFixed(2)}`}
          </div>
          {hasPurchased ? (
            <Button variant="secondary" className="w-full" onClick={() => router.push('/dashboard/purchased-apis')}>
              View in Library
            </Button>
          ) : (
            <Button variant="primary" className="w-full" onClick={() => setPaymentModalOpen(true)}>
              Buy API
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        
        {/* Main Content */}
        <div className="md:col-span-2 space-y-8">
          <section>
            <h2 className="text-xl font-bold text-text-primary mb-4">Documentation Preview</h2>
            <Card className="bg-background-surface">
              <CardContent className="p-6 prose prose-invert max-w-none">
                <p><strong>Method:</strong> <span className="font-mono text-brand-primary">{endpoint?.method}</span></p>
                <p><strong>Endpoint:</strong> <span className="font-mono">{endpoint?.path}</span></p>
                
                <h4 className="mt-6 mb-2">Required Parameters</h4>
                {endpoint?.parameters.length ? (
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="border-b border-border">
                        <th className="py-2">Name</th>
                        <th>Type</th>
                        <th>Description</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {endpoint.parameters.map(p => (
                        <tr key={p.name}>
                          <td className="py-2 font-mono text-brand-primary">{p.name}</td>
                          <td className="font-mono text-text-secondary">{p.type}</td>
                          <td>{p.description || '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="text-sm text-text-secondary">No parameters required.</p>
                )}
                
                <div className="mt-6 p-4 rounded-lg border border-status-warning/30 bg-status-warning/10 text-status-warning text-sm flex gap-3">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5 flex-shrink-0"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>
                  <p><strong>Privacy Note:</strong> The seller's actual API endpoint and access token are securely hidden. When you purchase this API, ClickAPI will proxy the requests so the seller's credentials are never exposed.</p>
                </div>
              </CardContent>
            </Card>
          </section>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card className="bg-background-surface">
            <CardContent className="p-5">
              <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-4">About the Seller</h3>
              <div className="flex items-center gap-3">
                <Avatar name={listing.author.fullName} src={listing.author.avatarUrl} />
                <div>
                  <p className="font-medium text-text-primary">{listing.author.fullName}</p>
                  <div className="flex items-center gap-1 text-xs text-status-warning">
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                    <span>{listing.rating.toFixed(1)} Rating</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className="bg-background-surface">
            <CardContent className="p-5">
              <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-4">Stats</h3>
              <ul className="space-y-3 text-sm">
                <li className="flex justify-between">
                  <span className="text-text-secondary">Version</span>
                  <span className="font-medium">v{listing.api.version}</span>
                </li>
                <li className="flex justify-between">
                  <span className="text-text-secondary">Installs</span>
                  <span className="font-medium">{listing.installCount}</span>
                </li>
                <li className="flex justify-between">
                  <span className="text-text-secondary">Published</span>
                  <span className="font-medium">{new Date(listing.publishedAt).toLocaleDateString()}</span>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Mock bKash Payment Modal */}
      <Modal 
        isOpen={paymentModalOpen} 
        onClose={() => !processingPayment && setPaymentModalOpen(false)}
        title="Complete Purchase (Sandbox)"
      >
        <div className="space-y-6 py-2">
          
          <div className="bg-[#E2136E]/10 border border-[#E2136E]/20 rounded-xl p-6 text-center space-y-2 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-[#E2136E]"></div>
            <div className="w-16 h-16 mx-auto bg-[#E2136E] rounded-full flex items-center justify-center mb-4">
              <svg viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" className="w-8 h-8"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>
            </div>
            <h3 className="text-lg font-bold text-text-primary">bKash Send Money</h3>
            <p className="text-sm text-text-secondary">You are purchasing <strong className="text-text-primary">{listing.api.name}</strong></p>
          </div>

          <div className="bg-background-surface border border-border rounded-xl p-4 space-y-3">
            <div className="flex justify-between text-sm">
              <span className="text-text-secondary">API Price</span>
              <span className="font-medium">${(listing.price / 100).toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm text-text-tertiary">
              <span>Marketplace Fee (10%)</span>
              <span>Included</span>
            </div>
            <div className="pt-3 border-t border-border flex justify-between font-bold text-lg">
              <span>Total to Pay</span>
              <span className="text-[#E2136E]">${(listing.price / 100).toFixed(2)}</span>
            </div>
          </div>
          
          <div className="text-xs text-center text-text-tertiary">
            Seller will receive ${(sellerEarnings / 100).toFixed(2)}. ClickAPI retains ${(fee / 100).toFixed(2)}.
          </div>

          <div className="flex gap-3 justify-end pt-4">
            <Button variant="outline" onClick={() => setPaymentModalOpen(false)} disabled={processingPayment}>Cancel</Button>
            <Button 
              className="bg-[#E2136E] hover:bg-[#E2136E]/90 text-white border-none" 
              onClick={handlePurchase} 
              loading={processingPayment}
            >
              Confirm Payment
            </Button>
          </div>
        </div>
      </Modal>

    </div>
  );
}
