'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/useToast';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, Input, Button } from '@/components/ui';

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const { toast } = useToast();
  const [fullName, setFullName] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName);
    }
  }, [user]);

  if (!user) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || fullName === user.fullName) return;

    try {
      setIsLoading(true);
      await updateProfile({ fullName });
      toast({ title: 'Success', description: 'Profile updated successfully' });
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.response?.data?.error?.message || 'Failed to update profile',
        variant: 'danger',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const formattedDate = new Date(user.createdAt).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-text-primary">Profile</h1>
        <p className="text-text-secondary mt-1">Manage your personal information.</p>
      </div>

      <Card className="border-border-default/50 bg-bg-surface/50">
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
          <CardDescription>Update your display name.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <label htmlFor="fullName" className="text-sm font-medium leading-none text-text-primary">
                  Full Name
                </label>
                <Input
                  id="fullName"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Jane Doe"
                  required
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="email" className="text-sm font-medium leading-none text-text-primary">
                  Email Address
                </label>
                <Input
                  id="email"
                  value={user.email}
                  disabled
                  className="bg-bg-base/50 text-text-secondary"
                />
                <p className="text-xs text-text-secondary mt-1">Email cannot be changed.</p>
              </div>
            </div>
            
            <Button
              type="submit"
              disabled={isLoading || fullName === user.fullName || !fullName.trim()}
              loading={isLoading}
            >
              Save Changes
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="border-border-default/50 bg-bg-surface/50">
        <CardHeader>
          <CardTitle>Account Details</CardTitle>
          <CardDescription>Read-only information about your account.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1">
              <p className="text-sm font-medium text-text-secondary">Current Subscription</p>
              <p className="text-base font-medium capitalize text-text-primary">{user.subscriptionPlan}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-text-secondary">Account Created</p>
              <p className="text-base font-medium text-text-primary">{formattedDate}</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
