'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/services/api';
import { MarketplaceListing } from '@clickapi/types';
import { Card, CardContent, Badge, Button, LoadingState, Table } from '@/components/ui';

interface SalesData {
  totalSales: number;
  totalRevenue: number;
  totalFees: number;
  listings: MarketplaceListing[];
}

export default function SellerDashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<SalesData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSales = async () => {
      try {
        const res = await apiClient.get('/marketplace/me/sales');
        setData(res.data.data);
      } catch (err) {
        console.error('Failed to load sales data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSales();
  }, []);

  if (loading) return <LoadingState text="Loading Sales Analytics..." className="min-h-[60vh]" />;
  if (!data) return null;

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-fade-in pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-text-primary tracking-tight">Seller Dashboard</h1>
          <p className="text-text-secondary mt-1 text-sm sm:text-base">Track your marketplace earnings and published APIs.</p>
        </div>
        <Button variant="outline" onClick={() => router.push('/dashboard/marketplace')}>View Marketplace</Button>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="bg-background-surface">
          <CardContent className="p-6">
            <p className="text-sm font-medium text-text-secondary uppercase tracking-wider mb-2">Total Earnings</p>
            <h2 className="text-4xl font-bold text-status-success">${(data.totalRevenue / 100).toFixed(2)}</h2>
            <p className="text-xs text-text-tertiary mt-2">After marketplace fees</p>
          </CardContent>
        </Card>
        
        <Card className="bg-background-surface">
          <CardContent className="p-6">
            <p className="text-sm font-medium text-text-secondary uppercase tracking-wider mb-2">Total Sales</p>
            <h2 className="text-4xl font-bold text-text-primary">{data.totalSales}</h2>
            <p className="text-xs text-text-tertiary mt-2">Purchases across all APIs</p>
          </CardContent>
        </Card>

        <Card className="bg-background-surface">
          <CardContent className="p-6">
            <p className="text-sm font-medium text-text-secondary uppercase tracking-wider mb-2">Fees Paid</p>
            <h2 className="text-4xl font-bold text-[#E2136E]">${(data.totalFees / 100).toFixed(2)}</h2>
            <p className="text-xs text-text-tertiary mt-2">To ClickAPI Platform</p>
          </CardContent>
        </Card>
      </div>

      {/* Published APIs Table */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-text-primary">Your Published APIs</h2>
          <Button variant="primary" size="sm" onClick={() => router.push('/dashboard/apis')}>Publish Another</Button>
        </div>
        
        <Card className="bg-background-surface overflow-hidden">
          {data.listings.length === 0 ? (
            <CardContent className="p-12 text-center text-text-secondary">
              You haven't published any APIs to the marketplace yet.
            </CardContent>
          ) : (
            <Table
              data={data.listings}
              keyExtractor={(row: any) => row.id}
              columns={[
                {
                  key: 'name',
                  header: 'API Name',
                  accessor: (row: any) => <span className="font-medium text-text-primary">{row.api?.name}</span>
                },
                {
                  key: 'category',
                  header: 'Category',
                  accessor: (row: any) => <Badge variant="neutral" className="capitalize">{row.category}</Badge>
                },
                {
                  key: 'price',
                  header: 'Price',
                  accessor: (row: any) => `$${(row.price / 100).toFixed(2)}`
                },
                {
                  key: 'sales',
                  header: 'Sales',
                  accessor: (row: any) => <span className="font-medium">{row.installCount}</span>
                },
                {
                  key: 'status',
                  header: 'Status',
                  accessor: (row: any) => (
                    <Badge variant={row.api?.status === 'active' ? 'success' : 'warning'}>
                      {row.api?.status === 'active' ? 'Published' : 'Draft'}
                    </Badge>
                  )
                }
              ]}
            />
          )}
        </Card>
      </div>

    </div>
  );
}
