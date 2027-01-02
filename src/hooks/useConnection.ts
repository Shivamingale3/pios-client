import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';

import { useHistories } from './useHistories';
import { isHidden } from '@/services/appState';
import { AppError, toAppError } from '@/services/appError';
import { watchNetwork } from '@/services/network';
import { loadMe, loadReadings } from '@/services/piApi';
import { connectTailnet } from '@/services/tailnet';
import { useLock } from '@/state/LockProvider';
import { useSession } from '@/state/SessionProvider';
import { type ConnectionStates } from '@/types/components';
import { type Connection } from '@/types/state';

/** The admin sees live readings. For family only the connection counts. */
const REFRESH_MS = { admin: 2_000, family: 10_000 };

const UNKNOWN: ConnectionStates = { internet: 'unknown', tailscale: 'unknown', pi: 'unknown', pios: 'unknown' };
const GOOD: ConnectionStates = { internet: 'good', tailscale: 'good', pi: 'good', pios: 'good' };

/** What the last check found. It belongs to one login, so the next one starts from nothing. */
interface Found extends Pick<Connection, 'states' | 'error' | 'readings' | 'seenAt' | 'answerMs'> {
  token: string | undefined;
}

const nothingYet = (token: string | undefined): Found => ({
  token,
  states: UNKNOWN,
  error: null,
  readings: null,
  seenAt: null,
  answerMs: null,
});

/** Finds the first broken point between this phone and PiOS. */
function statesAfter(error: AppError, joined: boolean): ConnectionStates {
  if (error.code === 'offline') return { ...UNKNOWN, internet: 'bad' };
  if (!joined) return { ...UNKNOWN, internet: 'good', tailscale: 'bad' };
  if (error.code === 'no-answer') return { ...UNKNOWN, internet: 'good', tailscale: 'good', pi: 'bad' };
  return { ...GOOD, pios: 'bad' };
}

/** Keeps the readings and the time of the last answer, which Home shows as the last ones. */
function brokenAfter(last: Found, token: string | undefined, error: AppError, joined: boolean): Found {
  const known = last.token === token ? last : nothingYet(token);
  return { ...known, states: statesAfter(error, joined), error };
}

/** Checks the connection and gets the readings while the app is open and unlocked, never in the
 * background. Used once, by ConnectionProvider. */
export function useConnection(): Connection {
  const { stage, session, logOut } = useSession();
  const { locked } = useLock();
  const running = useRef<{ token: string; check: Promise<void> } | null>(null);
  const address = session?.address;
  const role = session?.user?.role ?? 'family';
  const token = stage === 'home' ? session?.token : undefined;
  const [saved, setSaved] = useState(() => nothingYet(token));
  const found = saved.token === token ? saved : nothingYet(token);
  const { histories, loadHistory } = useHistories(address, token);

  const check = useCallback((): Promise<void> => {
    if (!address || !token) return Promise.resolve();
    if (running.current?.token === token) return running.current.check;
    const entry = { token, check: Promise.resolve() };
    // A newer login, or losing the network, makes this one worthless before it ends
    const isCurrent = () => running.current === entry;
    const ask = async () => {
      let joined = false;
      try {
        await connectTailnet();
        joined = true;
        // The person left while Tailscale was starting. Coming back asks again
        if (isHidden() || !isCurrent()) return;
        const asked = Date.now();
        const readings = role === 'admin' ? await loadReadings(address, token) : null;
        if (!readings) await loadMe(address, token);
        const seenAt = new Date();
        const answerMs = Math.max(0, seenAt.getTime() - asked);
        if (isCurrent()) setSaved({ token, states: GOOD, error: null, readings, seenAt, answerMs });
      } catch (failure) {
        if (!isCurrent()) return;
        const problem = toAppError(failure);
        setSaved((last) => brokenAfter(last, token, problem, joined));
        if (problem.code === 'logged-out') await logOut({ forgetPin: false, token });
      } finally {
        if (isCurrent()) running.current = null;
      }
    };
    running.current = entry;
    entry.check = ask();
    return entry.check;
  }, [address, token, role, logOut]);

  useEffect(() => {
    let asked = false;
    const checkIfSeen = () => {
      // Once under the lock, so the readings are there when it opens, and then not until it does
      if (isHidden() || (locked && asked)) return;
      asked = true;
      void check();
    };
    const first = setTimeout(checkIfSeen, 0);
    const timer = locked ? undefined : setInterval(checkIfSeen, REFRESH_MS[role]);
    const listener = AppState.addEventListener('change', checkIfSeen);
    const network = watchNetwork((connected) => {
      if (connected) return checkIfSeen();
      running.current = null;
      setSaved((last) => brokenAfter(last, token, new AppError('offline'), false));
    });
    return () => {
      clearTimeout(first);
      clearInterval(timer);
      listener.remove();
      network.remove();
    };
  }, [check, token, role, locked]);

  const { states, error, readings, seenAt, answerMs } = found;
  return { states, error, readings, seenAt, answerMs, check, histories, loadHistory };
}
