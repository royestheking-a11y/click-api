import type { Metadata } from 'next';
import { Navbar } from '@/components/ui/Navbar';
import {
  Hero,
  SocialProof,
  Features,
  HowItWorks,
  ExtensionShowcase,
  PricingPreview,
  MarketplacePreview,
  FAQ,
  FinalCTA,
  Footer,
} from '@/components/landing';

// ─── SEO Metadata ─────────────────────────────────────────────

export const metadata: Metadata = {
  title: 'ClickAPI — Turn Browser Actions into Secure APIs',
  description:
    'Record browser workflows with a Chrome Extension, let AI understand your actions, and instantly generate secure reusable APIs — without writing code. Start free.',
  keywords: [
    'browser automation',
    'API generation',
    'no-code API',
    'Chrome extension',
    'workflow automation',
    'AI automation',
    'Playwright',
  ],
  openGraph: {
    title: 'ClickAPI — Turn Browser Actions into Secure APIs',
    description:
      'Record browser workflows with a Chrome Extension, let AI generate secure reusable APIs — without writing code.',
    type: 'website',
    url: 'https://clickapi.io',
    siteName: 'ClickAPI',
    images: [
      {
        url: 'https://clickapi.io/og-image.png',
        width: 1200,
        height: 630,
        alt: 'ClickAPI — Turn Browser Actions into Secure APIs',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ClickAPI — Turn Browser Actions into Secure APIs',
    description: 'Record browser workflows, AI generates secure APIs — no code required.',
    images: ['https://clickapi.io/og-image.png'],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
  alternates: {
    canonical: 'https://clickapi.io',
  },
};

// ─── Landing Page ─────────────────────────────────────────────

export default function LandingPage() {
  return (
    <>
      {/* Skip to main content (a11y) */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:bg-brand-primary focus:text-white focus:rounded-lg focus:text-sm focus:font-semibold"
      >
        Skip to content
      </a>

      <Navbar />

      <main id="main-content">
        {/* 1. Hero */}
        <Hero />

        {/* 2. Social Proof — Stats */}
        <SocialProof />

        {/* 3. Features */}
        <Features />

        {/* 4. How It Works */}
        <HowItWorks />

        {/* 5. Chrome Extension Showcase */}
        <ExtensionShowcase />

        {/* 6. Pricing Preview */}
        <PricingPreview />

        {/* 7. Marketplace Preview */}
        <MarketplacePreview />

        {/* 8. FAQ */}
        <FAQ />

        {/* 9. Final CTA */}
        <FinalCTA />
      </main>

      <Footer />
    </>
  );
}
