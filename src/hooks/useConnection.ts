import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { AppError, toAppError } from '@/services/appError';
import { watchNetwork } from '@/services/network';
import { loadAlerts, loadMe } from '@/services/piApi';
import { connectTailnet } from '@/services/tailnet';
import { useSession } from '@/state/SessionProvider';
import { type ConnectionStates } from '@/types/components';
import { type Connection } from '@/types/state';

const REFRESH_MS = 10_000;

const UNKNOWN: ConnectionStates = { internet: 'unknown', tailscale: 'unknown', pi: 'unknown', pios: 'unknown' };
const GOOD: ConnectionStates = { internet: 'good', tailscale: 'good', pi: 'good', pios: 'good' };

/** What the last check found. It belongs to one login, so the next one starts from nothing. */
interface Found extends Pick<Connection, 'states' | 'error' | 'alerts' | 'seenAt'> {
  token: string | undefined;
}

const nothingYet = (token: string | undefined): Found => ({
  token,
  states: UNKNOWN,
  error: null,
  alerts: [],
  seenAt: null,
});

/** Finds the first broken point between this phone and PiOS. */
function statesAfter(error: AppError, joined: boolean): ConnectionStates {
  if (error.code === 'offline') return { ...UNKNOWN, internet: 'bad' };
  if (!joined) return { ...UNKNOWN, tailscale: 'bad' };
  if (error.code === 'no-answer') return { ...UNKNOWN, internet: 'good', tailscale: 'good', pi: 'bad' };
  return { ...GOOD, pios: 'bad' };
}

/** Keeps the alerts and the time of the last answer, which are still true when the connection breaks. */
function brokenAfter(last: Found, token: string | undefined, error: AppError, joined: boolean): Found {
  const known = last.token === token ? last : nothingYet(token);
  return { ...known, states: statesAfter(error, joined), error };
}

/** Checks the connection once Home is open: now, every 10 seconds, and when the person comes back to
 * the app. Used once, by ConnectionProvider. */
export function useConnection(): Connection {
  const { stage, session, logOut } = useSession();
  const [checking, setChecking] = useState(false);
  /** The login that is being checked now. */
  const running = useRef<string | null>(null);
  const address = session?.address;
  const token = stage === 'home' ? session?.token : undefined;
  const [saved, setSaved] = useState(() => nothingYet(token));
  const found = saved.token === token ? saved : nothingYet(token);

  const check = useCallback(async () => {
    if (!address || !token || running.current === token) return;
    running.current = token;
    // A newer login may start its own check before this one ends
    const isCurrent = () => running.current === token;
    setChecking(true);
    let joined = false;
    try {
      await connectTailnet();
      joined = true;
      const me = await loadMe(address, token);
      const alerts = me.user.role === 'admin' ? await loadAlerts(address, token) : [];
      if (isCurrent()) setSaved({ token, states: GOOD, error: null, alerts, seenAt: new Date() });
    } catch (failure) {
      if (!isCurrent()) return;
      const problem = toAppError(failure);
      setSaved((last) => brokenAfter(last, token, problem, joined));
      if (problem.code === 'logged-out') await logOut({ forgetPin: false, token });
    } finally {
      if (isCurrent()) {
        running.current = null;
        setChecking(false);
      }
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
      setSaved((last) => brokenAfter(last, token, new AppError('offline'), false));
    });
    return () => {
      clearTimeout(first);
      clearInterval(timer);
      listener.remove();
      network.remove();
    };
  }, [check, token]);

  const { states, error, alerts, seenAt } = found;
  return { states, error, alerts, seenAt, checking, check };
}
