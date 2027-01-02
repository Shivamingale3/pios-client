import { useCallback, useEffect, useState } from 'react';

import { useHistory } from './useHistory';
import { isFirstDay } from '@/services/graph';
import { situationOf, type Waiting } from '@/services/situation';
import { useSharedConnection } from '@/state/ConnectionProvider';
import { type Situation } from '@/types/situation';

/** After a second Suudo starts to check itself (decision 87), and after five it says why it takes so long. */
const LONG_MS = 1_000;
const STUCK_MS = 5_000;
const SOLVED_MS = 4_500;

function useWaiting(waiting: boolean): Waiting {
  const [since, setSince] = useState<Waiting>('short');
  useEffect(() => {
    if (!waiting) return;
    const long = setTimeout(() => setSince('long'), LONG_MS);
    const stuck = setTimeout(() => setSince('stuck'), STUCK_MS);
    return () => {
      clearTimeout(long);
      clearTimeout(stuck);
      setSince('short');
    };
  }, [waiting]);
  return waiting ? since : 'no';
}

/** True for a moment after the last trouble went away. `wrong` is null while that can't be told. */
function useSolved(wrong: boolean | null): boolean {
  const [known, setKnown] = useState({ wrong: false, solved: false });
  if (wrong !== null && wrong !== known.wrong) setKnown({ wrong, solved: !wrong });
  useEffect(() => {
    if (!known.solved) return;
    const timer = setTimeout(() => setKnown((last) => ({ ...last, solved: false })), SOLVED_MS);
    return () => clearTimeout(timer);
  }, [known.solved]);
  return known.solved;
}

/** What Suudo does and says now, and a way to ask the Pi at once. */
export function useSituation(admin: boolean): { situation: Situation; refresh: () => Promise<void> } {
  const { states, error, readings, seenAt, check } = useSharedConnection();
  const [asked, setAsked] = useState(false);
  const { history } = useHistory(admin ? 'cpu' : null);
  const waiting = useWaiting(asked || (seenAt === null && error === null));
  const off = states.tailscale === 'bad';
  const solved = useSolved(off ? true : error || !seenAt ? null : (readings?.troubles.length ?? 0) > 0);

  const refresh = useCallback(async () => {
    setAsked(true);
    try {
      await check();
    } finally {
      setAsked(false);
    }
  }, [check]);

  const firstDay = history !== null && isFirstDay(history);
  return { situation: situationOf({ waiting, error, states, readings, solved, firstDay }), refresh };
}
