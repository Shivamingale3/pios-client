import * as Crypto from 'expo-crypto';

import { PiTailnet } from '@pi-tailnet';

import { newKey } from './random';
import { savedLockSchema } from './schemas';
import { load, remove, save } from './secureStorage';
import { type SavedLock } from '@/types/session';

export const PIN_LENGTH = 6;
/** Wrong PINs before the phone has to wait. The server does the same for passwords (decision 63). */
export const FREE_TRIES = 5;
const MINUTE = 60_000;
const WAITS = [30_000, MINUTE, 5 * MINUTE, 15 * MINUTE, 60 * MINUTE];

export function waitAfter(wrongTries: number): number {
  const step = wrongTries - FREE_TRIES;
  return step < 0 ? 0 : (WAITS[Math.min(step, WAITS.length - 1)] ?? 0);
}

/** One digit six times, or digits in a row such as 234567 and 987654. */
export function isWeakPin(pin: string): boolean {
  const steps = new Set([...pin].slice(1).map((digit, index) => Number(digit) - Number(pin[index])));
  const [step] = steps;
  return steps.size === 1 && step !== undefined && Math.abs(step) <= 1;
}

const hashPin = (pin: string, salt: string) =>
  Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${pin}`);

export async function loadLock(): Promise<SavedLock | null> {
  const lock = await load('app-lock', savedLockSchema);
  // The phone was restarted: count the wait from then, which is never too short
  return lock && PiTailnet.uptime() < lock.waitFrom ? { ...lock, waitFrom: 0 } : lock;
}

export const removeLock = () => remove('app-lock');

// A PIN has a million options, so no hash could protect it on its own. The Keychain or Keystore does.
export async function saveNewPin(pin: string): Promise<SavedLock> {
  const salt = newKey();
  const lock = { salt, hash: await hashPin(pin, salt), biometrics: false, wrongTries: 0, waitMs: 0, waitFrom: 0 };
  await save('app-lock', lock);
  return lock;
}

export async function setBiometrics(lock: SavedLock, biometrics: boolean): Promise<SavedLock> {
  const changed = { ...lock, biometrics };
  await save('app-lock', changed);
  return changed;
}

/** Milliseconds left to wait. It counts phone uptime, so changing the clock doesn't shorten it. */
export function waitLeft(lock: SavedLock, uptime = PiTailnet.uptime()): number {
  return Math.max(0, lock.waitMs - Math.max(0, uptime - lock.waitFrom));
}

export interface PinResult {
  correct: boolean;
  lock: SavedLock;
}

/** Counts the try before checking it, so closing the app in between gains nothing. */
export async function tryPin(lock: SavedLock, pin: string): Promise<PinResult> {
  if (waitLeft(lock) > 0) return { correct: false, lock };
  const wrongTries = lock.wrongTries + 1;
  const counted = { ...lock, wrongTries, waitMs: waitAfter(wrongTries), waitFrom: PiTailnet.uptime() };
  await save('app-lock', counted);
  if ((await hashPin(pin, lock.salt)) !== lock.hash) return { correct: false, lock: counted };
  return { correct: true, lock: await clearTries(counted) };
}

/** After the right PIN, fingerprint or face. */
export async function clearTries(lock: SavedLock): Promise<SavedLock> {
  const cleared = { ...lock, wrongTries: 0, waitMs: 0, waitFrom: 0 };
  await save('app-lock', cleared);
  return cleared;
}
