'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle, Input, Button } from '@/components/ui';
import { useToast } from '@/hooks/useToast';
import { apiClient } from '@/services/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) {
      toast({ title: 'Error', description: 'Please enter your email address', variant: 'destructive' });
      return;
    }

    try {
      setIsLoading(true);
      await apiClient.post('/auth/forgot-password', { email });
      setIsSubmitted(true);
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

  if (isSubmitted) {
    return (
      <div className="w-full max-w-md mx-auto">
        <Card className="border-border-default/50 shadow-xl bg-bg-surface/50 backdrop-blur-xl">
          <CardHeader className="space-y-1 text-center">
            <CardTitle className="text-2xl font-bold tracking-tight">Check your email</CardTitle>
            <CardDescription className="text-text-secondary">
              If an account with {email} exists, a password reset link has been sent.
            </CardDescription>
          </CardHeader>
          <CardFooter className="flex justify-center border-t border-border-default/50 pt-6">
            <Link href="/login" className="text-sm font-medium text-brand-primary hover:text-brand-primary-light transition-colors">
              Return to log in
            </Link>
          </CardFooter>
        </Card>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md mx-auto">
      <Card className="border-border-default/50 shadow-xl bg-bg-surface/50 backdrop-blur-xl">
        <CardHeader className="space-y-1 text-center">
          <CardTitle className="text-2xl font-bold tracking-tight">Forgot Password</CardTitle>
          <CardDescription className="text-text-secondary">
            Enter your email to receive a password reset link
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium leading-none text-text-primary">
                Email
              </label>
              <Input
                id="email"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
              Send reset link
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex justify-center border-t border-border-default/50 pt-6">
          <Link href="/login" className="text-sm font-medium text-text-secondary hover:text-text-primary transition-colors">
            Back to log in
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
