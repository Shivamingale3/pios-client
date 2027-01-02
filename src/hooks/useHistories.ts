import { useCallback, useRef, useState } from 'react';

import { loadHistory as askHistory } from '@/services/piApi';
import { type Connection } from '@/types/state';
import { type Histories } from '@/types/readings';

const NONE: Histories = {};

/** Keeps the graphs that were opened, so they're still there when the Pi can't be reached. They
 * belong to one login. */
export function useHistories(address: string | undefined, token: string | undefined): Pick<Connection, 'histories' | 'loadHistory'> {
  const [saved, setSaved] = useState({ token, histories: NONE });
  const running = useRef(new Map<string, Promise<void>>());
  if (saved.token !== token) setSaved({ token, histories: NONE });

  const loadHistory = useCallback(
    (series: string): Promise<void> => {
      if (!address || !token) return Promise.resolve();
      const key = `${token} ${series}`;
      const same = running.current.get(key);
      if (same) return same;
      const ask = async () => {
        const history = await askHistory(address, token, series).catch(() => null);
        running.current.delete(key);
        setSaved((last) => {
          // Another login in the meantime
          if (last.token !== token) return last;
          const next = { history: history ?? last.histories[series]?.history ?? null, failed: history === null };
          return { token, histories: { ...last.histories, [series]: next } };
        });
      };
      const asked = ask();
      running.current.set(key, asked);
      return asked;
    },
    [address, token],
  );
  return { histories: saved.token === token ? saved.histories : NONE, loadHistory };
}
