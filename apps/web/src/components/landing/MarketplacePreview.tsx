'use client';

import React from 'react';
import { cn } from '@/components/ui';
import { FadeIn } from './FadeIn';

interface MarketplaceApi {
  id: string;
  name: string;
  category: string;
  categoryColor: string;
  description: string;
  price: string;
  seller: string;
  sellerInitials: string;
  sellerColor: string;
  rating: number;
  reviews: number;
  installs: string;
}

const DEMO_APIS: MarketplaceApi[] = [
  {
    id: 'amazon-checkout',
    name: 'Amazon Checkout Flow',
    category: 'E-Commerce',
    categoryColor: '#FFB020',
    description: 'Automates the complete Amazon checkout — add to cart, apply coupon, and complete purchase.',
    price: '$4.99',
    seller: 'webmaster_pro',
    sellerInitials: 'WP',
    sellerColor: '#6C5CE7',
    rating: 4.8,
    reviews: 124,
    installs: '2.1K',
  },
  {
    id: 'linkedin-connect',
    name: 'LinkedIn Auto-Connect',
    category: 'Social Media',
    categoryColor: '#00D4FF',
    description: 'Sends personalized connection requests with custom message templates to targeted LinkedIn profiles.',
    price: '$2.99',
    seller: 'growth_hacker',
    sellerInitials: 'GH',
    sellerColor: '#00C48C',
    rating: 4.6,
    reviews: 89,
    installs: '1.4K',
  },
  {
    id: 'zillow-scraper',
    name: 'Zillow Price Extractor',
    category: 'Data Extraction',
    categoryColor: '#00C48C',
    description: 'Extracts property prices, square footage, and listing details from Zillow search results.',
    price: 'Free',
    seller: 'datadevs',
    sellerInitials: 'DD',
    sellerColor: '#FF5C7A',
    rating: 4.9,
    reviews: 203,
    installs: '5.7K',
  },
];

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5" aria-label={`Rating: ${rating} out of 5`}>
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          viewBox="0 0 24 24"
          fill={i < Math.floor(rating) ? '#FFB020' : 'none'}
          stroke="#FFB020"
          strokeWidth="1.5"
          className="w-3 h-3"
        >
          <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
        </svg>
      ))}
    </div>
  );
}

function ApiCard({ api, delay }: { api: MarketplaceApi; delay: number }) {
  return (
    <FadeIn delay={delay}>
      <div className="group flex flex-col rounded-xl border border-border bg-background-surface hover:border-border-strong hover:-translate-y-1 transition-all duration-300 p-5 h-full">
        {/* Header row */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <span
                className="text-2xs font-semibold px-2 py-0.5 rounded-full"
                style={{ backgroundColor: `${api.categoryColor}15`, color: api.categoryColor }}
              >
                {api.category}
              </span>
            </div>
            <h3 className="font-heading font-semibold text-sm text-text-primary leading-snug">
              {api.name}
            </h3>
          </div>
          <span className={cn(
            'flex-shrink-0 text-sm font-bold',
            api.price === 'Free' ? 'text-status-success' : 'text-text-primary'
          )}>
            {api.price}
          </span>
        </div>

        {/* Description */}
        <p className="text-xs text-text-secondary leading-relaxed mb-4 flex-1 line-clamp-2">
          {api.description}
        </p>

        {/* Rating & installs */}
        <div className="flex items-center gap-3 mb-4 text-xs text-text-tertiary">
          <StarRating rating={api.rating} />
          <span className="font-medium text-text-secondary">{api.rating}</span>
          <span>({api.reviews})</span>
          <span className="ml-auto">{api.installs} installs</span>
        </div>

        {/* Seller + CTA */}
        <div className="flex items-center justify-between gap-3 pt-3.5 border-t border-border">
          <div className="flex items-center gap-2">
            <div
              className="w-6 h-6 rounded-full flex items-center justify-center text-white text-2xs font-bold flex-shrink-0"
              style={{ backgroundColor: api.sellerColor }}
            >
              {api.sellerInitials}
            </div>
            <span className="text-xs text-text-tertiary truncate">by {api.seller}</span>
          </div>
          <button
            id={`marketplace-buy-${api.id}`}
            className="flex-shrink-0 px-3 py-1.5 rounded-lg bg-brand-primary/10 hover:bg-brand-primary text-brand-primary hover:text-white border border-brand-primary/20 hover:border-brand-primary text-xs font-semibold transition-all duration-200"
          >
            {api.price === 'Free' ? 'Install' : 'Buy'}
          </button>
        </div>
      </div>
    </FadeIn>
  );
}

export function MarketplacePreview() {
  return (
    <section
      id="marketplace"
      className="py-24 bg-background"
      aria-labelledby="marketplace-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <FadeIn>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-border bg-background-elevated text-xs font-medium text-text-secondary mb-4">
                Marketplace
              </div>
              <h2
                id="marketplace-heading"
                className="font-heading text-3xl sm:text-4xl font-bold text-text-primary mb-3"
              >
                Discover Pre-Built APIs
              </h2>
              <p className="text-text-secondary max-w-lg">
                Browse hundreds of community-built workflow APIs. Install in one click and run immediately.
              </p>
            </div>
            <a
              href="/dashboard/marketplace"
              className="flex-shrink-0 inline-flex items-center gap-1.5 text-sm text-brand-primary hover:text-brand-primary-hover font-medium underline-offset-4 hover:underline transition-colors whitespace-nowrap"
            >
              Browse all APIs
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4">
                <path d="m9 18 6-6-6-6" />
              </svg>
            </a>
          </div>
        </FadeIn>

        {/* Cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {DEMO_APIS.map((api, i) => (
            <ApiCard key={api.id} api={api} delay={i * 80} />
          ))}
        </div>
      </div>
    </section>
  );
}
