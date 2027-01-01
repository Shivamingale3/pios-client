import { type Pairing, type SavedLock, type Session, type Stage } from './session';
import { type PinResult } from '@/services/appLock';

export interface SessionState {
  stage: Stage;
  session: Session | null;
  /** Keeps a scanned code. finishPairing then does the slow part. */
  startPairing: (pairing: Pairing) => Promise<void>;
  finishPairing: (onJoined: () => void) => Promise<void>;
  logIn: (login: string, password: string) => Promise<void>;
  /** Back to the login. With forgetPin, the PIN has to be chosen again too. */
  logOut: (options: { forgetPin: boolean }) => Promise<void>;
  nameDevice: (name: string) => Promise<void>;
  /** Removes everything about the Pi from this phone, to scan a new code. */
  disconnect: () => Promise<void>;
}

export interface LockState {
  lock: SavedLock | null;
  locked: boolean;
  choosePin: (pin: string) => Promise<void>;
  enableBiometrics: () => Promise<void>;
  unlockWithPin: (pin: string) => Promise<PinResult>;
  unlockWithBiometrics: () => Promise<boolean>;
  forget: () => Promise<void>;
  /** Runs something that opens another app's window, such as the camera question, without locking. */
  withoutLocking: <Result>(work: () => Promise<Result>) => Promise<Result>;
}
