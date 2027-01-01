import { z } from 'zod';

import { PiTailnet } from '@pi-tailnet';

import { AppError } from './appError';
import { CONTROL_URL, LOG_LEVEL } from './config';
import { requireNetwork } from './network';
import { newKey } from './random';
import { replySchema } from './schemas';
import { load, remove, save } from './secureStorage';

const POLL_MS = 500;
const CONNECT_TIMEOUT_MS = 45_000;
/** A node that still asks for a login after this long has no valid key. */
const NEEDS_LOGIN_MS = 10_000;
/** Other phones and Tailscale's admin page show this name. */
const HOSTNAME = 'pios-phone';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function stateKey(): Promise<string> {
  const saved = await load('tailnet-key', z.string().min(1));
  if (saved) return saved;
  // Without the old key an old login can't be opened, so it goes too
  await PiTailnet.forget();
  const key = newKey();
  await save('tailnet-key', key);
  return key;
}

/** Turns Tailscale on and waits until it's connected. The key is only needed the first time. */
export async function connectTailnet(authKey = ''): Promise<void> {
  await requireNetwork();
  const options = { hostname: HOSTNAME, authKey, stateKey: await stateKey(), controlUrl: CONTROL_URL };
  try {
    await PiTailnet.start(JSON.stringify(options), LOG_LEVEL);
  } catch (error) {
    // The Go library says this when the saved login is damaged or its key is another one
    throw new AppError(String(error).includes('the saved login') ? 'disconnected' : 'unexpected');
  }
  const startedAt = Date.now();
  let askedSince: number | null = null;
  while (Date.now() - startedAt < CONNECT_TIMEOUT_MS) {
    const state = await PiTailnet.status();
    if (state === 'Running') return;
    askedSince = state === 'NeedsLogin' ? (askedSince ?? Date.now()) : null;
    if (askedSince !== null && Date.now() - askedSince >= NEEDS_LOGIN_MS) {
      throw new AppError(authKey ? 'code-ended' : 'disconnected');
    }
    await wait(POLL_MS);
  }
  throw new AppError('no-answer');
}

/** Removes this phone's Tailscale login, for example before it scans a new code. */
export async function forgetTailnet(): Promise<void> {
  await PiTailnet.forget();
  await remove('tailnet-key');
}

export interface TailnetRequest {
  method: 'GET' | 'POST' | 'PATCH';
  url: string;
  headers: Record<string, string>;
  body: string;
  timeoutMs: number;
}

export async function requestOverTailnet(request: TailnetRequest): Promise<z.infer<typeof replySchema>> {
  let text: string;
  try {
    text = await PiTailnet.request(JSON.stringify(request));
  } catch {
    await requireNetwork(); // it may just have been lost
    throw new AppError('no-answer');
  }
  return replySchema.parse(JSON.parse(text));
}
