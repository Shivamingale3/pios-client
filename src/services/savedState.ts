import { loadLock } from './appLock';
import { sessionSchema } from './schemas';
import { load } from './secureStorage';
import { type SavedLock, type Session } from '@/types/session';

export interface SavedState {
  session: Session | null;
  lock: SavedLock | null;
}

/** What the app starts with. Without a PIN the login doesn't count: a PIN is only ever chosen right
 * after the password, so a lost or damaged PIN can't be replaced by whoever holds the phone. */
export async function loadSavedState(): Promise<SavedState> {
  const [session, lock] = await Promise.all([
    load('session', sessionSchema).catch(() => null),
    loadLock().catch(() => null),
  ]);
  return { session: session && !lock ? { ...session, token: undefined } : session, lock };
}
