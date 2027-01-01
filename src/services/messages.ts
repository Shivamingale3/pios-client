import { type AppError } from './appError';
import { type AppErrorCode } from '@/types/errors';

/** "30 seconds", "5 minutes", "1 hour". */
export function describeWait(milliseconds: number): string {
  const seconds = Math.ceil(milliseconds / 1000);
  if (seconds <= 60) return count(seconds, 'second');
  const minutes = Math.ceil(seconds / 60);
  return minutes < 60 ? count(minutes, 'minute') : count(Math.round(minutes / 60), 'hour');
}

const count = (amount: number, unit: string) => `${amount} ${unit}${amount === 1 ? '' : 's'}`;

export const tooManyTries = (milliseconds: number) => `Too many tries. Try again in ${describeWait(milliseconds)}.`;

/** "0:30" or "15:00", for a wait that counts down on the screen. */
export function describeClock(milliseconds: number): string {
  const seconds = Math.ceil(milliseconds / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

export const triesLeft = (left: number) => ` ${left} ${left === 1 ? 'try' : 'tries'} left.`;

const MESSAGES: Record<AppErrorCode, string> = {
  'not-a-code': 'This isn’t a PiOS code.',
  'code-ended': 'This code no longer works. Ask for a new one.',
  offline: 'This phone has no internet. Turn on Wi-Fi or mobile data.',
  'no-answer': 'Can’t reach the Pi. Check your internet, then try again.',
  disconnected: 'This phone isn’t connected to PiOS any more. Scan a new code.',
  'logged-out': 'You were logged out. Log in again.',
  'wrong-login': 'Name or password incorrect.',
  wait: 'Too many tries. Try again later.',
  unexpected: 'Something went wrong. Try again.',
};

export const describeError = (error: AppError) => MESSAGES[error.code];
