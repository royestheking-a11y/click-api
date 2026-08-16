'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/services/api';
import { Card, CardContent, Badge, Button, LoadingState, Table, Modal } from '@/components/ui';
import { useToast } from '@/hooks/useToast';
import { useAuth } from '@/hooks/useAuth';
import { Invoice } from '@clickapi/types';

interface UsageData {
  plan: string;
  usage: {
    generatedToday: number;
    limitGenerations: number;
    executions: number;
    limitExecutions: number;
  };
}

export default function BillingPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { refreshUser } = useAuth();
  
  const [data, setData] = useState<UsageData | null>(null);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Checkout Modal
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [processing, setProcessing] = useState(false);

  const fetchData = async () => {
    try {
      const [usageRes, invRes] = await Promise.all([
        apiClient.get('/billing/usage'),
        apiClient.get('/billing/invoices')
      ]);
      setData(usageRes.data.data);
      setInvoices(invRes.data.data.invoices);
    } catch (err) {
      console.error('Failed to load billing data', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleUpgrade = async () => {
    setProcessing(true);
    try {
      await new Promise(res => setTimeout(res, 1500)); // simulate checkout
      await apiClient.post('/billing/upgrade');
      toast({ title: 'Upgraded to Pro', description: 'Your plan has been updated successfully.', variant: 'success' });
      await refreshUser();
      setCheckoutOpen(false);
      fetchData(); // Refresh UI
    } catch (err: any) {
      toast({ title: 'Upgrade Failed', description: err.response?.data?.error?.message || 'Payment failed', variant: 'danger' });
    } finally {
      setProcessing(false);
    }
  };

  if (loading) return <LoadingState text="Loading Billing Information..." className="min-h-[60vh]" />;
  if (!data) return null;

  const isPro = data.plan === 'pro';
  const genPercent = isPro ? 0 : Math.min(100, (data.usage.generatedToday / data.usage.limitGenerations) * 100);
  const execPercent = Math.min(100, (data.usage.executions / data.usage.limitExecutions) * 100);

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-fade-in pb-12">
      
      <div>
        <h1 className="text-3xl font-heading font-bold text-text-primary tracking-tight">Billing & Usage</h1>
        <p className="text-text-secondary mt-1 text-sm sm:text-base">Manage your subscription, limits, and payment history.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Current Plan Card */}
        <Card className="md:col-span-1 bg-background-surface">
          <CardContent className="p-6 h-full flex flex-col justify-between">
            <div>
              <p className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-2">Current Plan</p>
              <div className="flex items-center gap-3 mb-2">
                <h2 className="text-3xl font-bold text-text-primary capitalize">{data.plan}</h2>
                {isPro && <Badge variant="brand">Active</Badge>}
              </div>
              <p className="text-sm text-text-tertiary mb-6">
                {isPro ? 'You are on the Pro plan. Your subscription will renew next month.' : 'You are currently on the free tier.'}
              </p>
            </div>
            
            {!isPro && (
              <Button variant="primary" className="w-full" onClick={() => setCheckoutOpen(true)}>
                Upgrade to Pro
              </Button>
            )}
            {isPro && (
              <Button variant="outline" className="w-full text-status-danger border-status-danger/30 hover:bg-status-danger/10">
                Cancel Subscription
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Usage Card */}
        <Card className="md:col-span-2 bg-background-surface">
          <CardContent className="p-6 space-y-6">
            <div>
              <div className="flex justify-between items-end mb-2">
                <p className="text-sm font-medium text-text-primary">Daily API Generations</p>
                <p className="text-xs text-text-secondary">
                  {isPro ? (
                    <><span className="font-bold text-text-primary">{data.usage.generatedToday}</span> / Unlimited</>
                  ) : (
                    <><span className="font-bold text-text-primary">{data.usage.generatedToday}</span> / {data.usage.limitGenerations}</>
                  )}
                </p>
              </div>
              <div className="w-full h-2 bg-background-elevated rounded-full overflow-hidden">
                <div 
                  className={`h-full ${genPercent > 90 ? 'bg-status-danger' : 'bg-brand-primary'} transition-all`} 
                  style={{ width: `${isPro ? 0 : genPercent}%` }} 
                />
              </div>
              {!isPro && genPercent > 80 && (
                <p className="text-xs text-status-warning mt-2">You are approaching your daily limit.</p>
              )}
            </div>

            <div>
              <div className="flex justify-between items-end mb-2">
                <p className="text-sm font-medium text-text-primary">Monthly Executions</p>
                <p className="text-xs text-text-secondary">
                  <span className="font-bold text-text-primary">{data.usage.executions}</span> / {data.usage.limitExecutions}
                </p>
              </div>
              <div className="w-full h-2 bg-background-elevated rounded-full overflow-hidden">
                <div 
                  className={`h-full ${execPercent > 90 ? 'bg-status-danger' : 'bg-status-success'} transition-all`} 
                  style={{ width: `${execPercent}%` }} 
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Invoice History */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-text-primary">Invoice History</h2>
        <Card className="bg-background-surface overflow-hidden">
          {invoices.length === 0 ? (
            <CardContent className="p-12 text-center text-text-secondary">
              No invoices found.
            </CardContent>
          ) : (
            <Table
              data={invoices}
              keyExtractor={(inv) => inv.id}
              columns={[
                {
                  key: 'id',
                  header: 'Invoice #',
                  accessor: (inv: Invoice) => <span className="font-mono text-sm">{inv.id}</span>
                },
                {
                  key: 'date',
                  header: 'Date',
                  accessor: (inv: Invoice) => new Date(inv.createdAt).toLocaleDateString()
                },
                {
                  key: 'amount',
                  header: 'Amount',
                  accessor: (inv: Invoice) => `$${(inv.amount / 100).toFixed(2)}`
                },
                {
                  key: 'status',
                  header: 'Status',
                  accessor: (inv: Invoice) => <Badge variant="success" className="capitalize">{inv.status}</Badge>
                },
                {
                  key: 'actions',
                  header: '',
                  accessor: () => <Button variant="ghost" size="sm" className="text-brand-primary">Download</Button>
                }
              ]}
            />
          )}
        </Card>
      </div>

      {/* Mock Checkout Modal */}
      <Modal isOpen={checkoutOpen} onClose={() => !processing && setCheckoutOpen(false)} title="Upgrade to Pro">
        <div className="space-y-6 py-4">
          <div className="bg-background-elevated p-4 rounded-xl border border-brand-primary/30 space-y-2">
            <h3 className="font-bold text-lg text-brand-primary">Pro Plan</h3>
            <ul className="text-sm text-text-secondary space-y-1">
              <li>✓ Unlimited API Generations</li>
              <li>✓ 10,000 Executions / month</li>
              <li>✓ Priority Processing</li>
            </ul>
          </div>
          
          <div className="flex justify-between items-center py-3 border-t border-b border-border">
            <span className="font-medium text-text-primary">Total due today</span>
            <span className="text-xl font-bold text-text-primary">$19.99</span>
          </div>

          <p className="text-xs text-text-tertiary text-center">
            This is a mock sandbox payment. No real charges will be made.
          </p>

          <div className="flex gap-3 justify-end">
            <Button variant="outline" onClick={() => setCheckoutOpen(false)} disabled={processing}>Cancel</Button>
            <Button variant="primary" onClick={handleUpgrade} loading={processing}>Confirm Mock Payment</Button>
          </div>
        </div>
      </Modal>

    </div>
  );
}
