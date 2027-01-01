import { AppError } from './appError';
import { pairingSchema } from './schemas';
import { type Pairing } from '@/types/session';

const PREFIX = 'pios://join#';
const MAX_LENGTH = 2000;

function decodeBase64Url(text: string): string {
  const bytes = atob(text.replace(/-/g, '+').replace(/_/g, '/'));
  return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(bytes, (char) => char.charCodeAt(0)));
}

/** Reads a scanned QR, and refuses everything that PiOS didn't make. */
export function readPairingLink(text: string): Pairing {
  if (!text.startsWith(PREFIX) || text.length > MAX_LENGTH) throw new AppError('not-a-code');
  try {
    return pairingSchema.parse(JSON.parse(decodeBase64Url(text.slice(PREFIX.length))));
  } catch {
    throw new AppError('not-a-code');
  }
}
