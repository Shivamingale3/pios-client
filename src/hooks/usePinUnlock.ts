import { useEffect, useState } from 'react';

import { useCountdown } from './useCountdown';
import { usePinEntry } from './usePinEntry';
import { useTask } from './useTask';
import { FREE_TRIES, PIN_LENGTH, waitLeft } from '@/services/appLock';
import { feelWrong } from '@/services/haptics';
import { describeError, triesLeft } from '@/services/messages';
import { useLock } from '@/state/LockProvider';
import { useSession } from '@/state/SessionProvider';
import { type PinUnlock, type PinUnlockOptions } from '@/types/lock';

/** Checks the PIN on the lock screen, and keeps what it has to show about it. */
export function usePinUnlock({ onDigit, onWrong }: PinUnlockOptions): PinUnlock {
  const { lock, locked, unlockWithPin } = useLock();
  const { logOut } = useSession();
  const { busy, error, run } = useTask();
  const [message, setMessage] = useState<string | null>(null);
  const [waitMs, startWait] = useCountdown();

  useEffect(() => {
    if (!lock || waitLeft(lock) <= 0) return;
    const timer = setTimeout(() => startWait(() => waitLeft(lock)), 0);
    return () => clearTimeout(timer);
  }, [lock, startWait]);

  const pin = usePinEntry((entered) => {
    void run(async () => {
      setMessage(null);
      const result = await unlockWithPin(entered);
      if (result.correct) return;
      const remaining = FREE_TRIES - result.lock.wrongTries;
      setMessage('Wrong PIN.' + (remaining > 0 ? triesLeft(remaining) : ''));
      feelWrong();
      onWrong();
    });
  });

  return {
    // All six stay lit while it is checked, and on the way out
    filled: busy || !locked ? PIN_LENGTH : pin.entered,
    waitMs,
    message: error ? describeError(error) : message,
    disabled: busy || waitMs > 0,
    onDigit: (digit) => {
      onDigit();
      pin.onDigit(digit);
    },
    onDelete: pin.onDelete,
    forget: () => void run(() => logOut({ forgetPin: true })),
  };
}
