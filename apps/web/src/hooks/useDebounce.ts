'use client';

import { useState, useCallback, useRef } from 'react';

interface UseDebounceReturn<T extends (...args: Parameters<T>) => void> {
  debouncedFn: T;
  cancel: () => void;
}

export function useDebounce<T extends (...args: Parameters<T>) => void>(
  fn: T,
  delay: number
): UseDebounceReturn<T> {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const debouncedFn = useCallback(
    (...args: Parameters<T>) => {
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => fn(...args), delay);
    },
    [fn, delay]
  ) as T;

  const cancel = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
  }, []);

  return { debouncedFn, cancel };
}
