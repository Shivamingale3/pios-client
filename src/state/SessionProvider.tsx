import { createContext, type ReactNode, useCallback, useContext, useMemo, useRef, useState } from 'react';

import { useLock } from './LockProvider';
import { stageOf } from './stage';
import { AppError } from '@/services/appError';
import { beginPairing, finishPairing } from '@/services/pairing';
import * as piApi from '@/services/piApi';
import { remove, save } from '@/services/secureStorage';
import { forgetTailnet } from '@/services/tailnet';
import { type Session } from '@/types/session';
import { type SessionState } from '@/types/state';

const SessionContext = createContext<SessionState | null>(null);

export function useSession(): SessionState {
  const state = useContext(SessionContext);
  if (!state) throw new Error('useSession needs a SessionProvider');
  return state;
}

type Change = (current: Session | null) => Session | null;

/** Keeps the session in step with what is saved. Each change starts from the latest one, never from
 * the one a slow request began with. */
function useSavedSession(saved: Session | null) {
  const [session, setSession] = useState(saved);
  const latest = useRef(saved);
  const writing = useRef(Promise.resolve());

  const change = useCallback((work: Change): Promise<void> => {
    latest.current = work(latest.current);
    setSession(latest.current);
    const write = () => (latest.current ? save('session', latest.current) : remove('session'));
    writing.current = writing.current.then(write, write);
    return writing.current;
  }, []);
  return [session, change] as const;
}

export function SessionProvider({ saved, children }: { saved: Session | null; children: ReactNode }) {
  const [session, change] = useSavedSession(saved);
  const { lock, forget: forgetPin } = useLock();

  const state = useMemo<SessionState>(
    () => ({
      stage: stageOf(session, lock),
      session,
      startPairing: async (pairing) => {
        const begun = await beginPairing(pairing);
        await change(() => begun);
      },
      finishPairing: async (onJoined) => {
        if (!session) throw new AppError('unexpected');
        const paired = await finishPairing(session, onJoined);
        await change((current) => (current?.deviceSecret === paired.deviceSecret ? paired : current));
      },
      logIn: async (login, password) => {
        if (!session) throw new AppError('unexpected');
        const { token, user, device } = await piApi.logIn(session.address, session.deviceSecret, login, password);
        await change((current) =>
          current?.deviceSecret === session.deviceSecret ? { ...current, token, user, device } : current,
        );
      },
      logOut: async (options) => {
        await change(
          (current) =>
            current && (options.token === undefined || options.token === current.token)
              ? { ...current, token: undefined, setupDone: current.setupDone && !options.forgetPin }
              : current,
        );
        if (options.forgetPin) await forgetPin();
      },
      nameDevice: async (name) => {
        const token = session?.token;
        if (!token) throw new AppError('logged-out');
        const me = await piApi.renameDevice(session.address, token, name);
        // Only while still logged in: the person may have tapped "Forgot PIN" in the meantime
        await change((current) => (current?.token === token ? { ...current, ...me, setupDone: true } : current));
      },
      disconnect: async () => {
        await change(() => null);
        await forgetPin();
        await forgetTailnet();
      },
    }),
    [session, lock, change, forgetPin],
  );
  return <SessionContext value={state}>{children}</SessionContext>;
}
