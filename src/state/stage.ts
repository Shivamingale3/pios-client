import { type SavedLock, type Session, type Stage } from '@/types/session';

/** Decides which screens are open from what is saved, so a restart goes on at the right place. */
export function stageOf(session: Session | null, lock: SavedLock | null): Stage {
  if (!session || session.pairing || !session.user) return 'connect';
  if (!session.token) return 'login';
  if (!lock) return 'pin';
  return session.setupDone ? 'home' : 'setup';
}

/** The screen each stage starts on. */
export const STAGE_START = {
  connect: '/',
  login: '/login',
  pin: '/choose-pin',
  setup: '/biometrics',
  home: '/home',
} as const satisfies Record<Stage, string>;
