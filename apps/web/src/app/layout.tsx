import type { Metadata, Viewport } from 'next';
import { Space_Grotesk, Inter, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const spaceGrotesk = Space_Grotesk({
  subsets: ['latin'],
  variable: '--font-heading',
  weight: ['300', '400', '500', '600', '700'],
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-body',
  weight: ['300', '400', '500', '600', '700'],
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  weight: ['400', '500', '600'],
  display: 'swap',
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'),
  title: {
    default: 'ClickAPI — Turn Browser Actions into Secure APIs',
    template: '%s | ClickAPI',
  },
  description:
    'Record browser workflows and instantly generate production-ready APIs. No code required. Powered by AI.',
  keywords: [
    'browser automation',
    'API generation',
    'no-code API',
    'browser recording',
    'workflow automation',
    'AI APIs',
    'Playwright',
    'web scraping API',
  ],
  authors: [{ name: 'ClickAPI Team' }],
  creator: 'ClickAPI',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'ClickAPI',
    title: 'ClickAPI — Turn Browser Actions into Secure APIs',
    description:
      'Record browser workflows and instantly generate production-ready APIs. No code required.',
  },
  twitter: {
    card: 'summary_large_image',
    creator: '@clickapi',
    title: 'ClickAPI — Turn Browser Actions into Secure APIs',
    description: 'Record browser workflows and instantly generate production-ready APIs.',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true },
  },
};

export const viewport: Viewport = {
  themeColor: '#0B1020',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 5,
};

import { Providers } from '@/components/providers/Providers';

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <body className="font-body bg-background text-text-primary antialiased">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
