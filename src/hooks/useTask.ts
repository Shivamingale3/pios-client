import { useCallback, useEffect, useRef, useState } from 'react';

import { type AppError, toAppError } from '@/services/appError';

const SLOW_MS = 5000;

export interface Task {
  busy: boolean;
  /** Busy for 5 seconds already, so the screen should say why (decision 47). */
  slow: boolean;
  error: AppError | null;
  run: (work: () => Promise<void>) => Promise<void>;
  clearError: () => void;
}

/** Runs one slow thing at a time, and keeps what the screen has to show about it. */
export function useTask(): Task {
  const [busy, setBusy] = useState(false);
  const [slow, setSlow] = useState(false);
  const [error, setError] = useState<AppError | null>(null);
  const running = useRef(false);

  useEffect(() => {
    if (!busy) return;
    const timer = setTimeout(() => setSlow(true), SLOW_MS);
    return () => clearTimeout(timer);
  }, [busy]);

  const run = useCallback(async (work: () => Promise<void>) => {
    if (running.current) return;
    running.current = true;
    setBusy(true);
    setSlow(false);
    setError(null);
    try {
      await work();
    } catch (failure) {
      setError(toAppError(failure));
    } finally {
      running.current = false;
      setBusy(false);
      setSlow(false);
    }
  }, []);

  const clearError = useCallback(() => setError(null), []);
  return { busy, slow, error, run, clearError };
}
