import { type ConnectionStates } from './components';
import { type Histories, type Readings } from './readings';
import { type Pairing, type SavedLock, type Session, type Stage } from './session';
import { type AppError } from '@/services/appError';
import { type PinResult } from '@/services/appLock';

export interface SessionState {
  stage: Stage;
  session: Session | null;
  /** Keeps a scanned code. finishPairing then does the slow part. */
  startPairing: (pairing: Pairing) => Promise<void>;
  finishPairing: (onJoined: () => void) => Promise<void>;
  logIn: (login: string, password: string) => Promise<void>;
  /** Back to the login. With forgetPin, the PIN has to be chosen again too. With a token, only if that
   * login is still the current one. */
  logOut: (options: { forgetPin: boolean; token?: string }) => Promise<void>;
  nameDevice: (name: string) => Promise<void>;
  /** Removes everything about the Pi from this phone, to scan a new code. */
  disconnect: () => Promise<void>;
}

/** How asking for a face or fingerprint ended. Interrupted: the phone stopped it, not the person. */
export type BiometricsResult = 'passed' | 'failed' | 'use-pin' | 'interrupted';

export interface LockState {
  lock: SavedLock | null;
  locked: boolean;
  /** A face or fingerprint passed. The app is still locked until the phone's own window is gone. */
  waking: boolean;
  choosePin: (pin: string) => Promise<void>;
  enableBiometrics: () => Promise<void>;
  unlockWithPin: (pin: string) => Promise<PinResult>;
  unlockWithBiometrics: () => Promise<BiometricsResult>;
  forget: () => Promise<void>;
  /** Runs something that opens another app's window, such as the camera question, without locking. */
  withoutLocking: <Result>(work: () => Promise<Result>) => Promise<Result>;
}

export interface Connection {
  states: ConnectionStates;
  error: AppError | null;
  /** The last ones, also when the connection broke after them. Null before the first, and for family. */
  readings: Readings | null;
  /** When the Pi last answered, since this login. */
  seenAt: Date | null;
  /** How long PiOS took for its last answer. */
  answerMs: number | null;
  /** Asks now, or waits for the check that is already running. */
  check: () => Promise<void>;
  histories: Histories;
  loadHistory: (series: string) => Promise<void>;
}
