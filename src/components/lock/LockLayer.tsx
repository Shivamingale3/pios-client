import { useCallback, useState } from 'react';

import { LockScreen } from './LockScreen';
import { PrivacyCover } from '@/components/PrivacyCover';
import { useLock } from '@/state/LockProvider';

/** What lies over the app: the lock screen, also while it wakes up and clears away, or nothing. */
export function LockLayer() {
  const { lock, locked } = useLock();
  const [layer, setLayer] = useState({ locked, shown: locked, round: 0 });

  if (layer.locked !== locked) {
    // Each lock starts asleep again. Without a PIN ("Forgot PIN") it has nobody to wake up for.
    setLayer({ locked, shown: locked || lock !== null, round: layer.round + (locked ? 1 : 0) });
  }

  const { round } = layer;
  const onGone = useCallback(
    () => setLayer((now) => (now.round === round && !now.locked ? { ...now, shown: false } : now)),
    [round],
  );
  return (
    <>
      {layer.shown && <LockScreen key={round} opening={round === 0} leaving={!locked} onGone={onGone} />}
      {/* Above the wake as well. Not while locked: Face ID's own window would bring it up */}
      {!locked && <PrivacyCover />}
    </>
  );
}
