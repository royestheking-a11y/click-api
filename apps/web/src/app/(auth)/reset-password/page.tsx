'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, Input, Button } from '@/components/ui';
import { useToast } from '@/hooks/useToast';
import { apiClient } from '@/services/api';

function ResetPasswordForm() {
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');
  const { toast } = useToast();

  useEffect(() => {
    if (!token) {
      toast({ title: 'Error', description: 'Invalid or missing reset token', variant: 'destructive' });
      router.push('/login');
    }
  }, [token, router, toast]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      toast({ title: 'Error', description: 'Passwords do not match', variant: 'destructive' });
      return;
    }
    if (password.length < 8) {
      toast({ title: 'Error', description: 'Password must be at least 8 characters', variant: 'destructive' });
      return;
    }

    try {
      setIsLoading(true);
      await apiClient.post('/auth/reset-password', { token, password });
      toast({
        title: 'Success',
        description: 'Password has been reset successfully',
        variant: 'default',
      });
      router.push('/login');
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.response?.data?.error?.message || 'Something went wrong',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  if (!token) return null;

  return (
    <Card className="border-border-default/50 shadow-xl bg-bg-surface/50 backdrop-blur-xl">
      <CardHeader className="space-y-1 text-center">
        <CardTitle className="text-2xl font-bold tracking-tight">Reset Password</CardTitle>
        <CardDescription className="text-text-secondary">
          Enter your new password below
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="password" className="text-sm font-medium leading-none text-text-primary">
              New Password
            </label>
            <Input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="bg-bg-base/50"
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="confirmPassword" className="text-sm font-medium leading-none text-text-primary">
              Confirm New Password
            </label>
            <Input
              id="confirmPassword"
              type="password"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="bg-bg-base/50"
            />
          </div>
          <Button
            type="submit"
            className="w-full font-medium"
            isLoading={isLoading}
            disabled={isLoading}
          >
            Reset password
          </Button>
        </form>
      </CardContent>
      <CardFooter className="flex justify-center border-t border-border-default/50 pt-6">
        <Link href="/login" className="text-sm font-medium text-text-secondary hover:text-text-primary transition-colors">
          Back to log in
        </Link>
      </CardFooter>
    </Card>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="w-full max-w-md mx-auto">
      <React.Suspense fallback={<div className="p-8 text-center text-text-tertiary">Loading...</div>}>
        <ResetPasswordForm />
      </React.Suspense>
    </div>
  );
}
