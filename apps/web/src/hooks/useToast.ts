'use client';

import { useState, useCallback } from 'react';
import type { Toast, ToastVariant } from '@/components/ui';

function generateId(): string {
  return `toast-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

interface UseToastReturn {
  toasts: Toast[];
  toast: (options: Omit<Toast, 'id'>) => string;
  addToast: (options: Omit<Toast, 'id'>) => string; // alias
  success: (title: string, description?: string) => string;
  error: (title: string, description?: string) => string;
  warning: (title: string, description?: string) => string;
  info: (title: string, description?: string) => string;
  dismiss: (id: string) => void;
  dismissAll: () => void;
}

export function useToast(): UseToastReturn {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const toast = useCallback((options: Omit<Toast, 'id'>): string => {
    const id = generateId();
    setToasts((prev) => [...prev, { ...options, id }]);
    return id;
  }, []);

  const createVariantToast = useCallback(
    (variant: ToastVariant) =>
      (title: string, description?: string): string =>
        toast({ title, description, variant }),
    [toast]
  );

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const dismissAll = useCallback(() => setToasts([]), []);

  return {
    toasts,
    toast,
    addToast: toast,
    success: createVariantToast('success'),
    error: createVariantToast('danger'),
    warning: createVariantToast('warning'),
    info: createVariantToast('info'),
    dismiss,
    dismissAll,
  };
}
