import { useEffect } from 'react';
import { AppState } from 'react-native';

import { useSharedConnection } from '@/state/ConnectionProvider';
import { useLock } from '@/state/LockProvider';
import { type KnownHistory } from '@/types/readings';

/** The Pi saves one value a minute. */
const REFRESH_MS = 60_000;
const NOTHING: KnownHistory = { history: null, failed: false };

/** The last day of a reading, kept up to date while the screen that uses it is open. Null asks for nothing. */
export function useHistory(series: string | null): KnownHistory {
  const { histories, loadHistory, error } = useSharedConnection();
  const { locked } = useLock();
  const reachable = error === null;

  useEffect(() => {
    if (series === null || locked || !reachable) return;
    void loadHistory(series);
    const timer = setInterval(() => {
      if (AppState.currentState === 'active') void loadHistory(series);
    }, REFRESH_MS);
    return () => clearInterval(timer);
  }, [series, locked, reachable, loadHistory]);

  return (series !== null && histories[series]) || NOTHING;
}
