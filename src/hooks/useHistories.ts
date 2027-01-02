import { useCallback, useState } from 'react';

import { loadHistory as askHistory } from '@/services/piApi';
import { type Connection } from '@/types/state';
import { type Histories } from '@/types/readings';

const NONE: Histories = {};

/** Keeps the graphs that were opened, so they're still there when the Pi can't be reached. They
 * belong to one login. */
export function useHistories(address: string | undefined, token: string | undefined): Pick<Connection, 'histories' | 'loadHistory'> {
  const [saved, setSaved] = useState({ token, histories: NONE });

  const loadHistory = useCallback(
    async (series: string) => {
      if (!address || !token) return;
      const history = await askHistory(address, token, series).catch(() => null);
      setSaved((last) => {
        const histories = last.token === token ? last.histories : NONE;
        const next = { history: history ?? histories[series]?.history ?? null, failed: history === null };
        return { token, histories: { ...histories, [series]: next } };
      });
    },
    [address, token],
  );
  return { histories: saved.token === token ? saved.histories : NONE, loadHistory };
}
