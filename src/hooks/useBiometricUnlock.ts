import { useCallback, useEffect, useEffectEvent, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { useTask } from './useTask';
import { biometricsName } from '@/services/biometrics';
import { useLock } from '@/state/LockProvider';
import { type BiometricUnlock } from '@/types/lock';

/** Asks for a face or fingerprint: by itself once when the app opens, after that when it's tapped. */
export function useBiometricUnlock({ enabled, onUsePin }: { enabled: boolean; onUsePin: () => void }): BiometricUnlock {
  const { unlockWithBiometrics } = useLock();
  const { busy, error, run } = useTask();
  const [name, setName] = useState('');
  const [failed, setFailed] = useState(false);
  const asked = useRef(false);

  const unlock = useCallback(
    () =>
      run(async () => {
        setFailed(false);
        const result = await unlockWithBiometrics();
        if (result === 'use-pin') onUsePin();
        setFailed(result === 'failed');
      }),
    [run, unlockWithBiometrics, onUsePin],
  );

  const askOnce = useEffectEvent(() => {
    // Not again when the person comes back from the PIN
    if (asked.current) return;
    asked.current = true;
    void unlock();
  });
  const keepName = useEffectEvent((found: string | null) => (found ? setName(found) : onUsePin()));
  useEffect(() => {
    if (!enabled) return;
    void biometricsName().then((found) => keepName(found));
    if (AppState.currentState === 'active') {
      const timer = setTimeout(askOnce, 0);
      return () => clearTimeout(timer);
    }
    const listener = AppState.addEventListener('change', (state) => {
      if (state !== 'active') return;
      listener.remove();
      askOnce();
    });
    return () => listener.remove();
  }, [enabled]);

  return { name, checking: busy, failed: failed || error !== null, unlock };
}
