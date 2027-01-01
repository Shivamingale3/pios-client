import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';

import * as appLock from '@/services/appLock';
import { askBiometrics } from '@/services/biometrics';
import { type SavedLock } from '@/types/session';
import { type LockState } from '@/types/state';

const LockContext = createContext<LockState | null>(null);

export function useLock(): LockState {
  const state = useContext(LockContext);
  if (!state) throw new Error('useLock needs a LockProvider');
  return state;
}

// Unlocking can finish just after the person left, and must not leave the app open
const isAway = () => AppState.currentState === 'background';

/** Holds the PIN, and locks the app the moment the person leaves it (decision 38). */
export function LockProvider({ saved, children }: { saved: SavedLock | null; children: ReactNode }) {
  const [lock, setLock] = useState(saved);
  const [locked, setLocked] = useState(saved !== null);
  const busy = useRef(0);

  useEffect(() => {
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'background' && busy.current === 0) setLocked(true);
    });
    return () => listener.remove();
  }, []);

  const withoutLocking = useCallback(async <Result,>(work: () => Promise<Result>) => {
    busy.current++;
    try {
      return await work();
    } finally {
      busy.current--;
      // The person left during it and is still away
      if (busy.current === 0 && isAway()) setLocked(true);
    }
  }, []);

  const state = useMemo<LockState>(
    () => ({
      lock,
      locked: locked && lock !== null,
      withoutLocking,
      choosePin: async (pin) => {
        setLock(await appLock.saveNewPin(pin));
        setLocked(false);
      },
      enableBiometrics: async () => {
        if (lock) setLock(await appLock.setBiometrics(lock, true));
      },
      unlockWithPin: async (pin) => {
        if (!lock) throw new Error('there is no PIN');
        const result = await appLock.tryPin(lock, pin);
        setLock(result.lock);
        if (result.correct && !isAway()) setLocked(false);
        return result;
      },
      unlockWithBiometrics: async () => {
        if (!lock?.biometrics) return 'use-pin';
        const result = await withoutLocking(() => askBiometrics('Unlock PiOS'));
        if (result !== 'passed') return result;
        setLock(await appLock.clearTries(lock));
        if (isAway()) return 'interrupted';
        setLocked(false);
        return 'passed';
      },
      forget: async () => {
        await appLock.removeLock();
        setLock(null);
        setLocked(false);
      },
    }),
    [lock, locked, withoutLocking],
  );
  return <LockContext value={state}>{children}</LockContext>;
}
