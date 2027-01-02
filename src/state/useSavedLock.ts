import { useCallback, useRef, useState } from 'react';

import { type SavedLock } from '@/types/session';

type Change<Result> = (current: SavedLock | null) => Promise<{ lock: SavedLock | null; result: Result }>;

/** Keeps the PIN in step with what is saved. Changes run one after another, each on the latest lock, so
 * a slow one can never bring back a PIN that was forgotten in the meantime. */
export function useSavedLock(saved: SavedLock | null) {
  const [lock, setLock] = useState(saved);
  const latest = useRef(saved);
  const last = useRef<Promise<unknown>>(Promise.resolve());

  const change = useCallback(<Result>(work: Change<Result>): Promise<Result> => {
    const run = async () => {
      const done = await work(latest.current);
      latest.current = done.lock;
      setLock(done.lock);
      return done.result;
    };
    const turn = last.current.then(run, run);
    last.current = turn;
    return turn;
  }, []);
  return [lock, change] as const;
}
