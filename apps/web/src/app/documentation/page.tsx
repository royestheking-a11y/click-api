import type { Metadata } from 'next';
import { MarketingLayout } from '@/components/layouts/MarketingLayout';

export const metadata: Metadata = {
  title: 'Documentation',
  description: 'Learn how to use ClickAPI to turn browser actions into secure APIs.',
};

export default function DocumentationPage() {
  return (
    <MarketingLayout>
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
        <h1 className="font-heading text-4xl font-bold text-text-primary mb-2">Documentation</h1>
        <p className="text-text-secondary">Docs page — coming in next prompt</p>
      </div>
    </MarketingLayout>
  );
}
