import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { AppError, toAppError } from '@/services/appError';
import { watchNetwork } from '@/services/network';
import { loadAlerts, loadMe } from '@/services/piApi';
import { connectTailnet } from '@/services/tailnet';
import { useSession } from '@/state/SessionProvider';
import { type ConnectionStates } from '@/types/components';
import { type Alert } from '@/types/session';

const REFRESH_MS = 10_000;

export interface Connection {
  states: ConnectionStates;
  error: AppError | null;
  alerts: Alert[];
  checking: boolean;
  check: () => Promise<void>;
}

const UNKNOWN: ConnectionStates = { internet: 'unknown', tailscale: 'unknown', pi: 'unknown', pios: 'unknown' };
const GOOD: ConnectionStates = { internet: 'good', tailscale: 'good', pi: 'good', pios: 'good' };

/** Finds the first broken point between this phone and PiOS. */
function statesAfter(error: AppError, joined: boolean): ConnectionStates {
  if (error.code === 'offline') return { ...UNKNOWN, internet: 'bad' };
  if (!joined) return { ...UNKNOWN, tailscale: 'bad' };
  if (error.code === 'no-answer') return { ...UNKNOWN, internet: 'good', tailscale: 'good', pi: 'bad' };
  return { ...GOOD, pios: 'bad' };
}

/** Checks the connection now, every 10 seconds, and when the person comes back to the app. */
export function useConnection(): Connection {
  const { session, logOut } = useSession();
  const [states, setStates] = useState(UNKNOWN);
  const [error, setError] = useState<AppError | null>(null);
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [checking, setChecking] = useState(false);
  const running = useRef(false);
  const address = session?.address;
  const token = session?.token;

  const check = useCallback(async () => {
    if (running.current || !address || !token) return;
    running.current = true;
    setChecking(true);
    let joined = false;
    try {
      await connectTailnet();
      joined = true;
      const me = await loadMe(address, token);
      setAlerts(me.user.role === 'admin' ? await loadAlerts(address, token) : []);
      setStates(GOOD);
      setError(null);
    } catch (failure) {
      const problem = toAppError(failure);
      setStates(statesAfter(problem, joined));
      setError(problem);
      if (problem.code === 'logged-out') await logOut({ forgetPin: false });
    } finally {
      running.current = false;
      setChecking(false);
    }
  }, [address, token, logOut]);

  useEffect(() => {
    const first = setTimeout(() => void check(), 0);
    const timer = setInterval(() => {
      if (AppState.currentState === 'active') void check();
    }, REFRESH_MS);
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') void check();
    });
    const network = watchNetwork((connected) => {
      if (connected) return void check();
      const offline = new AppError('offline');
      setStates(statesAfter(offline, false));
      setError(offline);
    });
    return () => {
      clearTimeout(first);
      clearInterval(timer);
      listener.remove();
      network.remove();
    };
  }, [check]);

  return { states, error, alerts, checking, check };
}
