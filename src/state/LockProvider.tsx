import { createContext, type ReactNode, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { useSavedLock } from './useSavedLock';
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

/** In another app, or on the way there: the app switcher and system windows count too. */
const isHidden = () => AppState.currentState === 'background' || AppState.currentState === 'inactive';

/** Face ID's own window makes the app inactive for a moment, also just after it passed. */
function untilItsWindowIsGone(): Promise<void> {
  if (AppState.currentState !== 'inactive') return Promise.resolve();
  return new Promise((resolve) => {
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'inactive') return;
      listener.remove();
      resolve();
    });
  });
}

/** Holds the PIN, and locks the app the moment the person leaves it (decision 38). */
export function LockProvider({ saved, children }: { saved: SavedLock | null; children: ReactNode }) {
  const [lock, change] = useSavedLock(saved);
  const [locked, setLocked] = useState(saved !== null);
  const [waking, setWaking] = useState(false);
  const busy = useRef(0);
  const timesLeft = useRef(0);

  const lockNow = useCallback(() => {
    timesLeft.current++;
    setLocked(true);
  }, []);

  useEffect(() => {
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'background' && busy.current === 0) lockNow();
    });
    return () => listener.remove();
  }, [lockNow]);

  const withoutLocking = useCallback(
    async <Result,>(work: () => Promise<Result>) => {
      busy.current++;
      try {
        return await work();
      } finally {
        busy.current--;
        // The person left during it and is still away
        if (busy.current === 0 && AppState.currentState === 'background') lockNow();
      }
    },
    [lockNow],
  );

  /** A check can finish after the person left, even after they came back. Then the app stays locked. */
  const startUnlocking = useCallback(() => {
    const before = timesLeft.current;
    const stayed = () => timesLeft.current === before && AppState.currentState !== 'background';
    const unlock = () => {
      if (!stayed() || isHidden()) return false;
      setLocked(false);
      return true;
    };
    return { stayed, unlock };
  }, []);

  const state = useMemo<LockState>(
    () => ({
      lock,
      locked: locked && lock !== null,
      waking,
      withoutLocking,
      choosePin: async (pin) => {
        await change(async () => ({ lock: await appLock.saveNewPin(pin), result: undefined }));
        setLocked(false);
      },
      enableBiometrics: () =>
        change(async (current) => ({
          lock: current && (await appLock.setBiometrics(current, true)),
          result: undefined,
        })),
      unlockWithPin: async (pin) => {
        const { unlock } = startUnlocking();
        const result = await change(async (current) => {
          if (!current) throw new Error('there is no PIN');
          const tried = await appLock.tryPin(current, pin);
          return { lock: tried.lock, result: tried };
        });
        if (result.correct) unlock();
        return result;
      },
      unlockWithBiometrics: async () => {
        if (!lock?.biometrics) return 'use-pin';
        const { stayed, unlock } = startUnlocking();
        const asked = await withoutLocking(() => askBiometrics('Unlock PiOS'));
        if (asked !== 'passed') return asked;
        const isSamePin = await change(async (current) =>
          current?.hash === lock.hash
            ? { lock: await appLock.clearTries(current), result: true }
            : { lock: current, result: false },
        );
        if (!isSamePin || !stayed()) return 'interrupted';
        // That window takes a moment to close, so the lock screen starts to wake under it
        setWaking(true);
        await untilItsWindowIsGone();
        setWaking(false);
        return unlock() ? 'passed' : 'interrupted';
      },
      forget: async () => {
        await change(async () => {
          await appLock.removeLock();
          return { lock: null, result: undefined };
        });
        setLocked(false);
      },
    }),
    [lock, locked, waking, change, startUnlocking, withoutLocking],
  );
  return <LockContext value={state}>{children}</LockContext>;
}
