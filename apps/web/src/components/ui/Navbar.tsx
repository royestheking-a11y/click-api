'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/components/ui';
import { useAuth } from '@/hooks/useAuth';
import { Avatar } from '@/components/ui/Avatar';

const NAV_LINKS = [
  { href: '/#features', label: 'Features' },
  { href: '/pricing', label: 'Pricing' },
  { href: '/dashboard/marketplace', label: 'Marketplace' },
  { href: '/documentation', label: 'Documentation' },
];

export function Navbar() {
  const [scrolled, setScrolled] = React.useState(false);
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const pathname = usePathname();
  const { user, isLoading } = useAuth();

  React.useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Close mobile menu on route change
  React.useEffect(() => { setMobileOpen(false); }, [pathname]);

  return (
    <header
      className={cn(
        'fixed top-0 left-0 right-0 z-50 w-full transition-all duration-300 ease-out',
        scrolled
          ? 'h-14 bg-background/90 backdrop-blur-md border-b border-border shadow-[0_1px_0_rgba(255,255,255,0.04)]'
          : 'h-16 bg-transparent'
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5 group flex-shrink-0">
          <div className={cn(
            'rounded-lg bg-gradient-to-br from-brand-primary to-brand-secondary flex items-center justify-center transition-all duration-300',
            scrolled ? 'w-7 h-7' : 'w-8 h-8'
          )}>
            <span className={cn('text-white font-bold transition-all duration-300', scrolled ? 'text-xs' : 'text-sm')}>⚡</span>
          </div>
          <span className={cn(
            'font-heading font-bold text-text-primary transition-all duration-300',
            scrolled ? 'text-base' : 'text-lg'
          )}>
            ClickAPI
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-0.5" aria-label="Main navigation">
          {NAV_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="px-3.5 py-2 rounded-lg text-sm text-text-secondary hover:text-text-primary transition-colors duration-150"
            >
              {label}
            </Link>
          ))}
        </nav>

        {/* CTA */}
        <div className="hidden md:flex items-center gap-2">
          {isLoading ? (
            <div className="w-20 h-8 bg-background-elevated animate-pulse rounded-lg" />
          ) : user ? (
            <>
              <Link
                href="/dashboard"
                className="px-4 py-1.5 rounded-lg text-sm font-medium text-text-secondary hover:text-text-primary transition-colors"
              >
                Dashboard
              </Link>
              <Avatar
                name={user.fullName}
                src={user.avatarUrl}
                size="md"
              />
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="px-4 py-1.5 rounded-lg text-sm font-medium text-text-secondary hover:text-text-primary transition-colors"
              >
                Log In
              </Link>
              <Link
                href="/signup"
                className={cn(
                  'px-4 rounded-lg text-sm font-semibold bg-brand-primary hover:bg-brand-primary-hover text-white transition-all duration-200',
                  scrolled ? 'py-1.5' : 'py-2'
                )}
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile hamburger */}
        <button
          className="md:hidden p-2 rounded-lg text-text-secondary hover:text-text-primary hover:bg-background-elevated transition-colors"
          onClick={() => setMobileOpen((v) => !v)}
          aria-label="Toggle menu"
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-border bg-background-surface/95 backdrop-blur-md animate-fade-in">
          <nav className="max-w-7xl mx-auto px-4 py-4 space-y-1" aria-label="Mobile navigation">
            {NAV_LINKS.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="block px-3 py-2.5 rounded-lg text-sm text-text-secondary hover:text-text-primary hover:bg-background-elevated transition-colors"
              >
                {label}
              </Link>
            ))}
            <div className="pt-3 mt-3 border-t border-border flex flex-col gap-2">
              {user ? (
                <Link href="/dashboard" className="px-3 py-2.5 rounded-lg text-sm font-semibold bg-brand-primary hover:bg-brand-primary-hover text-white text-center transition-colors">
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link href="/login" className="px-3 py-2.5 rounded-lg text-sm text-text-secondary hover:text-text-primary text-center">
                    Log In
                  </Link>
                  <Link href="/signup" className="px-3 py-2.5 rounded-lg text-sm font-semibold bg-brand-primary hover:bg-brand-primary-hover text-white text-center transition-colors">
                    Get Started Free
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
