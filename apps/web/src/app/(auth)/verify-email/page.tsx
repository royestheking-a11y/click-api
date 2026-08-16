'use client';

import React, { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, Button } from '@/components/ui';
import { useToast } from '@/hooks/useToast';
import { LoadingState } from '@/components/ui/LoadingState';
import { apiClient } from '@/services/api';
import { useAuth } from '@/hooks/useAuth';

function VerifyEmailContent() {
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [errorMsg, setErrorMsg] = useState('');
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const { fetchUser } = useAuth();
  const { toast } = useToast();
  const hasVerified = useRef(false);

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setErrorMsg('Invalid or missing verification token.');
      return;
    }

    if (hasVerified.current) return;
    hasVerified.current = true;

    const verify = async () => {
      try {
        await apiClient.post('/auth/verify-email', { token });
        setStatus('success');
        // Refresh user in context so emailVerified becomes true globally
        await fetchUser();
      } catch (error: any) {
        setStatus('error');
        setErrorMsg(error.response?.data?.error?.message || 'Verification failed. The token may be expired or invalid.');
      }
    };

    verify();
  }, [token, fetchUser]);

  return (
    <Card className="border-border-default/50 shadow-xl bg-bg-surface/50 backdrop-blur-xl text-center">
      <CardHeader className="space-y-1">
        <CardTitle className="text-2xl font-bold tracking-tight">Email Verification</CardTitle>
        <CardDescription className="text-text-secondary">
          {status === 'loading' && 'Verifying your email address...'}
          {status === 'success' && 'Your email has been successfully verified!'}
          {status === 'error' && 'Email verification failed.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex justify-center py-6">
        {status === 'loading' && <LoadingState text="" />}
        {status === 'success' && (
          <div className="w-16 h-16 rounded-full bg-brand-primary/10 flex items-center justify-center text-brand-primary">
            <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
        )}
        {status === 'error' && (
          <div className="space-y-4">
            <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center text-red-500 mx-auto">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </div>
            <p className="text-sm text-red-400 font-medium">{errorMsg}</p>
          </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-center border-t border-border-default/50 pt-6">
        <Link href="/dashboard" className="text-sm font-medium text-brand-primary hover:text-brand-primary-light transition-colors">
          Go to Dashboard
        </Link>
      </CardFooter>
    </Card>
  );
}

export default function VerifyEmailPage() {
  return (
    <div className="w-full max-w-md mx-auto">
      <React.Suspense fallback={<div className="p-8 text-center text-text-tertiary">Loading...</div>}>
        <VerifyEmailContent />
      </React.Suspense>
    </div>
  );
}
