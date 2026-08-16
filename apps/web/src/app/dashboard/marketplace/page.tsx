'use client';

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/services/api';
import { MarketplaceListing } from '@clickapi/types';
import { Card, CardContent, Badge, Button, Input, LoadingState, Avatar, Pagination } from '@/components/ui';

export default function MarketplacePage() {
  const router = useRouter();
  const [listings, setListings] = useState<MarketplaceListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 12;

  useEffect(() => {
    const fetchMarketplace = async () => {
      try {
        const res = await apiClient.get('/marketplace');
        setListings(res.data.data.listings);
      } catch (err) {
        console.error('Failed to load marketplace', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMarketplace();
  }, []);

  const filteredListings = listings.filter(l => {
    const matchesSearch = l.api.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || l.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  useEffect(() => {
    setPage(1);
  }, [search, selectedCategory]);

  const paginatedListings = filteredListings.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const categories = ['all', 'productivity', 'e-commerce', 'data-extraction', 'automation', 'developer-tools'];

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-fade-in pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-heading font-bold text-text-primary tracking-tight">Marketplace</h1>
          <p className="text-text-secondary mt-1 text-sm sm:text-base">Discover and purchase powerful automated workflows.</p>
        </div>
        <Button variant="outline" onClick={() => router.push('/dashboard/sales')}>Seller Dashboard</Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-center">
        <Input 
          placeholder="Search APIs..." 
          value={search} 
          onChange={(e) => setSearch(e.target.value)} 
          className="max-w-md"
        />
        <div className="flex flex-wrap gap-2">
          {categories.map(cat => (
            <Badge 
              key={cat} 
              variant={selectedCategory === cat ? 'brand' : 'default'} 
              className="cursor-pointer capitalize"
              onClick={() => setSelectedCategory(cat)}
            >
              {cat}
            </Badge>
          ))}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <LoadingState text="Loading Marketplace..." className="min-h-[40vh]" />
      ) : filteredListings.length === 0 ? (
        <Card className="bg-background-surface">
          <CardContent className="p-12 text-center text-text-secondary">
            No APIs found matching your criteria.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {paginatedListings.map(listing => (
            <Card key={listing.id} className="bg-background-surface hover:border-brand-primary/50 transition-colors group cursor-pointer flex flex-col" onClick={() => router.push(`/dashboard/marketplace/${listing.id}`)}>
              <CardContent className="p-5 flex flex-col h-full">
                <div className="flex justify-between items-start mb-4">
                  <Badge variant="neutral" className="capitalize">{listing.category.replace('-', ' ')}</Badge>
                  <span className="font-semibold text-brand-primary">
                    {listing.price === 0 ? 'Free' : `$${(listing.price / 100).toFixed(2)}`}
                  </span>
                </div>
                
                <h3 className="text-lg font-bold text-text-primary group-hover:text-brand-primary transition-colors">{listing.api.name}</h3>
                <p className="text-sm text-text-secondary mt-2 line-clamp-2 flex-1">{listing.api.description || 'No description provided.'}</p>
                
                <div className="mt-6 pt-4 border-t border-border flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Avatar name={listing.author.fullName} src={listing.author.avatarUrl} size="sm" />
                    <span className="text-xs text-text-secondary">{listing.author.fullName}</span>
                  </div>
                  <div className="flex items-center gap-1 text-xs text-text-secondary">
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4 text-status-warning"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                    <span>{listing.rating.toFixed(1)} ({listing.reviewCount})</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          </div>
          <div className="flex justify-center">
            <Pagination 
              page={page} 
              totalPages={Math.ceil(filteredListings.length / PAGE_SIZE)} 
              onPageChange={setPage} 
            />
          </div>
        </div>
      )}
    </div>
  );
}
