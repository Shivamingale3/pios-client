import { createContext, type ReactNode, useCallback, useContext, useMemo, useState } from 'react';

import { useLock } from './LockProvider';
import { stageOf } from './stage';
import { AppError } from '@/services/appError';
import { beginPairing, finishPairing } from '@/services/pairing';
import * as piApi from '@/services/piApi';
import { remove, save } from '@/services/secureStorage';
import { connectTailnet, forgetTailnet } from '@/services/tailnet';
import { type Session } from '@/types/session';
import { type SessionState } from '@/types/state';

const SessionContext = createContext<SessionState | null>(null);

export function useSession(): SessionState {
  const state = useContext(SessionContext);
  if (!state) throw new Error('useSession needs a SessionProvider');
  return state;
}

export function SessionProvider({ saved, children }: { saved: Session | null; children: ReactNode }) {
  const [session, setSession] = useState(saved);
  const { lock, forget: forgetPin } = useLock();

  const keep = useCallback(async (changed: Session) => {
    await save('session', changed);
    setSession(changed);
  }, []);

  const state = useMemo<SessionState>(
    () => ({
      stage: stageOf(session, lock),
      session,
      startPairing: async (pairing) => setSession(await beginPairing(pairing)),
      finishPairing: async (onJoined) => {
        if (!session) throw new AppError('unexpected');
        setSession(await finishPairing(session, onJoined));
      },
      logIn: async (login, password) => {
        if (!session) throw new AppError('unexpected');
        await connectTailnet();
        const { token, user, device } = await piApi.logIn(session.address, session.deviceSecret, login, password);
        await keep({ ...session, token, user, device });
      },
      logOut: async (options) => {
        if (!session) return;
        await keep({ ...session, token: undefined, setupDone: session.setupDone && !options.forgetPin });
        if (options.forgetPin) await forgetPin();
      },
      nameDevice: async (name) => {
        if (!session?.token) throw new AppError('logged-out');
        const me = await piApi.renameDevice(session.address, session.token, name);
        await keep({ ...session, ...me, setupDone: true });
      },
      disconnect: async () => {
        await remove('session');
        await forgetPin();
        setSession(null);
        await forgetTailnet();
      },
    }),
    [session, lock, keep, forgetPin],
  );
  return <SessionContext value={state}>{children}</SessionContext>;
}
