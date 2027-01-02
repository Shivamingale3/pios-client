import { Platform } from 'react-native';
import { type z } from 'zod';

import { AppError } from './appError';
import { historySchema, loginSchema, meSchema, problemSchema, readingsSchema } from './schemas';
import { connectTailnet, requestOverTailnet, type TailnetRequest } from './tailnet';
import { type AppErrorCode } from '@/types/errors';
import { type History, type Readings } from '@/types/readings';
import { type Me } from '@/types/session';

const REQUEST_TIMEOUT_MS = 30_000;
/** Shorter, so Home doesn't say "connected" for long after the connection broke. */
const CHECK_TIMEOUT_MS = 10_000;

const PROBLEMS: Record<string, AppErrorCode> = {
  code_ended: 'code-ended',
  not_paired: 'disconnected',
  logged_out: 'logged-out',
  wrong_login: 'wrong-login',
  wait: 'wait',
};

interface Call<Schema extends z.ZodType> {
  address: string;
  method: TailnetRequest['method'];
  path: string;
  authorization?: string;
  body?: Record<string, string>;
  timeoutMs?: number;
  schema: Schema;
}

async function call<Schema extends z.ZodType>(options: Call<Schema>): Promise<z.infer<Schema>> {
  const headers: Record<string, string> = {};
  if (options.authorization) headers['Authorization'] = options.authorization;
  if (options.body) headers['Content-Type'] = 'application/json';
  await connectTailnet(); // returns at once when it's already on
  const reply = await requestOverTailnet({
    method: options.method,
    url: options.address + options.path,
    headers,
    body: options.body ? JSON.stringify(options.body) : '',
    timeoutMs: options.timeoutMs ?? REQUEST_TIMEOUT_MS,
  });
  const content = parseJson(reply.body);
  if (reply.status >= 200 && reply.status < 300) {
    const result = options.schema.safeParse(content);
    if (!result.success) throw new AppError('unexpected');
    return result.data;
  }
  const problem = problemSchema.safeParse(content);
  if (!problem.success) throw new AppError('unexpected');
  const { code, waitSeconds, triesLeft } = problem.data.error;
  throw new AppError(PROBLEMS[code] ?? 'unexpected', { waitSeconds, triesLeft });
}

function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export function claimCode(address: string, code: string, deviceSecret: string, deviceName: string): Promise<Me> {
  const platform = Platform.OS === 'ios' ? 'ios' : 'android';
  const body = { code, deviceSecret, deviceName, platform };
  return call({ address, method: 'POST', path: '/v1/devices/claim', body, schema: meSchema });
}

export function logIn(address: string, deviceSecret: string, login: string, password: string) {
  const authorization = `Device ${deviceSecret}`;
  return call({ address, method: 'POST', path: '/v1/login', authorization, body: { login, password }, schema: loginSchema });
}

export function renameDevice(address: string, token: string, name: string): Promise<Me> {
  const authorization = `Bearer ${token}`;
  return call({ address, method: 'PATCH', path: '/v1/devices/current', authorization, body: { name }, schema: meSchema });
}

export function loadMe(address: string, token: string): Promise<Me> {
  const authorization = `Bearer ${token}`;
  return call({ address, method: 'GET', path: '/v1/me', authorization, timeoutMs: CHECK_TIMEOUT_MS, schema: meSchema });
}

/** Only for the admin. */
export function loadReadings(address: string, token: string): Promise<Readings> {
  const authorization = `Bearer ${token}`;
  return call({ address, method: 'GET', path: '/v1/readings', authorization, timeoutMs: CHECK_TIMEOUT_MS, schema: readingsSchema });
}

/** The last day of one reading. */
export function loadHistory(address: string, token: string, series: string): Promise<History> {
  const authorization = `Bearer ${token}`;
  const path = `/v1/readings/history?series=${encodeURIComponent(series)}`;
  return call({ address, method: 'GET', path, authorization, timeoutMs: CHECK_TIMEOUT_MS, schema: historySchema });
}
