import { PiTailnet } from '@pi-tailnet';

import { loadLock, removeLock } from './appLock';
import { sessionSchema } from './schemas';
import { load, remove } from './secureStorage';
import { type SavedLock, type Session } from '@/types/session';

export interface SavedState {
  session: Session | null;
  lock: SavedLock | null;
}

/** An iPhone keeps an app's Keychain when the app is deleted. Whoever installs it again starts empty,
 * with a new code: the Tailscale login is gone with the old app anyway. */
async function forgetDeletedApp(): Promise<SavedState> {
  // What can't be removed now is tried again at the next start, and isn't used in the meantime
  await Promise.allSettled([remove('session'), removeLock(), remove('tailnet-key')]);
  return { session: null, lock: null };
}

/** What the app starts with. Without a PIN the login doesn't count: a PIN is only ever chosen right
 * after the password, so a lost or damaged PIN can't be replaced by whoever holds the phone. */
export async function loadSavedState(): Promise<SavedState> {
  if (!PiTailnet.hasFolder()) return forgetDeletedApp();
  const [session, lock] = await Promise.all([
    load('session', sessionSchema).catch(() => null),
    loadLock().catch(() => null),
  ]);
  return { session: session && !lock ? { ...session, token: undefined } : session, lock };
}
